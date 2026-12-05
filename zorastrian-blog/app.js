/* Borrowed Fire — interaction layer. No dependencies. */
(function () {
  "use strict";

  /* ---------- reading progress ---------- */
  var bar = document.querySelector(".progress-bar");
  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (bar) bar.style.width = Math.min(100, Math.max(0, pct)) + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  /* ---------- scrollspy ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".navlinks a"));
  var sections = links
    .map(function (a) {
      var id = a.getAttribute("href").slice(1);
      return document.getElementById(id);
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var visible = new Set();
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        });
        var first = sections.find(function (s) { return visible.has(s.id); });
        links.forEach(function (a) {
          var on = first && a.getAttribute("href") === "#" + first.id;
          a.classList.toggle("active", !!on);
          if (on) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-76px 0px -58% 0px", threshold: 0 }
    );
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ---------- ledger filter ---------- */
  var filters = Array.prototype.slice.call(document.querySelectorAll(".filter[data-filter]"));
  var records = Array.prototype.slice.call(document.querySelectorAll(".rec[data-verdict]"));

  function applyFilter(value) {
    records.forEach(function (rec) {
      var match = value === "all" || rec.dataset.verdict === value;
      rec.hidden = !match;
      if (!match) rec.open = false;
    });
    filters.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.dataset.filter === value ? "true" : "false");
    });
    var live = document.getElementById("filter-status");
    if (live) {
      var n = records.filter(function (r) { return !r.hidden; }).length;
      live.textContent = n + " of " + records.length + " entries shown.";
    }
  }

  filters.forEach(function (btn) {
    btn.addEventListener("click", function () { applyFilter(btn.dataset.filter); });
  });
  applyFilter("all");

  /* ---------- expand / collapse all ---------- */
  var toggleAll = document.querySelector(".toggleall");
  if (toggleAll) {
    toggleAll.addEventListener("click", function () {
      var visibleRecs = records.filter(function (r) { return !r.hidden; });
      var anyClosed = visibleRecs.some(function (r) { return !r.open; });
      visibleRecs.forEach(function (r) { r.open = anyClosed; });
      toggleAll.textContent = anyClosed ? "Collapse all entries" : "Expand all entries";
    });
  }

  /* ---------- copy citation ---------- */
  var copyBtn = document.querySelector(".copybtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = copyBtn.dataset.cite || "";
      var done = function () {
        var old = copyBtn.textContent;
        copyBtn.textContent = "Copied";
        setTimeout(function () { copyBtn.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  }

  /* ---------- timeline: keyboard/touch toggle ---------- */
  Array.prototype.forEach.call(document.querySelectorAll(".ev"), function (ev) {
    ev.addEventListener("click", function () {
      var open = ev.classList.contains("is-open");
      Array.prototype.forEach.call(document.querySelectorAll(".ev.is-open"), function (o) {
        o.classList.remove("is-open");
        o.setAttribute("aria-expanded", "false");
      });
      if (!open) {
        ev.classList.add("is-open");
        ev.setAttribute("aria-expanded", "true");
      }
    });
  });
})();
