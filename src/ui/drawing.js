const canvas = document.querySelector("canvas");
let ctx = canvas.getContext("2d", { alpha: false });
const navy = "#073462",
  ink = "#123d64",
  blue = "#0785de",
  white = "#fff";
let W, H, scale, originX, originY, background, board, tiles, balloons, icons, logo;
let game = null,
  screen = "menu",
  track = 1,
  paused = false,
  quitting = false,
  hover = -1;
let mouse = { x: -500, y: -500 },
  showFps = false,
  fps = 0;
const boxes = [],
  actions = [];
const iconIDs = [669, 673, 682, 695, 680, 671, 693, 677, 675, 684, 688, 701];
function label(c, str, x, y, size, color = white, align = "center", max = 1000, stroke = 0, edge = navy) {
  c.save();
  c.textAlign = align;
  c.textBaseline = "middle";
  c.font = size + "px Lilita, sans-serif";
  c.lineJoin = "round";
  if (stroke) {
    c.lineWidth = stroke;
    c.strokeStyle = edge;
    c.strokeText(str, x, y, max);
  }
  c.fillStyle = color;
  c.fillText(str, x, y, max);
  c.restore();
}
function rect(c, x, y, w, h, r, col, edge, weight = 1) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = col;
  c.fill();
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = weight;
    c.stroke();
  }
}
function circle(c, x, y, r, col, edge, weight = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, 2 * Math.PI);
  c.fillStyle = col;
  c.fill();
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = weight;
    c.stroke();
  }
}
function gradient(c, y, h, ...colors) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
function surface(w, h, s, paint) {
  const a = document.createElement("canvas");
  a.width = Math.ceil(w * s);
  a.height = Math.ceil(h * s);
  const c = a.getContext("2d");
  c.scale(a.width / w, a.height / h);
  paint(c);
  return a;
}
function hit(x, y, w, h, fn) {
  const i = boxes.length;
  boxes.push([x, y, x + w, y + h]);
  actions.push(fn);
  return mouse.x >= x && mouse.y >= y && mouse.x < x + w && mouse.y < y + h;
}
function button(x, y, w, h, str, fn, scheme = "blue", size = 16) {
  const hot = hit(x, y, w, h, fn);
  const c = ctx;
  const [l, d, base] = {
    blue: ["#44cafa", "#087ee0", "#045eae"],
    green: ["#a6ea35", "#46b407", "#268108"],
    red: ["#ff8a4e", "#f03928", "#b51e1f"],
    gold: ["#ffdb34", "#ff900d", "#d95904"],
    gray: ["#9fb9ce", "#62859e", "#426278"],
  }[scheme];
  c.save();
  if (hot) c.translate(0, -1);
  rect(c, x, y + 2, w, h, 8, base, navy, 1.6);
  rect(c, x, y, w, h - 1, 8, gradient(c, y, h, hot ? "#fff6a9" : l, d), navy, 1.6);
  rect(c, x + 2, y + 2, w - 4, h * 0.34, 6, "#ffffff2b");
  label(c, str, x + w / 2, y + h * 0.5, size, white, "center", w - 10, 2.4);
  c.restore();
}
