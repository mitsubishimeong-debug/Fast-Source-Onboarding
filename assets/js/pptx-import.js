/* Reads a .pptx in the browser and turns it into editor slides (text, pictures, tables, backgrounds). */
window.ECOTEC = window.ECOTEC || {};
ECOTEC.importPptx = async function (file) {
  var zip = await JSZip.loadAsync(file), skipped = 0;
  function all(n, tag) { return n ? Array.from(n.getElementsByTagName(tag)) : []; }
  function one(n, tag) { return all(n, tag)[0]; }
  async function xml(p) { var f = zip.file(p); return f ? new DOMParser().parseFromString(await f.async("string"), "application/xml") : null; }
  async function rels(p) {
    var i = p.lastIndexOf("/"), d = await xml(p.slice(0, i) + "/_rels/" + p.slice(i + 1) + ".rels"), out = {};
    all(d, "Relationship").forEach(function (r) {
      var t = r.getAttribute("Target"), path = t[0] === "/" ? t.slice(1) : new URL(t, "http://x/" + p).pathname.slice(1);
      out[r.getAttribute("Id")] = { path: path, type: r.getAttribute("Type").split("/").pop() };
    });
    return out;
  }
  function related(r, type) { return Object.values(r).filter(function (x) { return x.type === type; })[0]; }
  var pres = await xml("ppt/presentation.xml"), prels = await rels("ppt/presentation.xml");
  var size = one(pres, "p:sldSz"), W = +size.getAttribute("cx"), H = +size.getAttribute("cy");
  var theme = await xml((related(prels, "theme") || { path: "ppt/theme/theme1.xml" }).path), colors = {};
  Array.from((one(theme, "a:clrScheme") || { children: [] }).children).forEach(function (c) {
    var v = c.firstElementChild; colors[c.localName] = "#" + (v.getAttribute("lastClr") || v.getAttribute("val"));
  });
  var ALIAS = { tx1: "dk1", bg1: "lt1", tx2: "dk2", bg2: "lt2" };
  function color(n) {
    if (!n) { return ""; }
    var s = one(n, "a:srgbClr"), c = one(n, "a:schemeClr");
    return s ? "#" + s.getAttribute("val") : c ? colors[ALIAS[c.getAttribute("val")] || c.getAttribute("val")] || "" : "";
  }
  function child(n, name) { return n && Array.from(n.children).filter(function (c) { return c.localName === name; })[0]; }
  async function picture(path) {
    var f = zip.file(path), ext = path.split(".").pop().toLowerCase();
    var mime = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", bmp: "image/bmp", svg: "image/svg+xml" }[ext];
    if (!f || !mime) { skipped++; return ""; }
    var img = new Image(); img.src = "data:" + mime + ";base64," + await f.async("base64");
    try { await img.decode(); } catch (e) { skipped++; return ""; }
    var k = Math.min(1, 1100 / Math.max(img.width, img.height, 1)), c = document.createElement("canvas");
    c.width = Math.max(1, img.width * k); c.height = Math.max(1, img.height * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL(ext === "jpg" || ext === "jpeg" ? "image/jpeg" : "image/webp", 0.75);
  }
  function box(xf, map) {
    var o = child(xf, "off"), e = child(xf, "ext");
    if (!o || !e) { return null; }
    return { x: (map.x + o.getAttribute("x") * map.sx) / W * 100, y: (map.y + o.getAttribute("y") * map.sy) / H * 100,
      w: e.getAttribute("cx") * map.sx / W * 100, h: e.getAttribute("cy") * map.sy / H * 100 };
  }
  function xfrm(n) { return child(child(n, "spPr") || child(n, "grpSpPr"), "xfrm") || child(n, "xfrm"); }
  function inherited(ph, docs) {
    for (var d of docs) {
      var hit = all(d, "p:sp").filter(function (s) {
        var p = one(s, "p:ph");
        return p && (ph.getAttribute("idx") ? p.getAttribute("idx") === ph.getAttribute("idx") : (p.getAttribute("type") || "body").replace("ctrTitle", "title") === (ph.getAttribute("type") || "body").replace("ctrTitle", "title"));
      })[0];
      if (hit && xfrm(hit)) { return xfrm(hit); }
    }
  }
  function textEl(pos, text, size, bold, col, align, fill) {
    return { type: "text", text: text, x: pos.x, y: pos.y, w: pos.w, h: pos.h, size: size * 12700 / W * 100, bold: bold, color: col || colors.dk1 || "#000000", align: align, fill: fill || "" };
  }
  async function walk(tree, r, map, docs, els, decor) {
    for (var n of Array.from(tree ? tree.children : [])) {
      var tag = n.localName, ph = one(n, "p:ph");
      if (decor && ph) { continue; }
      if (tag === "AlternateContent") { await walk(child(n, "Fallback"), r, map, docs, els, decor); continue; }
      if (tag === "grpSp") {
        var g = xfrm(n), o = child(g, "off"), e = child(g, "ext"), co = child(g, "chOff"), ce = child(g, "chExt"), m = map;
        if (co && ce) {
          var sx = e.getAttribute("cx") / (ce.getAttribute("cx") || 1), sy = e.getAttribute("cy") / (ce.getAttribute("cy") || 1);
          m = { sx: map.sx * sx, sy: map.sy * sy, x: map.x + map.sx * (o.getAttribute("x") - co.getAttribute("x") * sx), y: map.y + map.sy * (o.getAttribute("y") - co.getAttribute("y") * sy) };
        }
        await walk(n, r, m, docs, els, decor); continue;
      }
      if (tag !== "sp" && tag !== "pic" && tag !== "graphicFrame") { continue; }
      var pos = box(xfrm(n) || (ph && inherited(ph, docs)), map);
      if (!pos) { continue; }
      var blip = one(n, "a:blip");
      if (blip && r[blip.getAttribute("r:embed")]) {
        var src = await picture(r[blip.getAttribute("r:embed")].path);
        if (src) { els.push(Object.assign({ type: "image", src: src }, pos)); }
        if (tag === "pic") { continue; }
      }
      if (tag === "graphicFrame") {
        var rows = all(n, "a:tr").map(function (tr) { return all(tr, "a:tc").map(function (c) { return all(c, "a:t").map(function (t) { return t.textContent; }).join(""); }).join("  |  "); });
        if (rows.length) { els.push(textEl(pos, rows.join("\n"), 14, false, "", "left")); } else { skipped++; }
        continue;
      }
      var type = ph ? ph.getAttribute("type") || "body" : "", title = /title/i.test(type);
      var text = all(n, "a:p").map(function (p) {
        var t = Array.from(p.children).map(function (c) { return c.localName === "br" ? "\n" : c.localName === "r" || c.localName === "fld" ? (one(c, "a:t") || {}).textContent || "" : ""; }).join("");
        return t && (one(p, "a:buChar") || (type === "body" && !one(p, "a:buNone"))) ? "• " + t : t;
      }).join("\n").trim();
      var fill = color(child(child(n, "spPr"), "solidFill"));
      if (!text && !fill) { continue; }
      var rp = one(n, "a:rPr"), pp = one(n, "a:pPr"), fit = one(n, "a:normAutofit");
      var pt = (rp && rp.getAttribute("sz") ? rp.getAttribute("sz") / 100 : title ? 40 : 18) * (fit && fit.getAttribute("fontScale") ? fit.getAttribute("fontScale") / 100000 : 1);
      var col = color(child(rp, "solidFill")) || color(one(child(n, "style"), "a:fontRef"));
      var algn = pp && pp.getAttribute("algn");
      els.push(textEl(pos, text, pt, title || !!(rp && rp.getAttribute("b") === "1"), col, algn === "ctr" || type === "ctrTitle" ? "center" : algn === "r" ? "right" : "left", fill));
    }
  }
  var slides = [], ids = all(pres, "p:sldId");
  for (var i = 0; i < ids.length; i++) {
    var path = prels[ids[i].getAttribute("r:id")].path, doc = await xml(path), r = await rels(path);
    var lp = (related(r, "slideLayout") || {}).path, layout = lp && await xml(lp), lr = lp ? await rels(lp) : {};
    var mp = (related(lr, "slideMaster") || {}).path, master = mp && await xml(mp), mr = mp ? await rels(mp) : {};
    var els = [], bg = "#ffffff", same = { x: 0, y: 0, sx: 1, sy: 1 };
    var source = [[doc, r], [layout, lr], [master, mr]].filter(function (a) { return one(a[0], "p:bg"); })[0];
    if (source) {
      var b = one(source[0], "p:bg"), bl = one(b, "a:blip");
      bg = color(b) || bg;
      if (bl && source[1][bl.getAttribute("r:embed")]) {
        var s = await picture(source[1][bl.getAttribute("r:embed")].path);
        if (s) { els.push({ type: "image", src: s, x: 0, y: 0, w: 100, h: 100 }); }
      }
    }
    await walk(one(master, "p:spTree"), mr, same, [], els, true);
    await walk(one(layout, "p:spTree"), lr, same, [], els, true);
    await walk(one(doc, "p:spTree"), r, same, [layout, master], els, false);
    var first = els.filter(function (e) { return e.type === "text" && e.text; })[0];
    slides.push({ id: "p" + Date.now().toString(36) + i, title: first ? first.text.split("\n")[0].slice(0, 60) : "Slide " + (i + 1), t: -1, note: "", full: true, bg: bg, els: els });
  }
  return { slides: slides, skipped: skipped };
};
