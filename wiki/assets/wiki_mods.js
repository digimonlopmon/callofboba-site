/* Modding reference tables (pages/mods.py): client-side filter + pagination over window.COB_MODS_REF
   = {cols: [...], rows: [[...], ...]} loaded from the page's data.js. Only the visible page of rows is rendered,
   so the 5000-row tables stay fast. Works from file:// (no fetch). */
(function () {
  "use strict";
  var box = document.querySelector("[data-mods-ref]");
  var D = window.COB_MODS_REF;
  if (!box || !D) return;
  var PAGE = 100;
  var input = box.querySelector("input[type=search]");
  var tbody = box.querySelector("tbody");
  var info = box.querySelector(".mref-info");
  var prev = box.querySelector("[data-prev]");
  var next = box.querySelector("[data-next]");
  var rows = D.rows;
  var hay = new Array(rows.length);
  for (var i = 0; i < rows.length; i++) hay[i] = rows[i].join("\u0001").toLowerCase();
  var all = [];
  for (var j = 0; j < rows.length; j++) all.push(j);
  var hits = all;
  var page = 0;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function render() {
    var n = hits.length;
    var pages = Math.max(1, Math.ceil(n / PAGE));
    if (page >= pages) page = pages - 1;
    var from = page * PAGE;
    var to = Math.min(n, from + PAGE);
    var out = [];
    for (var k = from; k < to; k++) {
      var r = rows[hits[k]];
      var tds = [];
      for (var c = 0; c < r.length; c++) {
        tds.push(c === 0 ? '<th scope="row">' + esc(r[c]) + "</th>" : "<td>" + esc(r[c]) + "</td>");
      }
      out.push("<tr>" + tds.join("") + "</tr>");
    }
    tbody.innerHTML = out.join("");
    info.textContent = n ? (from + 1) + "–" + to + " / " + n : "0 / " + rows.length;
    prev.disabled = page === 0;
    next.disabled = page >= pages - 1;
  }

  var timer = null;
  function filter() {
    var terms = input.value.toLowerCase().split(/\s+/).filter(function (t) { return t; });
    if (!terms.length) {
      hits = all;
    } else {
      hits = [];
      for (var i = 0; i < hay.length; i++) {
        var ok = true;
        for (var t = 0; t < terms.length; t++) {
          if (hay[i].indexOf(terms[t]) < 0) { ok = false; break; }
        }
        if (ok) hits.push(i);
      }
    }
    page = 0;
    render();
  }
  input.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(filter, 120);
  });
  prev.addEventListener("click", function () { page--; render(); });
  next.addEventListener("click", function () { page++; render(); });
  box.hidden = false;
  var nojs = document.querySelector(".mref-nojs");
  if (nojs) nojs.hidden = true;
  var q = /[?&]q=([^&]*)/.exec(location.search);
  if (q) { input.value = decodeURIComponent(q[1].replace(/\+/g, " ")); }
  filter();
})();
