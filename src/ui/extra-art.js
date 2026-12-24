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
function drawMonkeyArt(c, type, portrait, rank, twin) {
  const outline = "#39202b",
    fur = "#98512d",
    ear = "#f7a849",
    face = "#ffd187";
  const tone = extraTowers[type].color;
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
  if (!portrait) {
    // Back, curled tail and the item held in front of the monkey.
    c.lineWidth = 4.7;
    c.strokeStyle = outline;
    const tail = new Path2D("M0 8 Q6 21 15 15 Q19 11 14 10");
    c.stroke(tail);
    c.lineWidth = 2.6;
    c.strokeStyle = fur;
    c.stroke(tail);
    circle(c, 0, 5, 11, fur, outline, 1.4);
    rect(c, -9, 3, 18, 10, 3, tone, outline, 1.5);
    if (type === "sprayer") {
      rect(c, -14, -10, 9, 24, 4, "#71cb32", outline, 1.6);
      rect(c, -12, -8, 2, 13, 1, "#eaff91");
      rect(c, -4, -22, 8, 18, 2, "#367776", outline, 1.5);
      rect(c, -5, -24, 10, 6, 2, tone, outline, 1.4);
      circle(c, 0, -24, 2.7, "#76d732");
    } else if (type === "gatling") {
      for (const x of twin ? [-6, 6] : [0]) {
        rect(c, x - 5, -25, 10, 19, 2, "#36465b", "#1c1d30", 1.5);
        for (const i of [-3, 0, 3]) rect(c, x + i - 0.7, -24, 1.5, 14, 0.4, "#91b1c8");
        rect(c, x - 6, -21, 12, 4, 1, "#1e344f", outline, 1);
        rect(c, x - 6, -14, 12, 4, 1, "#48b2c1", outline, 1);
      }
    } else if (type === "wizard") {
      rect(c, 10, -21, 3, 25, 1, "#c28530", outline, 1.2);
      star(c, 11.5, -20, 6, 3, 5, "#f4c6ff", "#612c98");
      circle(c, 11.5, -20, 1.7, white);
    } else {
      star(c, 0, 0, 20, 13, 12, "#ff9f13", "#ae4213");
      for (const x of [-12, 12]) circle(c, x, -11, 5, "#fff497", "#d86b0c", 1.4);
    }
    for (const x of [-12, 12]) circle(c, x, -4, 4, ear, outline, 1.3);
  }
  if (portrait && type === "solar") star(c, 0, 0, 21, 15, 12, "#ffad11", "#ae4213");
  for (const s of [-1, 1]) {
    circle(c, 12 * s, 0, 5, fur, outline, 1.4);
    circle(c, 12 * s, 0, 2.8, ear);
  }
  circle(c, 0, 0, 12, fur, outline, 1.6);
  c.save();
  if (!portrait) c.scale(1, -1);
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
  if (rank > 0) {
    for (let i = 0; i < rank; i++)
      circle(c, (i - (rank - 1) / 2) * 4.4, 10.8, 1.85, "#ffdf44", "#79431b", 0.8);
  }
  c.restore();
}
function drawExtraMonkey(c, type, x, y, angle, size, tower = null, recoil = 0, portrait = false) {
  const rank = tower
    ? Number(tower.upgrade1) + Number(tower.upgrade2) + Number(tower.upgrade3) + Number(tower.upgrade4)
    : 0;
  const twin = type === "gatling" && !!tower?.upgrade4;
  const key = type + "/" + portrait + "/" + rank + "/" + twin;
  if (!extraImages.has(key))
    extraImages.set(
      key,
      surface(56, 56, 4, (p) => {
        p.translate(28, 28);
        drawMonkeyArt(p, type, portrait, rank, twin);
      }),
    );
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  c.translate(0, recoil * 2.5);
  c.drawImage(extraImages.get(key), -28, -28, 56, 56);
  if (!portrait && type === "gatling" && recoil > 0.5)
    for (const x of twin ? [-6, 6] : [0]) star(c, x, -26, 6 * recoil, 2, 6, "#fff16b", "#ff8615");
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
