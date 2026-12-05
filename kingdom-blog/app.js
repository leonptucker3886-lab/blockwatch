/* Kingdom Interrupted — interaction layer. No dependencies. */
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
      var href = a.getAttribute("href") || "";
      return href.charAt(0) === "#" ? document.getElementById(href.slice(1)) : null;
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
        var first = sections.filter(function (s) { return visible.has(s.id); })[0];
        links.forEach(function (a) {
          var on = first && a.getAttribute("href") === "#" + first.id;
          a.classList.toggle("active", !!on);
          if (on) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-70px 0px -58% 0px", threshold: 0 }
    );
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ---------- ledgers: filter, search, expand all ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-ledger]"), function (ledger) {
    var records = Array.prototype.slice.call(ledger.querySelectorAll(".rec"));
    var filters = Array.prototype.slice.call(ledger.querySelectorAll(".filter"));
    var search = ledger.querySelector(".searchbox");
    var counter = ledger.querySelector(".counter");
    var empty = ledger.querySelector(".empty");
    var state = { grade: "all", q: "" };

    function render() {
      var shown = 0;
      records.forEach(function (rec) {
        var gradeOk = state.grade === "all" || rec.dataset.grade === state.grade;
        var hay = (rec.dataset.title || rec.textContent || "").toLowerCase();
        var qOk = !state.q || hay.indexOf(state.q) !== -1;
        var match = gradeOk && qOk;
        rec.hidden = !match;
        if (!match) rec.open = false;
        if (match) shown++;
      });
      filters.forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.dataset.filter === state.grade ? "true" : "false");
      });
      if (counter) counter.textContent = shown + " of " + records.length + " shown";
      if (empty) empty.hidden = shown !== 0;
    }

    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.grade = btn.dataset.filter;
        render();
      });
    });
    if (search) {
      search.addEventListener("input", function () {
        state.q = search.value.trim().toLowerCase();
        render();
      });
    }
    var toggle = ledger.querySelector(".toggleall");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var live = records.filter(function (r) { return !r.hidden; });
        var anyClosed = live.some(function (r) { return !r.open; });
        live.forEach(function (r) { r.open = anyClosed; });
        toggle.textContent = anyClosed ? "Collapse all" : "Expand all";
      });
    }
    render();
  });

  /* ---------- saying comparators ---------- */
  var cmps = Array.prototype.slice.call(document.querySelectorAll("[data-cmp]"));
  cmps.forEach(function (cmp) {
    var tabs = Array.prototype.slice.call(cmp.querySelectorAll(".cmp-tab"));
    var panels = Array.prototype.slice.call(cmp.querySelectorAll(".cmp-panel"));
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var view = tab.dataset.view;
        tabs.forEach(function (t) { t.classList.toggle("is-on", t === tab); });
        panels.forEach(function (p) { p.classList.toggle("is-on", p.dataset.panel === view); });
      });
    });
  });

  var splitBtn = document.querySelector("#splitToggle");
  if (splitBtn) {
    splitBtn.addEventListener("click", function () {
      var on = document.body.classList.toggle("split");
      splitBtn.setAttribute("aria-pressed", on ? "true" : "false");
      splitBtn.textContent = on ? "Show one column at a time" : "Compare all side by side";
      if (!on) {
        cmps.forEach(function (cmp) {
          var tabs = Array.prototype.slice.call(cmp.querySelectorAll(".cmp-tab"));
          var panels = Array.prototype.slice.call(cmp.querySelectorAll(".cmp-panel"));
          if (tabs[0]) tabs[0].classList.add("is-on");
          if (tabs[1]) tabs[1].classList.remove("is-on");
          if (panels[0]) panels[0].classList.add("is-on");
          if (panels[1]) panels[1].classList.remove("is-on");
        });
      }
    });
  }

  /* ---------- council stepper ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-stepper]"), function (root) {
    var steps = Array.prototype.slice.call(root.querySelectorAll(".step"));
    var stations = Array.prototype.slice.call(root.querySelectorAll(".station"));
    var count = root.querySelector(".station-count");
    var prev = root.querySelector('[data-step="-1"]');
    var next = root.querySelector('[data-step="1"]');
    var i = 0;

    function show(n) {
      i = Math.max(0, Math.min(stations.length - 1, n));
      steps.forEach(function (s, k) { s.classList.toggle("is-on", k === i); s.setAttribute("aria-selected", k === i ? "true" : "false"); });
      stations.forEach(function (s, k) { s.classList.toggle("is-on", k === i); });
      if (count) count.textContent = (i + 1) + " / " + stations.length;
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === stations.length - 1;
    }
    steps.forEach(function (s, k) { s.addEventListener("click", function () { show(k); }); });
    if (prev) prev.addEventListener("click", function () { show(i - 1); });
    if (next) next.addEventListener("click", function () { show(i + 1); });
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { show(i + 1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { show(i - 1); e.preventDefault(); }
    });
    show(0);
  });

  /* ---------- afterlife node browser ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-maps]"), function (root) {
    var nodes = Array.prototype.slice.call(root.querySelectorAll(".node"));
    var panel = root.querySelector(".node-panel");
    var store = root.querySelector(".node-store");

    function open(key) {
      if (!store || !panel) return;
      var src = store.querySelector('[data-nd="' + key + '"]');
      if (!src) return;
      nodes.forEach(function (n) { n.classList.toggle("is-on", n.dataset.node === key); });
      panel.innerHTML = src.innerHTML;
    }

    nodes.forEach(function (n) {
      n.addEventListener("click", function () { open(n.dataset.node); });
    });
    if (nodes.length) open(nodes[0].dataset.node);
  });

  /* ---------- copy citation ---------- */
  var copyBtn = document.querySelector(".copybtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = copyBtn.dataset.cite || "";
      var done = function () {
        var old = copyBtn.dataset.label || copyBtn.textContent;
        copyBtn.dataset.label = old;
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
})();
