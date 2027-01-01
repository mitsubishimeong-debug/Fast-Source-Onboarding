/* Seven-day schedule. Source: "FS-EDI - Training Program for New Employees.docx".
   Activity wording, time slots and facilitator names are copied from that document. */
window.ECOTEC = window.ECOTEC || {};

ECOTEC.schedule = (function () {
  "use strict";

  var RC = ["R. Cuyacot"];
  var RC_ME = ["R. Cuyacot / M. Evangelista"];
  var RC_SME = ["R. Cuyacot / SME"];
  var AWARD = ["R. Amutan/ C. Mortera", "R. Cuyacot /M. Evangelista"];
  var LUNCH = "Note: 1hour Lunch Break will be advised considering the Break Time weekly schedule.";

  /* row(start, end, duration stated in the document, activities, facilitators, note) */
  function row(start, end, stated, items, who, note) {
    return { start: start, end: end, stated: stated, items: items, who: who, note: note || "" };
  }
  function parts(model) { return ["Parts Familiarization for Model: " + model]; }
  function assembly(model) { return ["Assembly/Dis-assembly of Model: " + model]; }
  function exam(day) { return ["Written Exam (related to Day " + day + " discussion)"]; }
  var QA = ["Q & A related to morning session discussion."];

  var days = [
    [
      row("07:00", "09:00", 2, ["Recap related to Company Rules.", "Discussion of DO\u2019s and DON\u2019T\u2019s", "Discussion of Proper Wearing of PPE\u2019s and ESD"], RC),
      row("09:00", "11:00", 2, ["Familiarization of tools, equipment and materials in the process."], RC),
      row("11:00", "12:00", 1, ["Proper use of tools, equipment and materials in the process."], RC),
      row("12:00", "13:00", 1, ["iPhone Repair_ ESD Awareness Training"], RC),
      row("13:00", "14:00", 1, QA, RC),
      row("14:00", "16:00", 2, ["Discussion of One Point Lesson"], RC)
    ],
    [
      row("07:00", "08:00", 1, exam(1), RC_ME),
      row("08:00", "10:00", 2, parts("iPhone 11"), RC),
      row("10:00", "12:00", 2, parts("iPhone 12"), RC),
      row("12:00", "14:00", 2, parts("iPhone 13"), RC),
      row("14:00", "16:00", 2, parts("iPhone 14"), RC)
    ],
    [
      row("07:00", "08:00", 1, parts("iPhone 14 (Continuation)"), RC),
      row("08:00", "09:00", 1, exam(2), RC_ME),
      row("09:00", "11:00", 2, parts("iPhone 15"), RC),
      row("11:00", "13:00", 2, parts("iPhone 16"), RC),
      row("13:00", "14:00", 1, QA, RC_ME),
      row("14:00", "16:00", 2, assembly("iPhone 11"), RC)
    ],
    [
      row("07:00", "08:00", 1, exam(3), RC_ME),
      row("08:00", "10:00", 2, assembly("iPhone 12"), RC),
      row("10:00", "12:00", 2, assembly("iPhone 13"), RC),
      row("12:00", "14:00", 2, assembly("iPhone 14"), RC),
      row("14:00", "16:00", 2, assembly("iPhone 15"), RC)
    ],
    [
      row("07:00", "09:00", 2, assembly("iPhone 16"), RC),
      row("09:00", "10:00", 1, exam(4), RC_ME),
      row("10:00", "16:00", 6, ["Complete a full end-to-end teardown to bare housing and full reassembly on an iPhone unit. Hands-on practice with new employees."], RC_SME)
    ],
    [
      row("07:00", "09:00", 2, ["Understanding LCM Process."], RC_SME),
      row("09:00", "16:00", 7, ["Qualification Process (Written Exam and Practical Exam)"], RC_ME)
    ],
    [
      row("07:00", "09:30", 1.5, ["Actual checking of exam (with new employees)."], RC_ME, "Note: This will serve as FINAL review prior to their deployment."),
      row("09:30", "10:00", 1.5, ["Awarding of Certificates and Certification ID."], AWARD),
      row("10:00", "11:00", 1, ["Deployment to assigned process."], AWARD, "Note: ONLY those who PASSED the qualification process will be endorsed for deployment.")
    ]
  ];

  var STATUS = { none: "Not Started", active: "In Progress", done: "Completed" };

  function minutes(time) {
    var p = time.split(":");
    return Number(p[0]) * 60 + Number(p[1]);
  }
  function hours(r) { return (minutes(r.end) - minutes(r.start)) / 60; }
  function hoursText(h) { return h.toFixed(1) + (h > 1 ? " hrs." : " hr."); }
  function key(day, r) { return "d" + day + "_" + r.start; }

  function loadProgress() {
    var data = ECOTEC.store.get("progress", {});
    return data && typeof data === "object" ? data : {};
  }
  function statusOf(progress, day, r) {
    var value = progress[key(day, r)];
    return value === "active" || value === "done" ? value : "none";
  }
  function count(progress, day) {
    var result = { none: 0, active: 0, done: 0, total: days[day - 1].length };
    days[day - 1].forEach(function (r) { result[statusOf(progress, day, r)] += 1; });
    return result;
  }

  /* Lunch start per day, entered by the trainer. The document sets the length at 1 hour. */
  function lunchTime(day) {
    var data = ECOTEC.store.get("lunch", {});
    var start = data && data[day];
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(start)) { return ""; }
    var end = (Number(start.slice(0, 2)) + 1) % 24;
    return start + " ~ " + (end < 10 ? "0" : "") + end + start.slice(2);
  }

  function saveLunch(day, start) {
    var data = ECOTEC.store.get("lunch", {});
    if (!data || typeof data !== "object") { data = {}; }
    if (start) { data[day] = start; } else { delete data[day]; }
    return ECOTEC.store.set("lunch", data);
  }

  function summary(day) {
    var list = days[day - 1];
    var c = count(loadProgress(), day);
    return list.length + " activities, " + list[0].start + " to " + list[list.length - 1].end +
      " (" + c.done + " completed).";
  }

  function table(day, progress, editable) {
    var lunch = lunchTime(day);
    return '<table class="sched"><caption>Day ' + day + (lunch ? " | Lunch break: " + lunch : "") + "</caption><thead><tr><th>Time</th><th>Duration</th>" +
      "<th>Activities</th><th>Facilitator</th><th>Status</th></tr></thead><tbody>" +
      days[day - 1].map(function (r, i) {
        var state = statusOf(progress, day, r);
        var flag = hours(r) === r.stated ? "" :
          '<span class="flag">Document states ' + hoursText(r.stated) + "</span>";
        var control = !editable ? STATUS[state] :
          '<select data-row="' + i + '" class="st-' + state + '" aria-label="Status for ' + r.start + " to " + r.end + '">' +
          Object.keys(STATUS).map(function (s) {
            return '<option value="' + s + '"' + (s === state ? " selected" : "") + ">" + STATUS[s] + "</option>";
          }).join("") + "</select>";
        return '<tr class="row-' + state + '"><td data-label="Time" class="time">' + r.start + " ~ " + r.end + "</td>" +
          '<td data-label="Duration">' + hoursText(hours(r)) + flag + "</td>" +
          '<td data-label="Activities"><ul>' + r.items.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>" +
          (r.note ? "<strong>" + r.note + "</strong>" : "") + "</td>" +
          '<td data-label="Facilitator">' + r.who.join("<br>") + "</td>" +
          '<td data-label="Status">' + control + "</td></tr>";
      }).join("") + "</tbody></table>";
  }

  function render(main, toast) {
    var day = ECOTEC.store.get("currentDay", 1);
    if (!days[day - 1]) { day = 1; }
    var progress = loadProgress();
    var c = count(progress, day);
    var percent = Math.round(c.done / c.total * 100);

    main.innerHTML =
      '<div class="sched-head"><h1>Training Schedule</h1><div class="sched-tools">' +
        '<a class="btn" href="#/dashboard">Back to dashboard</a>' +
        '<button type="button" id="printDay">Print Day ' + day + "</button>" +
        '<button type="button" id="printAll">Print all 7 days</button></div></div>' +
      '<div class="print-title"><strong>ECOTEC DEVICES, INC.</strong><br>Training Program for New Employees</div>' +
      '<div class="days sched-days">' + days.map(function (list, i) {
        var d = count(progress, i + 1);
        return '<button type="button" data-day="' + (i + 1) + '" aria-pressed="' + (i + 1 === day) + '">' +
          "<strong>Day " + (i + 1) + "</strong><span>" + d.done + " of " + d.total + " done</span></button>";
      }).join("") + "</div>" +
      '<section class="card progress"><div><strong>Day ' + day + ": " + c.done + " of " + c.total + " completed (" + percent + "%)</strong>" +
        '<span class="counts"><span class="st-none">Not Started: ' + c.none + '</span><span class="st-active">In Progress: ' + c.active +
        '</span><span class="st-done">Completed: ' + c.done + "</span></span></div>" +
        '<progress max="' + c.total + '" value="' + c.done + '">' + percent + "%</progress>" +
        '<button type="button" class="danger" id="resetDay">Reset Day ' + day + "</button></section>" +
      '<p class="lunch">' + LUNCH + "</p>" +
      '<form class="card progress" id="lunchForm"><label>Lunch start for Day ' + day +
        '<input type="time" name="start" required value="' + lunchTime(day).slice(0, 5) + '"></label>' +
        '<button type="submit" class="primary">Save lunch time</button>' +
        '<button type="button" id="clearLunch">Clear</button>' +
        "<strong>" + (lunchTime(day) ? "Lunch break: " + lunchTime(day) : "Lunch time not yet set") + "</strong></form>" +
      '<div id="screenTable">' + table(day, progress, true) + "</div>" +
      '<div id="allDays">' + days.map(function (list, i) { return table(i + 1, progress, false); }).join("") + "</div>" +
      '<p class="muted">Status is for progress tracking only. It does not qualify, certify or deploy anyone.</p>';

    function save(data) {
      if (!ECOTEC.store.set("progress", data)) { toast("Could not save in this browser."); }
      render(main, toast);
    }

    Array.prototype.forEach.call(main.querySelectorAll("[data-day]"), function (button) {
      button.addEventListener("click", function () {
        var n = Number(button.getAttribute("data-day"));
        if (!ECOTEC.store.set("currentDay", n)) { toast("Could not save in this browser."); return; }
        render(main, toast);
        main.querySelector('[data-day="' + n + '"]').focus();
      });
    });

    Array.prototype.forEach.call(main.querySelectorAll("select[data-row]"), function (select) {
      select.addEventListener("change", function () {
        var i = Number(select.getAttribute("data-row"));
        var data = loadProgress();
        data[key(day, days[day - 1][i])] = select.value;
        save(data);
        main.querySelector('select[data-row="' + i + '"]').focus();
      });
    });

    main.querySelector("#lunchForm").addEventListener("submit", function (event) {
      event.preventDefault();
      if (!saveLunch(day, event.target.elements.start.value)) { toast("Could not save in this browser."); return; }
      render(main, toast);
      toast("Lunch time saved for Day " + day + ".");
    });

    main.querySelector("#clearLunch").addEventListener("click", function () {
      if (!saveLunch(day, "")) { toast("Could not save in this browser."); return; }
      render(main, toast);
    });

    main.querySelector("#resetDay").addEventListener("click", function () {
      if (!confirm("Reset all Day " + day + " activities to Not Started?")) { return; }
      var data = loadProgress();
      days[day - 1].forEach(function (r) { delete data[key(day, r)]; });
      save(data);
    });

    main.querySelector("#printDay").addEventListener("click", function () { window.print(); });
    main.querySelector("#printAll").addEventListener("click", function () {
      document.body.classList.add("print-all");
      window.print();
    });
  }

  window.addEventListener("afterprint", function () { document.body.classList.remove("print-all"); });

  return { days: days, render: render, summary: summary };
})();
