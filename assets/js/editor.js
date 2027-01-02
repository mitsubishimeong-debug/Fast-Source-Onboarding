ECOTEC.ready.then(function () {
  "use strict";
  function $(q) { return document.querySelector(q); }
  var DAY = Number(new URLSearchParams(location.search).get("day")) || 1;
  if (DAY < 1 || DAY > 7) { DAY = 1; }
  var KEY = "draft" + DAY, PUB = DAY === 1 ? "published" : "published" + DAY;
  $("#day").value = DAY;
  $("#day").addEventListener("change", function () { location.search = "?day=" + this.value; });
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function uid() { return "s" + Math.random().toString(36).slice(2, 9); }
  function T(text, x, y, w, h, size, bold, color) { return { type: "text", text: text, x: x, y: y, w: w, h: h, size: size, bold: !!bold, color: color || "#17212f", align: "left" }; }
  function slide(title, section, body) { return { id: uid(), title: title, t: section, els: [T(title, 4, 11, 92, 9, 3.2, true, "#0a2342")].concat(body || []) }; }

  /* First run: convert the existing Day 1 slides, then follow the 22-topic order. */
  function seed() {
    var old = ECOTEC.day1.build().map(function (s) {
      var d = new DOMParser().parseFromString(s.html, "text/html").body, body = [];
      if (s.cover) { return { id: uid(), title: s.title, t: -1, note: s.note, els: [{ type: "image", src: "assets/day1-cover.jpg", x: 0, y: 0, w: 100, h: 100 }] }; }
      var lead = d.querySelector("body > p:not(.key)"), key = d.querySelector(".key"), cards = d.querySelectorAll(".cards section");
      var agenda = d.querySelectorAll(".agenda li"), rows = d.querySelector(".cards.rows"), n = cards.length;
      if (agenda.length) { body.push(T([].map.call(agenda, function (l) { return l.querySelector("b").textContent + "   " + l.lastChild.textContent.trim(); }).join("\n"), 4, 25, 92, 65, 2.4)); }
      if (lead) { body.push(T(lead.textContent, 4, 21, 92, 8, 1.8)); }
      [].forEach.call(cards, function (c, i) {
        var head = c.querySelector("h4").textContent;
        var items = [].map.call(c.querySelectorAll("li"), function (l) { return l.textContent; });
        body.push(rows ? T(head + ": " + items.join(" "), 4, 30 + i * 56 / n, 92, 56 / n, 1.7)
          : T(head + "\n• " + items.join("\n• "), 4 + i * 92 / n, 30, 92 / n - 1.5, 57, n > 3 ? 1.5 : 1.6));
      });
      if (key) { body.push(T(key.textContent, 4, 88, 92, 11, 1.7, true, "#b4232f")); }
      var out = slide(s.title, s.t, body); out.note = s.note; return out;
    });
    function by(start) { return old.filter(function (s) { return s.title.indexOf(start) === 0; })[0]; }
    function hold(title, section, text) { return slide(title, section, [T(text, 4, 30, 92, 40, 2.4, false, "#855800")]); }
    var battery = slide("Battery and Chemical Safety", 3, [T("• Do not bend, crush, puncture or stack loose batteries.\n• Protect terminals; use approved storage containers.\n• Follow SDS, labels and storage limits for solvents and adhesives.\n• Use trained methods and approved tools for battery removal.", 4, 30, 92, 45, 2.4)]);
    return old.slice(0, 13).concat([by("ESD Control During"), by("Workstation Discipline"), by("5S"), by("Housekeeping"), battery,
      hold("Practical Demonstration", 4, "[Placeholder: approved demonstration steps]"), by("Knowledge Check: ESD"), by("Knowledge Check: Safety"),
      hold("Training Assessment", 4, "[Placeholder: approved assessment instructions]"), by("Shift Start"), by("One Point Lesson"), by("Technician Pre-Job")]);
  }

  var saved = ECOTEC.store.get(KEY, null) || ECOTEC[PUB] || (DAY === 1 ? seed() : [slide("Day " + DAY + ": import your PowerPoint", -1)]);
  var slides = copy(saved), cur = 0, sel = -1, past = [], future = [], last = JSON.stringify(slides);

  function dirty() { return JSON.stringify(slides) !== JSON.stringify(saved); }
  function status(msg) { $("#status").textContent = msg || (dirty() ? "● Unsaved changes" : "✓ No unsaved changes"); }
  function commit() {
    var now = JSON.stringify(slides);
    if (now !== last) { past.push(last); if (past.length > 60) { past.shift(); } future = []; last = now; autosave(); return; }
    status();
  }
  var failed = false;
  function autosave() {
    failed = !ECOTEC.store.set(KEY, slides);
    status(failed ? "SAVE FAILED: storage is full. Use Export for Publish as a backup." : "✓ Saved automatically");
  }
  function view() {
    $("#view").innerHTML = ECOTEC.render(slides[cur]);
    var el = $("#view [data-i='" + sel + "']");
    if (el) { el.classList.add("on"); el.insertAdjacentHTML("beforeend", "<span class='grip'></span>"); }
  }
  function list() {
    var q = $("#search").value.toLowerCase();
    $("#list").innerHTML = slides.map(function (s, i) {
      var words = s.title + " " + s.els.map(function (e) { return e.text || ""; }).join(" ");
      if (words.toLowerCase().indexOf(q) < 0) { return ""; }
      return "<li draggable='true' data-s='" + i + "' class='" + (i === cur ? "on" : "") + "'>" + ECOTEC.render(s) + (i + 1) + ". " + s.title.replace(/</g, "&lt;") + "</li>";
    }).join("");
  }
  function props() {
    var e = slides[cur].els[sel], box = $("#props");
    if (!e) { box.innerHTML = "<p class='muted'>Click an element to edit it. Drag to move; drag the red corner to resize.</p>"; return; }
    function num(k, label) { return label + " <input type='number' step='0.1' data-k='" + k + "' value='" + Math.round(e[k] * 10) / 10 + "'> "; }
    box.innerHTML = (e.type === "text" ? "<textarea rows='6' data-k='text'></textarea>" + num("size", "Font size") +
      "Bold <input type='checkbox' data-k='bold' style='display:inline;width:auto'" + (e.bold ? " checked" : "") + "> <input type='color' data-k='color' style='display:inline;width:4rem'> <select data-k='align'>" +
      "<option>left</option><option>center</option><option>right</option></select> " : "") +
      num("x", "X") + num("y", "Y") + num("w", "Width") + num("h", "Height");
    if (e.type === "text") { box.querySelector("textarea").value = e.text; box.querySelector("[type=color]").value = e.color; box.querySelector("select").value = e.align; }
  }
  function all() { view(); list(); props(); status(); }
  function add(e) { slides[cur].els.push(e); sel = slides[cur].els.length - 1; commit(); all(); }
  function addImage(src) { add({ type: "image", src: src, x: 0, y: 8, w: 100, h: 92 }); }
  function download(name, text) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/javascript" })); a.download = name; a.click();
  }
  function pptx() {
    if (!window.PptxGenJS) { status("PPTX library did not load. Check the internet connection."); return; }
    var p = new PptxGenJS(), W = 13.333, H = 7.5, jobs = [];
    p.layout = "LAYOUT_WIDE"; var missing = 0;
    slides.forEach(function (s) {
      var out = p.addSlide();
      out.addText("ECOTEC DEVICES, INC.", { x: 0, y: 0, w: W, h: 0.6, fill: { color: "0A2342" }, color: "FFFFFF", bold: true, fontSize: 16, fontFace: "Segoe UI" });
      s.els.forEach(function (e) {
        var o = { x: e.x * W / 100, y: e.y * H / 100, w: e.w * W / 100, h: e.h * H / 100 };
        if (e.type === "text") {
          o.fontSize = e.size * 9.6; o.bold = e.bold; o.color = e.color.slice(1); o.align = e.align; o.valign = "top"; o.margin = 0; o.fontFace = "Segoe UI";
          out.addText(e.text, o); return;
        }
        var img = new Image(); img.src = e.src;
        /* keep proportions: fit inside the box, as on screen */
        jobs.push(img.decode().then(function () {
          var r = img.width / img.height, w = Math.min(o.w, o.h * r), h = w / r;
          var c = document.createElement("canvas"); c.width = img.width; c.height = img.height; c.getContext("2d").drawImage(img, 0, 0);
          out.addImage({ data: c.toDataURL("image/jpeg", 0.9), x: o.x + (o.w - w) / 2, y: o.y + (o.h - h) / 2, w: w, h: h });
        }).catch(function () { missing++; }));
      });
    });
    Promise.all(jobs).then(function () { return p.writeFile({ fileName: "ECOTEC-Day1.pptx" }); })
      .then(function () { status(missing ? "PPTX exported, but " + missing + " image(s) could not be loaded. Check those slides." : "PPTX exported."); }, function () { status("PPTX export failed. Open the editor from GitHub Pages and retry."); });
  }

  var act = {
    add: function () { slides.splice(cur + 1, 0, slide("New slide", slides[cur].t)); cur++; sel = -1; },
    dup: function () { var c = copy(slides[cur]); c.id = uid(); slides.splice(++cur, 0, c); },
    del: function () { if (slides.length > 1 && confirm("Delete this slide?")) { slides.splice(cur, 1); cur = Math.min(cur, slides.length - 1); sel = -1; } },
    rm: function () { if (sel >= 0) { slides[cur].els.splice(sel, 1); sel = -1; } },
    clear: function () { if (confirm("Delete ALL Day " + DAY + " slides?")) { slides = [slide("Day " + DAY + ": import your PowerPoint", -1)]; cur = 0; sel = -1; } },
    cancel: function () { if (confirm("Discard all changes since the last save?")) { slides = copy(saved); cur = 0; sel = -1; } }
  };
  function history(from, to) {
    if (!from.length) { return; }
    to.push(last); last = from.pop(); slides = JSON.parse(last); cur = Math.min(cur, slides.length - 1); sel = -1; all(); autosave();
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-a]"); if (!b) { return; }
    var a = b.getAttribute("data-a");
    if (act[a]) { act[a](); commit(); all(); }
    else if (a === "undo") { history(past, future); }
    else if (a === "redo") { history(future, past); }
    else if (a === "text") { add(T("New text", 10, 40, 60, 10, 2.4)); }
    else if (a === "save") {
      if (ECOTEC.store.set(KEY, slides)) { saved = copy(slides); status(); } else { status("SAVE FAILED: storage is full. Use Export for Publish as a backup."); }
    }
    else if (a === "preview") { sel = -1; view(); $("#view").requestFullscreen(); }
    else if (a === "pptx") { pptx(); }
    else if (a === "publish") { download("day" + DAY + "-published.js", "window.ECOTEC = window.ECOTEC || {};\nECOTEC." + PUB + " = " + JSON.stringify(slides) + ";\n"); }
    else if (a === "import") { $("#imp").click(); }
  });
  /* One exported slide picture becomes one full slide, so it looks exactly like PowerPoint. */
  function pictureSlide(f) {
    return createImageBitmap(f).then(function (img) {
      var k = Math.min(1, 1600 / img.width), c = document.createElement("canvas");
      c.width = img.width * k; c.height = img.height * k;
      var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      return { skipped: 0, slides: [{ id: uid(), title: f.name.replace(/\.\w+$/, ""), t: -1, note: "", full: true, bg: "#000", els: [{ type: "image", src: c.toDataURL("image/jpeg", 0.9), x: 0, y: 0, w: 100, h: 100 }] }] };
    });
  }
  $("#imp").multiple = true;
  $("#imp").addEventListener("change", function () {
    var input = this, files = Array.from(this.files).sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true }); });
    var file = files[0];
    if (!file) { return; }
    var isPicture = /\.(png|jpe?g)$/i.test(file.name);
    if (isPicture || /\.pptx$/i.test(file.name)) {
      var added = [], skipped = 0, bad = [];
      status("Importing...");
      files.reduce(function (chain, f) {
        return chain.then(function () { return isPicture ? pictureSlide(f) : ECOTEC.importPptx(f); }).then(function (res) {
          added = added.concat(res.slides.map(function (s) { s.id = uid(); return s; })); skipped += res.skipped;
        }).catch(function () { bad.push(f.name); });
      }, Promise.resolve()).then(function () {
        input.value = "";
        if (!added.length) { status("Could not read: " + bad.join(", ")); return; }
        var empty = slides.length === 1 && slides[0].title === "Day " + DAY + ": import your PowerPoint";
        var start = empty ? 0 : slides.length;
        slides = (empty ? [] : slides).concat(added); cur = start; sel = -1; commit(); all();
        if (!failed) { status("✓ Added " + added.length + " slides. Total: " + slides.length + (skipped ? " (" + skipped + " item(s) not supported)" : "") + (bad.length ? ". Could not read: " + bad.join(", ") : "")); }
      });
      return;
    }
    file.text().then(function (t) {
      try {
        var data = JSON.parse(t.split("ECOTEC." + PUB + " = ")[1].trim().replace(/;$/, ""));
        if (!data.length) { throw 0; }
        slides = data; cur = 0; sel = -1; commit(); all();
      } catch (e) { status("That file could not be read."); }
    });
    this.value = "";
  });
  $("#file").addEventListener("change", function () {
    var i = new Image();
    i.onload = function () {
      var c = document.createElement("canvas"), k = Math.min(1, 1280 / i.width);
      c.width = i.width * k; c.height = i.height * k;
      var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
      var src = c.toDataURL("image/jpeg", 0.85), e = slides[cur].els[sel];
      if (e && e.type === "image") { e.src = src; commit(); all(); } else { addImage(src); }
    };
    i.src = URL.createObjectURL(this.files[0]); this.value = "";
  });
  $("#search").addEventListener("input", list);
  $("#props").addEventListener("input", function (ev) {
    var k = ev.target.getAttribute("data-k"), e = slides[cur].els[sel]; if (!k || !e) { return; }
    e[k] = k === "bold" ? ev.target.checked : ev.target.type === "number" ? Number(ev.target.value) : ev.target.value;
    if (k === "text" && sel === 0) { slides[cur].title = e.text; }
    view(); status();
  });
  $("#props").addEventListener("change", function () { commit(); list(); });

  var drag = null, from = -1;
  $("#view").addEventListener("pointerdown", function (ev) {
    if (document.fullscreenElement) { return; }
    var el = ev.target.closest(".el"); sel = el ? Number(el.getAttribute("data-i")) : -1;
    var e = slides[cur].els[sel];
    if (e) { drag = { e: e, x: ev.clientX, y: ev.clientY, o: copy(e), size: ev.target.classList.contains("grip") }; }
    if (document.activeElement) { document.activeElement.blur(); }
    view(); props(); ev.preventDefault();
  });
  window.addEventListener("pointermove", function (ev) {
    if (!drag) { return; }
    var r = $("#view").getBoundingClientRect(), dx = (ev.clientX - drag.x) / r.width * 100, dy = (ev.clientY - drag.y) / r.height * 100, e = drag.e;
    if (drag.size) {
      e.w = Math.max(5, drag.o.w + dx);
      e.h = e.type === "image" ? drag.o.h * e.w / drag.o.w : Math.max(4, drag.o.h + dy);
    } else { e.x = drag.o.x + dx; e.y = drag.o.y + dy; }
    view();
  });
  window.addEventListener("pointerup", function () { if (drag) { drag = null; commit(); props(); list(); } });
  $("#list").addEventListener("click", function (ev) { var li = ev.target.closest("li[data-s]"); if (li) { cur = Number(li.getAttribute("data-s")); sel = -1; all(); } });
  $("#list").addEventListener("dragstart", function (ev) { from = Number(ev.target.getAttribute("data-s")); ev.dataTransfer.setData("text", from); });
  $("#list").addEventListener("dragover", function (ev) { ev.preventDefault(); });
  $("#list").addEventListener("drop", function (ev) {
    ev.preventDefault(); var li = ev.target.closest("li[data-s]"); if (!li || from < 0) { return; }
    cur = Number(li.getAttribute("data-s")); slides.splice(cur, 0, slides.splice(from, 1)[0]); from = -1; sel = -1; commit(); all();
  });
  document.addEventListener("keydown", function (ev) {
    if (!document.fullscreenElement) { return; }
    var step = /^(ArrowRight|PageDown| )$/.test(ev.key) ? 1 : /^(ArrowLeft|PageUp)$/.test(ev.key) ? -1 : 0;
    if (step) { ev.preventDefault(); cur = Math.max(0, Math.min(slides.length - 1, cur + step)); sel = -1; view(); }
  });
  document.addEventListener("fullscreenchange", all);
  window.addEventListener("beforeunload", function (ev) { if (failed) { ev.preventDefault(); ev.returnValue = ""; } });
  all();
  window.addEventListener("ecotec-savefail", function () { failed = true; status("SAVE FAILED: storage is full. Use Export for Publish now."); });
  $("#imp").accept = ".pptx,.js,.png,.jpg,.jpeg";
  $("[data-a='import']").textContent = "Import PowerPoint / Pictures";
  $("[data-a='del']").insertAdjacentHTML("afterend", "<button data-a='clear' class='danger'>Delete all</button>");
});
