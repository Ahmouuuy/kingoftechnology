// كينج التكنولوجيا — تشغيل الموقع: تكبير الخط، تشغيل الفيديوهات جوه الصفحة، وسنة الحقوق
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
    var fontBtn = ev.target.closest("[data-font]");
    if (fontBtn) {
      var current = 1;
      try { current = parseFloat(localStorage.getItem(FONT_KEY)) || 1; } catch (e) {}
      applyScale(fontBtn.getAttribute("data-font") === "inc" ? current + STEP : current - STEP);
      return;
    }

    // فيديو: نشغّله جوه الصفحة بدل ما نفتح يوتيوب (ولو الجافاسكربت وقف، اللينك بيفتح يوتيوب عادي)
    var card = ev.target.closest("[data-video]");
    if (!card) return;
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
    if (card.getAttribute("data-loaded")) return;

    var id = card.getAttribute("data-video");
    if (!id) return;
    ev.preventDefault();

    var frame = document.createElement("iframe");
    frame.className = "video-frame";
    frame.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
    frame.title = card.getAttribute("data-title") || "فيديو من قناة كينج التكنولوجيا";
    frame.setAttribute("loading", "lazy");
    frame.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
    frame.setAttribute("allowfullscreen", "");

    var box = card.querySelector(".thumb") || card;
    box.textContent = "";
    box.appendChild(frame);
    card.setAttribute("data-loaded", "1");
  });

  // عدد التحميلات: نقرا الأرقام من downloads.json ونحطها تحت كل تطبيق
  function fillDownloads() {
    var targets = document.querySelectorAll("[data-app]");
    if (!targets.length || !window.fetch) return;
    fetch("downloads.json", { cache: "no-store" })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!data || !data.apps) return;
        for (var i = 0; i < targets.length; i++) {
          var app = data.apps[targets[i].getAttribute("data-app")];
          if (!app || typeof app.total !== "number") continue;
          targets[i].textContent = "عدد التحميلات: " + app.total.toLocaleString("en-US");
          targets[i].hidden = false;
        }
      })
      .catch(function () {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fillDownloads);
  } else {
    fillDownloads();
  }

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
