// كينج التكنولوجيا — تشغيل الموقع: تكبير الخط وتحديث سنة الحقوق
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

  // قائمة البرامج مكتوبة داخل index.html نفسه (مش بتُبنى بالسكربت)
})();
