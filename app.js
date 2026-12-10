// كينج التكنولوجيا — تشغيل الموقع: قراءة قائمة البرامج + تكبير الخط
(function () {
  "use strict";

  var FONT_KEY = "kt-font-scale";
  var MIN = 0.9, MAX = 1.6, STEP = 0.1;

  function applyScale(scale) {
    scale = Math.min(MAX, Math.max(MIN, Math.round(scale * 10) / 10));
    document.documentElement.style.fontSize = (19 * scale) + "px";
    try { localStorage.setItem(FONT_KEY, String(scale)); } catch (e) {}
  }

  var saved = 1;
  try { saved = parseFloat(localStorage.getItem(FONT_KEY)) || 1; } catch (e) {}
  applyScale(saved);

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest("[data-font]");
    if (!btn) return;
    var current = 1;
    try { current = parseFloat(localStorage.getItem(FONT_KEY)) || 1; } catch (e) {}
    applyScale(btn.getAttribute("data-font") === "inc" ? current + STEP : current - STEP);
  });

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // قائمة البرامج: تُقرأ من apps.json. فاضية = الحالة الفاضية بتظهر.
  var grid = document.getElementById("app-grid");
  var empty = document.getElementById("empty-state");
  if (!grid) return;

  function render(apps) {
    grid.innerHTML = "";
    if (!apps || !apps.length) {
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    apps.forEach(function (app) {
      var card = document.createElement("article");
      card.className = "app-card";

      var title = document.createElement("h3");
      title.textContent = app.name || "برنامج";
      card.appendChild(title);

      if (app.version) {
        var meta = document.createElement("p");
        meta.className = "app-meta";
        meta.textContent = "الإصدار " + app.version;
        card.appendChild(meta);
      }
      if (app.description) {
        var desc = document.createElement("p");
        desc.textContent = app.description;
        card.appendChild(desc);
      }
      if (app.download) {
        var link = document.createElement("a");
        link.className = "btn btn-primary";
        link.href = app.download;
        link.setAttribute("download", "");
        link.textContent = "تحميل";
        card.appendChild(link);
      }
      grid.appendChild(card);
    });
  }

  fetch("apps.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : { apps: [] }; })
    .then(function (data) { render(data && data.apps ? data.apps : []); })
    .catch(function () { render([]); });
})();
