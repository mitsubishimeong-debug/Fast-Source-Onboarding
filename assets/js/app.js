(function () {
  "use strict";
  var config = ECOTEC.config;
  var store = ECOTEC.store;
  var main = document.getElementById("main");
  var nav = document.getElementById("nav");
  var toastTimer;

  /* Sidebar icons (inline SVG paths, no external library) */
  var icons = {
    dashboard: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    schedule: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
    presentation: "M3 4h18v12H3zM12 16v4M8 20h8",
    parts: "M7 3h10v18H7zM11 18h2",
    activities: "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z",
    exams: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3",
    qualification: "M12 3a6 6 0 100 12 6 6 0 000-12zM9 14l-1 7 4-2 4 2-1-7"
  };

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function toast(message) {
    var box = document.getElementById("toast");
    box.textContent = message;
    box.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.classList.remove("show"); }, 3000);
  }

  function currentSection() {
    var id = location.hash.replace("#/", "").split("/")[0];
    return config.sections.filter(function (s) { return s.id === id; })[0] || config.sections[0];
  }

  function renderNav(active) {
    nav.innerHTML = config.sections.map(function (s) {
      return '<a href="#/' + s.id + '"' + (s.id === active.id ? ' aria-current="page"' : "") + ">" +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[s.id] + '"/></svg>' +
        "<span>" + esc(s.label) + (s.ready ? "" : "<small>Stage " + s.stage + "</small>") + "</span></a>";
    }).join("");
  }

  function field(name, label, value, type) {
    return "<label>" + label + '<input name="' + name + '" type="' + (type || "text") +
      '" value="' + esc(value) + '"></label>';
  }

  function passText(value) {
    return value === null ? '<span class="badge">Placeholder: not yet provided</span>' : esc(value);
  }

  function examBox(title, label, value) {
    return '<div class="exam"><strong>' + title + "</strong><small>" + label + "</small>" + passText(value) + "</div>";
  }

  function renderDashboard() {
    var session = store.get("session", {});
    var day = store.get("currentDay", 1);
    var selected = config.days.filter(function (d) { return d.day === day; })[0] || config.days[0];
    var saved = Boolean(session.batch || session.trainer || session.startDate);

    main.innerHTML =
      "<h1>Training Dashboard</h1>" +
      '<section class="card days-card"><h2>Training days</h2><div class="days">' +
        config.days.map(function (d) {
          return '<button type="button" data-day="' + d.day + '" aria-pressed="' + (d.day === selected.day) + '">' +
            "<strong>Day " + d.day + "</strong><span>" + (d.day === selected.day ? "Selected" : "Select") + "</span></button>";
        }).join("") +
      '</div><p class="day-topic"><strong>Day ' + selected.day + ":</strong> " + ECOTEC.schedule.summary(selected.day) +
        ' <a href="#/schedule">Open schedule</a></p></section>' +
      '<div class="grid">' +
        '<section class="card"><h2>Session setup</h2>' +
          '<span class="status ' + (saved ? "ok" : "wait") + '">' + (saved ? "Session saved" : "No session saved") + "</span>" +
          '<form id="sessionForm">' +
          field("batch", "Batch name", session.batch) +
          field("trainer", "Trainer in charge", session.trainer) +
          field("startDate", "Start date", session.startDate, "date") +
          '<div class="actions"><button class="primary" type="submit">Save session</button>' +
          '<button class="danger" type="button" id="clearSession">Clear</button></div></form></section>' +
        '<section class="card"><h2>Qualification rule</h2>' +
          "<p>A trainee must pass <strong>both</strong> the written and the practical examination.</p>" +
          examBox("1. Written Examination", "Passing score", config.passing.written) +
          '<div class="and">AND</div>' +
          examBox("2. Practical Examination", "Passing criteria", config.passing.practical) +
          '<div class="must">Both must be passed to qualify</div>' +
          '<p class="muted">Attendance and participation do not affect qualification.</p></section>' +
        '<section class="card"><h2>TV setup (Windows)</h2><ol class="steps">' +
          "<li>Connect the TV with an HDMI cable.</li>" +
          "<li>Press <kbd>Windows + P</kbd> and choose <strong>Extend</strong>.</li>" +
          "<li>Drag the browser window to the TV, or press <kbd>Windows + Shift + Arrow</kbd>.</li>" +
          "<li>Select <strong>Full screen</strong>. Press <kbd>Esc</kbd> to exit.</li></ol>" +
          '<p class="muted">Single screen: press <kbd>Windows + P</kbd> and choose <strong>Duplicate</strong>.</p></section>' +
      "</div>";

    Array.prototype.forEach.call(main.querySelectorAll("[data-day]"), function (button) {
      button.addEventListener("click", function () {
        var n = Number(button.getAttribute("data-day"));
        if (!store.set("currentDay", n)) { toast("Could not save in this browser."); return; }
        renderDashboard();
        main.querySelector('[data-day="' + n + '"]').focus();
      });
    });

    document.getElementById("sessionForm").addEventListener("submit", function (event) {
      event.preventDefault();
      var form = event.target;
      var ok = store.set("session", {
        batch: form.elements.batch.value.trim(),
        trainer: form.elements.trainer.value.trim(),
        startDate: form.elements.startDate.value
      });
      if (ok) { renderDashboard(); }
      toast(ok ? "Session saved on this laptop." : "Could not save in this browser.");
    });

    document.getElementById("clearSession").addEventListener("click", function () {
      if (!confirm("Clear the saved session details?")) { return; }
      var ok = store.remove("session");
      renderDashboard();
      toast(ok ? "Session cleared." : "Could not clear in this browser.");
    });
  }

  function renderPending(section) {
    main.innerHTML = "<h1>" + esc(section.label) + '</h1><section class="card">' +
      '<p><span class="badge">Not yet built: Stage ' + section.stage + "</span></p>" +
      "<p>" + esc(section.about) + "</p>" +
      '<a class="btn primary" href="#/dashboard">Back to dashboard</a></section>';
  }

  function route() {
    var section = currentSection();
    renderNav(section);
    document.body.classList.remove("tv");
    document.title = section.label + " | ECOTEC Training Portal";
    if (section.id === "dashboard") { renderDashboard(); }
    else if (section.id === "schedule") { ECOTEC.schedule.render(main, toast); }
    else if (section.id === "presentation") { ECOTEC.presentation.render(main, toast); }
    else { renderPending(section); }
  }

  function setLargeText(on) {
    document.documentElement.classList.toggle("large", on);
    document.getElementById("textSizeBtn").setAttribute("aria-pressed", String(on));
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (!document.documentElement.requestFullscreen) { toast("Press F11 for full screen."); return; }
    document.documentElement.requestFullscreen().catch(function () { toast("Press F11 for full screen."); });
  }

  function tick() {
    document.getElementById("clock").textContent =
      new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
  }

  document.getElementById("companyName").textContent = config.company;
  document.getElementById("textSizeBtn").addEventListener("click", function () {
    var on = !document.documentElement.classList.contains("large");
    setLargeText(on);
    store.set("largeText", on);
  });
  document.getElementById("fullscreenBtn").addEventListener("click", toggleFullscreen);
  document.querySelector(".skip").addEventListener("click", function (event) {
    event.preventDefault();
    main.focus();
  });
  document.addEventListener("fullscreenchange", function () {
    document.getElementById("fullscreenLabel").textContent =
      document.fullscreenElement ? "Exit full screen" : "Full screen";
  });
  window.addEventListener("hashchange", route);

  setLargeText(store.get("largeText", false));
  tick();
  setInterval(tick, 15000);
  route();
})();
