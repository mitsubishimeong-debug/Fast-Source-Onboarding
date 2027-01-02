/* Draws one editable slide. Positions and font sizes are percentages of the slide. */
window.ECOTEC = window.ECOTEC || {};
ECOTEC.render = function (s) {
  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  return "<div class='canvas' style='background:" + esc(s.bg || "#fff") + "'>" + (s.full ? "" : "<div class='chead'>ECOTEC DEVICES, INC.</div>") + s.els.map(function (e, i) {
    var pos = "left:" + +e.x + "%;top:" + +e.y + "%;width:" + +e.w + "%;height:" + +e.h + "%;";
    if (e.type === "image") { return "<div class='el' data-i='" + i + "' style='" + pos + "'><img alt='' draggable='false' src='" + esc(e.src) + "'></div>"; }
    return "<div class='el txt' data-i='" + i + "' style='" + pos + "font-size:" + +e.size + "cqw;background:" + esc(e.fill || "transparent") + ";color:" + esc(e.color) + ";text-align:" + esc(e.align) + ";font-weight:" + (e.bold ? 700 : 400) + "'>" + esc(e.text) + "</div>";
  }).join("") + "</div>";
};
/* Published files for Day 2 to 7 (missing ones are simply skipped). */
for (var n = 2; n <= 7; n++) { document.write('<script src="assets/data/day' + n + '-published.js"></scr' + 'ipt>'); }
