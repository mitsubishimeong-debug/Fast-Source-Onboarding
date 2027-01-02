/* Stage 3: training presentations. Official activity wording comes from schedule.js. */
window.ECOTEC = window.ECOTEC || {};

/* Add approved company material here: "day|topic title": ["point 1", "point 2"] */
ECOTEC.approved = {};

ECOTEC.presentation = (function () {
  "use strict";

  /* kind: [objective, general explanation points, what the trainer must supply, question, discussion] */
  var K = {
    company: ["Know the company rules that apply to you.", [], "Approved company rules", "Who do you ask when a rule is unclear?", "Why do shared rules matter on a work floor?"],
    dos: ["Tell apart expected and prohibited behavior.", [], "Approved DOs and DON'Ts list", "Name one DO and one DON'T from the discussion.", "What would you do if you saw a DON'T happening?"],
    ppe: ["Understand why PPE is worn and worn correctly.", ["PPE protects the person, the product, or both.", "Check its condition before starting work."], "Required PPE and how to wear it", "When should you check your PPE?", "A coworker's PPE is damaged. What do you do?"],
    esd: ["Understand electrostatic discharge (ESD) and why it matters.", ["Static can build up on people and objects.", "A discharge too small to feel can damage electronic parts.", "Grounding and ESD-safe materials help control it."], "Approved ESD controls and checks", "Can ESD damage a part even if you feel nothing?", "Where might static build up at a workstation?"],
    tools: ["Recognize tools, equipment and materials and handle them with care.", ["Use each tool only for its intended job.", "Report damaged tools. Keep the workstation organized."], "Approved tool list, photos and usage steps", "What do you do with a damaged tool?", "Why can the wrong tool damage a unit?"],
    opl: ["Learn a single point clearly.", ["A One Point Lesson covers one topic, briefly and visually."], "The approved One Point Lesson", "Say today's lesson in one sentence.", "Where will you apply it?"],
    parts: ["Identify the main parts of this model.", ["Smartphones generally include a display, battery, cameras, logic board, speakers and housing.", "Layout and connectors differ between models."], "Approved part names and labelled photos", "Identification: the trainer points to a part. What is it called?", "Which parts look alike and how do you tell them apart?"],
    asm: ["Follow the approved disassembly and assembly procedure.", ["Work only from approved instructions. Stop and ask when unsure."], "Approved step-by-step procedure, screw map and cautions", "What do you do if a step is unclear?", "A screw is left over after assembly. What now?"],
    lcm: ["Understand the LCM process used in training.", [], "Approved definition and LCM process flow", "Describe one step of the process as explained.", "Where can defects be introduced?"]
  };

  /* [title, schedule row index, kind] */
  var DAYS = [
    ["Company Orientation, Safety and Tool Familiarization", [["Company Rules",0,"company"],["DOs and DON'Ts",0,"dos"],["Proper Wearing of PPE",0,"ppe"],["ESD Awareness",0,"esd"],["Tools, Equipment and Materials Familiarization",1,"tools"],["Proper Use of Tools and Equipment",2,"tools"],["iPhone Repair ESD Awareness Training",3,"esd"],["Q&A",4,"qa"],["One Point Lesson",5,"opl"]]],
    ["iPhone Parts Familiarization", [["Written Exam Day 1 Session",0,"exam"],["iPhone 11 Parts",1,"parts"],["iPhone 12 Parts",2,"parts"],["iPhone 13 Parts",3,"parts"],["iPhone 14 Parts",4,"parts"]]],
    ["Advanced Parts Familiarization and Initial Practice", [["iPhone 14 Parts Continuation",0,"parts"],["Written Exam Day 2 Session",1,"exam"],["iPhone 15 Parts",2,"parts"],["iPhone 16 Parts",3,"parts"],["Q&A",4,"qa"],["iPhone 11 Assembly and Disassembly",5,"asm"]]],
    ["Assembly and Disassembly Practice", [["Written Exam Day 3 Session",0,"exam"],["iPhone 12 Assembly and Disassembly",1,"asm"],["iPhone 13 Assembly and Disassembly",2,"asm"],["iPhone 14 Assembly and Disassembly",3,"asm"],["iPhone 15 Assembly and Disassembly",4,"asm"]]],
    ["Complete iPhone Teardown and Reassembly", [["iPhone 16 Assembly and Disassembly",0,"asm"],["Written Exam Day 4 Session",1,"exam"],["Complete End-to-End Teardown",2,"asm"],["Bare Housing Familiarization",2,"parts"],["Full Reassembly",2,"asm"],["Hands-on Practice",2,"asm"]]],
    ["LCM Process and Qualification", [["Understanding the LCM Process",0,"lcm"],["Written Examination Introduction",1,"exam"],["Practical Examination Introduction",1,"exam"],["Qualification Process Overview",1,"flow"]]],
    ["Final Review, Certification and Deployment", [["Actual Checking of Examinations",0,"info"],["Final Review",0,"info"],["Certification and Certification ID",1,"flow"],["Deployment Requirements",2,"deploy"],["Who Can Be Deployed",2,"flow"]]]
  ];

  DAYS[0][1] = ECOTEC.day1.sections;

  var VER = ["v","Verified schedule"], GEN = ["g","General explanation"], PH = ["p","Trainer content placeholder"];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function tag(t) { return '<span class="src ' + t[0] + '">' + t[1] + "</span>"; }
  function ul(a) { return "<ul>" + a.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; }
  function flow() { return '<div class="flow"><b>Pass written exam</b><i>and</i><b>Pass practical exam</b><i>then</i><b>Qualified</b><i>then</i><b>May be endorsed for deployment</b></div>'; }

  function custom(d) { return ECOTEC.render && (ECOTEC.store.get("draft" + d, null) || ECOTEC[d === 1 ? "published" : "published" + d]); }

  function build(d) {
    var deck = custom(d);
    if (deck) {
      return deck.map(function (s) { return { t: s.t, title: s.title, edited: true, html: ECOTEC.render(s), note: s.note || "" }; });
    }
    if (d === 1) { return ECOTEC.day1.build(); }
    var out = [{ t: -1, title: "Day " + d, html: tag(VER) + "<p class='big'>" + DAYS[d-1][0] + "</p>" + ul(DAYS[d-1][1].map(function (x) { return x[0]; })), note: "Introduce the day and its topics." }];
    DAYS[d-1][1].forEach(function (x, t) {
      var title = x[0], r = ECOTEC.schedule.days[d-1][x[1]], kind = x[2], k = K[kind];
      var official = tag(VER) + ul(r.items) + "<p>" + r.start + " to " + r.end + ". Facilitator: " + r.who.join(", ") + "</p>" + (r.note ? "<p><strong>" + r.note + "</strong></p>" : "");
      var note = "Schedule: " + r.start + " to " + r.end + ", " + r.who.join(", ") + ". ";
      function add(head, html, extra) { out.push({ t: t, title: title, html: "<h3>" + head + "</h3>" + html, note: note + extra }); }
      var own = ECOTEC.approved[d + "|" + title];
      var ownHtml = own ? '<span class="src v">Approved material</span>' + ul(own) : "";
      if (!k) {
        add("Session overview", official + (kind === "flow" ? flow() : "") +
          (ownHtml || (kind === "deploy" ? tag(PH) + "<div class='hold'>Approved deployment requirements go here.</div>" : "")) +
          (kind === "exam" ? "<p>Listen to the instructions and ask questions before starting.</p>" : "") +
          (kind === "qa" ? "<p>What is still unclear from the session?</p>" : ""),
          kind === "exam" ? "Do not show exam questions or answers here." : "Invite questions.");
        return;
      }
      add("Learning objective", tag(GEN) + "<p class='big'>" + k[0] + "</p>" + official, "State the objective first.");
      add("Key learning points", ownHtml || ((k[1].length ? tag(GEN) + ul(k[1]) : "") + tag(PH) + "<div class='hold'>" + k[2] + " (add text, photo or diagram)</div>"),
        own ? "Explain each point with an example." : "Use approved company material for anything marked as a placeholder.");
      add("Check and discuss", tag(GEN) + "<p class='big'>" + esc(k[3]) + "</p><p>Discuss: " + esc(k[4]) + "</p><p><strong>Summary:</strong> " + k[0] + "</p>", "Not scored. Let trainees answer before you comment.");
    });
    return out;
  }

  var day = 0, slides = [], tv = false, root, say;

  function load() { var s = ECOTEC.store.get("presentation", {}); return s && typeof s === "object" ? s : {}; }
  function rec(s, d) { return s[d] || { i: 0, seen: [] }; }
  function q(sel) { return root.querySelector(sel); }

  function go(i) {
    var s = load(), p = rec(s, day);
    p.i = Math.max(0, Math.min(slides.length - 1, i));
    if (p.seen.indexOf(p.i) < 0) { p.seen.push(p.i); }
    s[day] = p; s.live = day;
    if (!ECOTEC.store.set("presentation", s)) { say("Could not save in this browser. The TV window will not follow."); }
    paint(p.i, p);
  }

  function paint(i, p) {
    var s = slides[i], n = slides.length;
    q(".slide").classList.toggle("is-cover", !!s.cover);
    q(".slide").classList.toggle("is-edited", !!s.edited);
    q(".slide").innerHTML = s.edited ? s.html : "<header><span>ECOTEC DEVICES, INC.</span><span>Day " + day + (s.time ? " | " + s.time : "") + "</span></header><div class='body'><h2>" + esc(s.title) + "</h2>" + s.html + "</div>";
    q(".count").textContent = (i + 1) + " / " + n;
    if (tv) { return; }
    q("progress").value = i + 1;
    q(".notes").textContent = s.note;
    q(".next").textContent = i + 1 < n ? slides[i+1].title : "End of presentation";
    q("#topic").value = s.t;
    q(".outline").innerHTML = slides.map(function (x, j) {
      return "<li><button type='button' data-go='" + j + "'" + (j === i ? " aria-current='true'" : "") + ">" + (p.seen.indexOf(j) > -1 ? "✓ " : "") + (j + 1) + ". " + esc(x.title) + "</button></li>";
    }).join("");
  }

  function move(step) { go((step === 0 ? 0 : rec(load(), day).i + step)); }

  function list() {
    var s = load();
    root.innerHTML = "<h1>Training Presentations</h1><div class='grid'>" + DAYS.map(function (d, i) {
      var p = rec(s, i + 1), all = build(i + 1);
      var done = d[1].filter(function (x, t) { return all.every(function (sl, j) { return sl.t !== t || p.seen.indexOf(j) > -1; }); }).length;
      return "<section class='card'><h2>Day " + (i + 1) + "</h2><p>" + d[0] + "</p><p class='muted'>" + (custom(i + 1) ? p.seen.filter(function (j) { return j < all.length; }).length + " of " + all.length + " slides viewed" : done + " of " + d[1].length + " topics viewed") + "</p><div class='actions'>" +
        "<a class='btn primary' href='#/presentation/" + (i + 1) + "'>" + (p.seen.length ? "Resume" : "Start") + "</a>" +
        (p.seen.length ? "<button type='button' data-restart='" + (i + 1) + "'>Restart</button>" : "") + "</div></section>";
    }).join("") + "</div><p class='muted'>Viewing progress is not qualification.</p><a class='btn' href='editor.html'>Edit / Import Presentation (Day 1 to 7)</a>";
  }

  function full() {
    var el = tv ? root : q(".stage");
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (!el.requestFullscreen) { say("Press F11 for full screen."); return; }
    el.requestFullscreen().catch(function () { say("Press F11 for full screen."); });
  }

  function restart(d) {
    var s = load();
    if (!confirm("Restart Day " + d + "? Viewed marks will be cleared.")) { return false; }
    delete s[d]; ECOTEC.store.set("presentation", s);
    return true;
  }

  function sync() {
    var s = load(), d = s.live || day;
    if (d !== day) { day = d; slides = build(d); }
    var p = rec(s, day);
    paint(p.i, p);
  }

  function render(main, toast) {
    var part = location.hash.split("/");
    root = main; say = toast; day = Number(part[2]); tv = part[3] === "tv";
    if (!DAYS[day-1]) { day = 0; tv = false; list(); return; }
    document.body.classList.toggle("tv", tv);
    slides = build(day);
    var bar = "<div class='bar'><button type='button' data-act='prev'>Previous</button><span class='count'></span><button type='button' data-act='nextSlide'>Next</button><button type='button' data-act='full'>Full screen</button></div>";
    var stage = "<div class='stage'><div class='frame'><article class='slide' aria-live='polite'></article></div>" + bar + "</div>";
    if (tv) { root.innerHTML = stage; sync(); return; }
    root.innerHTML = "<h1>Day " + day + ": " + DAYS[day-1][0] + "</h1><div class='console'><div>" + stage +
      "<progress max='" + slides.length + "'></progress><p class='muted'>Next: <span class='next'></span></p><section class='card'><h2>Speaker notes</h2><p class='notes'></p><label>My notes for this day (saved on this laptop)<textarea rows='3' id='mine'></textarea></label></section></div>" +
      "<aside class='card'><div class='actions'><button type='button' class='primary' data-act='tv'>Open TV window</button><button type='button' data-restart='" + day + "'>Restart</button><a class='btn' href='#/presentation'>Exit presentation</a><a class='btn' href='#/dashboard'>Dashboard</a></div>" +
      "<label>Go to topic<select id='topic'><option value='-1'>Day overview</option>" + DAYS[day-1][1].map(function (x, t) { return "<option value='" + t + "'>" + esc(x[0]) + "</option>"; }).join("") +
      "</select></label><h2>Outline</h2><ol class='outline'></ol></aside></div>";
    q("#mine").value = ECOTEC.store.get("myNotes" + day, "");
    q("#mine").addEventListener("input", function (e) { ECOTEC.store.set("myNotes" + day, e.target.value); });
    q("#topic").addEventListener("change", function (e) {
      var t = Number(e.target.value);
      go(slides.findIndex(function (s) { return s.t === t; }));
      e.target.blur();
    });
    go(rec(load(), day).i);
  }

  function active() { return day && location.hash.indexOf("#/presentation/") === 0; }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act],[data-go],[data-restart]");
    if (!b || location.hash.indexOf("#/presentation") !== 0) { return; }
    var a = b.getAttribute("data-act");
    if (b.hasAttribute("data-go")) { go(Number(b.getAttribute("data-go"))); }
    else if (b.hasAttribute("data-restart")) {
      if (restart(Number(b.getAttribute("data-restart")))) { if (day) { go(0); } else { list(); } }
    }
    else if (a === "prev") { move(-1); }
    else if (a === "nextSlide") { move(1); }
    else if (a === "full") { full(); }
    else if (a === "tv" && !window.open(location.pathname + "#/presentation/" + day + "/tv", "ecotecTV", "width=1280,height=720")) { say("Allow pop-ups for this site, then try again."); }
  });

  document.addEventListener("keydown", function (e) {
    if (!active() || e.ctrlKey || e.altKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { return; }
    var step = e.key === "ArrowRight" || e.key === " " || e.key === "PageDown" ? 1 : e.key === "ArrowLeft" || e.key === "PageUp" ? -1 : 0;
    if (!step) { return; }
    e.preventDefault();
    move(step);
  });

  window.addEventListener("storage", function (e) {
    if (active() && e.key === ECOTEC.config.storagePrefix + "draft" + day) {
      var n = day;
      ECOTEC.store.reload("draft" + n).then(function () {
        if (!active() || day !== n) { return; }
        slides = build(n);
        var p = rec(load(), n);
        p.i = Math.min(p.i, slides.length - 1);
        if (!tv) { q("progress").max = slides.length; }
        paint(p.i, p);
      });
      return;
    }
    if (active() && e.key === ECOTEC.config.storagePrefix + "presentation") { sync(); }
  });

  return { render: render };
})();
