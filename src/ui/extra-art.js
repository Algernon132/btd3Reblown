// Original canvas art for the optional towers. All artwork uses a uniform scale.
const extraImages = new Map();
function star(c, x, y, outer, inner, points, color, edge) {
  c.beginPath();
  for (let i = 0; i < 2 * points; i++) {
    const r = i % 2 ? inner : outer,
      angle = (i * Math.PI) / points - Math.PI / 2;
    c.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
  }
  c.closePath();
  c.fillStyle = color;
  c.fill();
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = 1.2;
    c.stroke();
  }
}
function drawPortrait(c, type) {
  const outline = "#39202b",
    fur = "#98512d",
    ear = "#f7a849",
    face = "#ffd187";

  c.lineJoin = "round";
  c.lineCap = "round";
  function shape(path, color, edge = outline, width = 1.35) {
    const p = new Path2D(path);
    c.fillStyle = color;
    c.fill(p);
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.stroke(p);
    }
  }
  if (type === "solar") star(c, 0, 0, 21, 15, 12, "#ffad11", "#ae4213");
  for (const s of [-1, 1]) {
    circle(c, 12 * s, 0, 5, fur, outline, 1.4);
    circle(c, 12 * s, 0, 2.8, ear);
  }
  circle(c, 0, 0, 12, fur, outline, 1.6);
  c.save();

  shape("M0 -4 C-8 -11 -14 1 -8 6 Q0 14 8 6 C14 1 8 -11 0 -4", face, "#723018", 1);
  for (const s of [-1, 1]) {
    circle(c, 4 * s, 0, 1.9, "#211926");
    circle(c, 4 * s - 0.5, -0.6, 0.6, white);
  }
  shape("M-3 4 Q0 7 3 4 Q0 9 -3 4", "#582528", null);
  if (type === "sprayer") {
    rect(c, -12, -5, 24, 9, 3, "#334651", outline);
    for (const s of [-1, 1]) {
      circle(c, 5 * s, -1, 4.8, "#326456", "#b0f248", 1.4);
      circle(c, 5 * s, -1, 2.8, "#62d7de");
      circle(c, 5 * s - 1, -2, 1.1, "#e5ffff");
    }
    rect(c, -9, -10, 18, 3, 1, "#b9f655", outline);
  } else if (type === "wizard") {
    shape("M-11 -6 Q-8 -19 6 -20 L4 -16 L11 -6 Z", "#742cc4", "#372054");
    rect(c, -14, -8, 28, 4, 2, "#b37bff", "#3a2162", 1.3);
    star(c, -1, -12, 4.7, 2, 5, "#fff065");
  } else if (type === "gatling") {
    shape("M-13 -3 C-15 -18 14 -18 13 -3 L10 -1 Q0 -5 -10 -1Z", "#286392", "#182539");
    rect(c, -2, -12, 4, 8, 1, "#56deff");
    for (const s of [-1, 1]) rect(c, 12 * s - 2.5, -4, 5, 9, 2, "#16384f", outline);
    rect(c, -11, -5, 22, 2, 1, "#7ec4cd");
  } else {
    shape("M-12 -5 L-9 -11 L0 -9 L9 -11 L12 -5 Q0 -2 -12 -5", "#107b83", "#0e4955");
    star(c, 0, -8, 7, 4.5, 8, "#ffce19", "#b55108");
    circle(c, 0, -8, 3.2, "#fffbd0");
  }
  c.restore();
}
// Board sprites share the Dart Monkey's 46 × 40 footprint. Layer the two
// upgrade paths independently so buying them in either order gives the same art.
function drawEquipment(c, type, left, right) {
  const dark = "#39202b",
    gold = "#ffc529",
    ivory = "#fff9bf";
  const pair = [-1, 1];
  function shape(path, color, edge = dark, width = 1.3) {
    const p = new Path2D(path);
    c.fillStyle = color;
    c.fill(p);
    c.lineWidth = width;
    c.strokeStyle = edge;
    c.stroke(p);
  }
  function gem(x, y, r, color) {
    circle(c, x, y, r, color, dark, 1.2);
    circle(c, x - r * 0.28, y - r * 0.3, r * 0.35, white);
  }
  c.lineJoin = "round";
  c.lineCap = "round";
  // Shoulder armor and tail.
  shape("M6 10 Q21 23 22 12 C22 5 14 6 16 11 Q19 9 18 13 Q16 16 9 7Z", "#9b502c");
  rect(c, -16, -12, 32, 25, 9, extraTowers[type].color, dark, 1.5);
  if (type === "sprayer") {
    const acid = ["#98ea26", "#faca23", "#c3ff1c"][left];
    for (const s of pair) {
      rect(c, s * 15 - 5, -12, 10, 24, 4, "#22474b", dark, 1.5);
      rect(c, s * 15 - 4, -9, 8, 17, 3, acid);
    }
    // Quick Pump adds a brass manifold. Splatter opens a three-way nozzle.
    for (const x of right === 2 ? [-11, 0, 11] : [0]) {
      rect(c, x - 3, -20, 6, 13, 2, "#297982", dark, 1.4);
      rect(c, x - 5, -21, 10, 5, 1, right ? gold : "#7acd46", dark, 1.4);
    }
    if (right) rect(c, -14, -15, 28, 5, 2, "#ef7424", dark);
  } else if (type === "wizard") {
    shape("M-20 7L-17 -14L0 -5L19 -13L21 8L0 15Z", ["#542087", "#2748ac", "#d94075"][right]);
    rect(c, 14, -18, 3, 28, 1, left ? gold : "#b1702f", dark);
    if (left === 2) shape("M16 -22L8 -13H14L11 -5L23 -16H17L21 -22Z", "#ffed43", "#432071");
    else star(c, 15, -15, left ? 8 : 6, 3.4, 5, left ? "#4cfaff" : "#f4c6ff", "#512480");
    if (right === 2) star(c, -15, -12, 7, 3, 6, "#ffcd36", "#69246f");
  } else if (type === "gatling") {
    for (const x of right === 2 ? [-6, 6] : [0]) {
      rect(c, x - 5, -22, 10, 14, 2, "#172b43", dark);
      for (const dx of [-3, 0, 3])
        rect(c, x + dx - 1, -21, 2, 10, 1, ["#88b6ce", "#e3effa", "#ff6625"][left]);
      rect(c, x - 6, -17, 12, 4, 1, left === 2 ? gold : "#3c6b82", dark);
    }
    if (right)
      for (const s of pair) {
        rect(c, s * 16 - 5, -12, 10, 20, 3, "#234056", dark);
        for (const y of [-9, -4, 1]) rect(c, s * 16 - 4, y, 8, 3, 1, "#60e6ff");
      }
  } else {
    c.save();
    c.scale(1.1, 0.94);
    star(c, 0, 0, 20, 15, 12, ["#ff9412", "#ff5934", "#e92c19"][left], "#a9400b");
    c.restore();
    for (const s of pair) {
      gem(s * 12, -13, 5, right ? "#ffca00" : ivory);
      if (right === 2) gem(s * 5, -17, 4, ivory);
    }
    if (left) star(c, 0, -12, 8, 5, 8, ivory, "#ef6816");
  }
  for (const s of pair) {
    circle(c, 17 * s, 0, 5.3, "#a85631", dark, 1.4);
    circle(c, 17 * s, 0, 3.1, "#ffc163");
  }
  circle(c, 0, 0, 14, "#94502e", dark, 1.5);
  c.scale(1, -1);
  shape("M0 -4C-11 -14 -16 5 -8 9Q0 15 8 9C16 5 11 -14 0 -4", "#ffd389", "#683414");
  for (const s of pair) gem(s * 5, 0, 2, "#24172a");
  shape("M-3 5Q0 8 3 5Q0 10 -3 5", "#712728");
  if (type === "sprayer") {
    rect(c, -14, -6, 28, 11, 4, "#163843", dark);
    for (const s of pair) gem(6 * s, -1, 5, ["#56e5e4", "#ffc52b", "#b1ff00"][left]);
    if (left === 2) {
      shape("M-8 5L0 2L8 5L6 11L0 13L-6 11Z", "#284354");
      for (const s of pair) rect(c, s * 7 - 3, 5, 6, 6, 2, "#bdff23", dark);
    }
  } else if (type === "wizard") {
    shape("M-13 -6Q-8 -19 9 -18L5 -14L13 -6Z", ["#8033cf", "#0867bd", "#202665"][left]);
    rect(c, -16, -8, 32, 5, 2, ["#bf85ff", "#63edff", "#ffbd29"][right], dark);
    star(c, 0, -11, 6, 3, left === 2 ? 8 : 5, left ? "#7fffff" : gold, "#54227a");
    if (right) gem(-7, 0, 4, right === 2 ? "#ff8330" : "#87ecff");
  } else if (type === "gatling") {
    shape("M-15 -3C-16 -20 16 -20 15 -3L10 -1Q0 -5 -10 -1Z", ["#265a87", "#335676", "#af3024"][left]);
    for (const s of pair) rect(c, 14 * s - 3, -6, 6, 12, 2, right ? "#24b9de" : "#162842", dark);
    rect(c, -3, -14, 6, 9, 1, left === 2 ? gold : "#54e4ff");
    if (left) shape("M-12 -4H12L10 3L3 4L0 1L-3 4L-10 3Z", left === 2 ? "#ffab28" : "#4ee9f6");
  } else {
    shape("M-15 -5L-12 -14L-6 -9L0 -17L6 -9L12 -14L15 -5Q0 -1 -15 -5", left ? gold : "#0c8586");
    star(c, 0, -9, 7, 4, 8, left === 2 ? "#ff5d22" : gold, "#a74d07");
    gem(0, -9, 3, left === 2 ? "#ffed00" : ivory);
    if (left === 2) for (const s of pair) gem(s * 5, 0, 2.8, gold);
  }
}
function drawExtraMonkey(c, type, x, y, angle, size, tower = null, recoil = 0, portrait = false) {
  const left = tower?.upgrade2 ? 2 : tower?.upgrade1 ? 1 : 0;
  const right = tower?.upgrade4 ? 2 : tower?.upgrade3 ? 1 : 0;
  const key = [type, portrait, left, right].join("/");
  if (!extraImages.has(key))
    extraImages.set(
      key,
      surface(56, 56, 4, (p) => {
        p.translate(28, 28);
        if (portrait) drawPortrait(p, type);
        else drawEquipment(p, type, left, right);
      }),
    );
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  c.translate(0, recoil * 2.5);
  c.drawImage(extraImages.get(key), -28, -28, 56, 56);
  if (!portrait && type === "gatling" && recoil > 0.5)
    for (const x of right === 2 ? [-6, 6] : [0]) star(c, x, -23, 6 * recoil, 2, 6, "#fff16b", "#ff8615");
  c.restore();
}
function extraBadge(c, type, x, y, r) {
  const color = extraTowers[type].color;
  circle(c, x, y, r, gradient(c, y - r, r * 2, white, color), navy, 1);
  drawExtraMonkey(c, type, x, y + 1, 0, r / 21, null, 0, true);
}
function experimentSwitch(centerY, zoom) {
  const x = 177,
    y = 433,
    w = 286,
    h = 36;
  const hot = hit(320 - (w * zoom) / 2, centerY - (h * zoom) / 2, w * zoom, h * zoom, toggleExperimental);
  ctx.save();
  ctx.translate(320, centerY);
  ctx.scale(zoom, zoom);
  ctx.translate(-320, -451);
  if (hot) ctx.translate(0, -1);
  rect(ctx, x, y + 2, w, h, 18, navy, navy, 2);
  rect(ctx, x, y, w, h, 18, gradient(ctx, y, h, "#1d80cf", "#074680"), hot ? "#ffde51" : white, 2);
  for (let i = 0; i < 4; i++) extraBadge(ctx, extraKeys[i], 196 + i * 20, y + 18, 12);
  label(ctx, "Experimental towers", 334, y + 18.5, 14, white, "center", 124, 1.8);
  rect(ctx, 403, y + 6, 52, 24, 12, experimental ? "#62cf27" : "#395578", navy, 1.4);
  circle(ctx, experimental ? 443 : 415, y + 18, 9, white);
  label(ctx, experimental ? "ON" : "OFF", experimental ? 420 : 437, y + 18.5, 11, white, "center", 22, 1.4);
  ctx.restore();
}
function upgradeIcon(c, t, x, y, tier) {
  c.save();
  c.translate(x, y);
  c.scale(1.94, 1.94);
  c.lineJoin = "round";
  c.lineCap = "round";
  function path(d, fill, outline = navy) {
    const shape = new Path2D(d);
    c.fillStyle = fill;
    c.fill(shape);
    c.strokeStyle = outline;
    c.lineWidth = 1.1;
    c.stroke(shape);
  }
  if (t.type === "sprayer") {
    if (tier <= 2) {
      path("M0 -10 Q-13 5 -3 8 Q0 10 4 8 Q12 4 0 -10", tier === 2 ? "#e6fa0d" : "#7ddd21", "#285825");
      circle(c, -2, 2, 1.8, white);
      if (tier === 2) for (const x of [5, 8]) circle(c, x, x === 5 ? -7 : -3, 1.7, "#eeff21", "#566d04", 0.7);
    } else {
      star(c, 0, 0, 10, 5, tier === 3 ? 5 : 8, "#a4ec1a", "#4a7310");
      circle(c, -1, -2, 2, white);
    }
  } else if (t.type === "wizard") {
    if (tier <= 2)
      path("M-1 -10 L7 -10 L1 -2 L7 -2 L-6 10 L-2 2 L-8 2 Z", tier === 1 ? "#fff" : "#ffed30", "#642b99");
    else if (tier === 3) {
      path("M-8 6 L-4 1 L-5 -1 L5 -9 L10 -1 L0 5 L-1 4 L-6 9Z", "#703da1");
      path("M4 -9 L6 -10 L11 -2 L9 -1Z", "#ffee4e");
    } else {
      circle(c, 0, 0, 9, white, "#592589", 1.6);
      path("M-1 -7 L1 -7 L1 -1 L6 2 L5 4 L-1 1Z", "#772abb", "#54227b");
    }
  } else if (t.type === "gatling") {
    if (tier <= 2) {
      path("M-7 3 L2 -6 L9 -9 L6 -2 L-3 7Z", tier === 1 ? "#e9f8ff" : "#ff8525");
      path("M-9 2 L-4 3 L-3 8 L-8 9Z", "#2871b1");
    } else
      for (const dx of tier === 4 ? [-4, 4] : [0]) {
        rect(c, dx - 3, -8, 6, 16, 2, "#36749a", navy, 1.3);
        rect(c, dx - 3, -5, 6, 3, 1, "#a8ffff", navy, 0.8);
        rect(c, dx - 3, 3, 6, 3, 1, "#a8ffff", navy, 0.8);
      }
  } else if (tier <= 2) {
    star(c, 0, 0, 11, 6, tier === 1 ? 6 : 10, "#ffcd14", "#b54e07");
    circle(c, 0, 0, 4.4, "#fffbd2");
  } else {
    for (const rotation of tier === 3 ? [-0.26, 0.26] : [-0.84, -0.28, 0.28, 0.84]) {
      c.save();
      c.rotate(rotation);
      path("M0 -11 L2 -7 L0 6 L-2 -7Z", "#fffcc3", "#ce6300");
      c.restore();
    }
    circle(c, 0, 5, 4, "#fff45e", "#ce6300", 1);
  }
  c.restore();
}
// Layout in the original upgrade plate's local coordinates, before uniform scaling.
function drawExtraUpgrade(c, t, u, x, y, width) {
  c.save();
  c.translate(x, y);
  upgradeIcon(c, t, 31, 25, u.tier);
  c.fillStyle = white;
  c.font = '700 16px Upgrade, "Trebuchet MS", sans-serif';
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  const title = u.name.split(" ");
  title.forEach((word, index) => c.fillText(word, 96, (title.length === 1 ? 31 : 18) + 21 * index, 77));
  c.font = '12px Upgrade, "Trebuchet MS", sans-serif';
  c.textAlign = "left";
  c.wordSpacing = "1px";
  u.description.split("\n").forEach((line, i) => c.fillText(line, 7, 61 + 14 * i, width - 13));
  c.restore();
}
function drawExtraEffects(c, g, mix) {
  c.save();
  c.beginPath();
  c.rect(0, 0, 480, 480);
  c.clip();
  c.lineCap = "round";
  for (const b of g.bloonholder.children) {
    if (!b.coating || b.done) continue;
    const p = bloonPoint(b, mix),
      color = b.coating.acid ? "#f1fb32" : "#a9e629";
    circle(c, p.x, p.y - 4, 10, color + "85", "#529726", 1);
    for (let j = -1; j <= 1; j++) circle(c, p.x + j * 6, p.y + (j === 0 ? 5 : 2), 3, color);
  }
  for (const s of g.extraShots) {
    const x = s.px + (s.x - s.px) * mix,
      y = s.py + (s.y - s.py) * mix;
    const t = s.source,
      color = t.spec.color;
    c.strokeStyle = color;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - (s.x - s.px) * 0.82, y - (s.y - s.py) * 0.82);
    c.stroke();
    if (t.type === "gatling") circle(c, x, y, 2, "#ffeb88", "#383043", 0.8);
    else if (t.type === "sprayer") circle(c, x, y, 5, color, "#3e7323", 1.3);
    else {
      star(c, x, y, 7, 3, t.type === "wizard" ? 4 : 7, color, white);
      circle(c, x, y, 2, white);
    }
  }
  for (const f of g.extraFX) {
    c.globalAlpha = Math.min(1, (f.ticks + 1 - mix) / 6);
    const a = f.start,
      b = f.end;
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo((a.x + b.x) / 2 + 3, (a.y + b.y) / 2 - 3);
    c.lineTo(b.x, b.y);
    c.strokeStyle = f.color;
    c.lineWidth = 4;
    c.stroke();
    c.strokeStyle = white;
    c.lineWidth = 1;
    c.stroke();
    circle(c, b.x, b.y, 3 + (8 - f.ticks + mix) * 1.7, "#0000", f.color, 2);
  }
  c.restore();
}
