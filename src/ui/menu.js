function cloud(c, x, y, s, col) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.beginPath();
  c.moveTo(-90, 0);
  c.bezierCurveTo(-89, -8, -78, -14, -65, -13);
  c.bezierCurveTo(-65, -34, -44, -41, -28, -34);
  c.bezierCurveTo(-14, -80, 42, -70, 45, -31);
  c.bezierCurveTo(65, -39, 77, -20, 75, -11);
  c.quadraticCurveTo(99, -10, 102, 0);
  c.quadraticCurveTo(5, 7, -90, 0);
  c.fillStyle = col;
  c.fill();
  c.restore();
}
function backdrop(c) {
  const left = -originX,
    right = W - originX,
    top = -originY,
    bottom = H - originY;
  c.translate(originX, originY);
  c.fillStyle = gradient(c, top, H, "#0a83df", "#31c4fa", "#9becff", "#fffada");
  c.fillRect(left, top, W, H);
  c.save();
  c.translate(320, 165);
  const rays = c.createRadialGradient(0, 0, 10, 0, 0, Math.max(W, H) * 0.7);
  rays.addColorStop(0, "#ffffff4a");
  rays.addColorStop(1, "#ffffff00");
  for (let i = 0; i < 26; i++) {
    c.rotate(Math.PI / 13);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(1300, 60);
    c.lineTo(1300, -65);
    c.closePath();
    c.fillStyle = rays;
    c.fill();
  }
  c.restore();
  cloud(c, 76, 110, 0.55, "#ffffff45");
  cloud(c, 553, 174, 0.68, "#ffffff55");
  cloud(c, left + 38, 225, 1.05, "#ffffff88");
  cloud(c, right - 63, 103, 1.04, "#ffffff77");
  for (let i = 0; i < 2; i++) {
    c.fillStyle = i ? "#f4fdff" : "#dcf8ff";
    c.fillRect(left, bottom - 108 + i * 52, W, 130);
    for (let x = left; x < right + 90; x += 65) {
      circle(c, x, bottom - 85 + i * 51, 56 + 23 * Math.cos(x * 0.028 + i), c.fillStyle);
    }
  }
  for (let j = 0; j < 3; j++) {
    const base = bottom - 70 + j * 29;
    c.beginPath();
    c.moveTo(left, bottom);
    c.lineTo(left, base);
    for (let x = left; x <= right + 5; x += 4)
      c.lineTo(x, base + 22 * Math.cos(x * 0.015 + j * 2) + 9 * Math.sin(x * 0.028 - 3 * j));
    c.lineTo(right + 5, bottom);
    c.closePath();
    c.fillStyle = gradient(
      c,
      base - 25,
      100,
      ...[
        ["#97df5d", "#4cbe59"],
        ["#74cd37", "#30a541"],
        ["#b8ef48", "#6dc72a"],
      ][j],
    );
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = "#ffffff38";
    c.stroke();
  }
}
function title(c) {
  c.translate(207, 91);
  c.rotate(-0.055);
  const chars = "BLOONS";
  const widths = [-154, -109, -65, -17, 31, 77];
  function letters(pass) {
    for (let i = 0; i < chars.length; i++) {
      c.save();
      const x = widths[i];
      c.translate(x, -19 + Math.pow((x + 35) / 120, 2) * 12);
      c.rotate((x + 35) / 650);
      const paint = gradient(c, -34, 30, "#fff998", "#ffdd14", "#ffaf02");
      label(
        c,
        chars[i],
        0,
        0,
        83,
        pass === 4
          ? paint
          : pass === 0
            ? "#092e61"
            : pass === 1
              ? "#fff"
              : pass === 2
                ? "#072d5b"
                : "#e54a00",
        "center",
        54,
        [21, 16, 11, 6, 0][pass],
        pass === 1 ? "white" : pass === 3 ? "#e54a00" : "#092e61",
      );
      c.restore();
    }
  }
  for (let i = 0; i <= 4; i++) {
    c.save();
    c.translate(0, [5, 0, 2, 1, 0][i]);
    letters(i);
    c.restore();
  }
  c.save();
  c.translate(-36, 30);
  for (const [dy, line, col] of [
    [4, 13, navy],
    [0, 10, "white"],
    [1, 7, navy],
    [0, 0, "white"],
  ])
    label(c, "TOWER DEFENSE", 0, dy, 37, col, "center", 263, line, col);
  c.restore();
  c.save();
  c.translate(150, 4);
  c.rotate(0.14);
  for (const [y, l, col] of [
    [6, 22, navy],
    [0, 17, white],
    [1, 12, navy],
    [0, 6, "#be2705"],
    [0, 0, gradient(c, -45, 75, "#ffb537", "#ff6320", "#ff3414")],
  ])
    label(c, "3", 0, y, 139, col, "center", 94, l, col);
  c.restore();
}
function mapImage(i, s) {
  return surface(480, 480, s, (c) => {
    const map = new Sprite(630);
    map.gotoAndStop(i);
    map.y = 2;
    c.fillStyle = "#65b646";
    c.fillRect(0, 0, 480, 480);
    map.draw(c);
  });
}
function setupGraphics() {
  // Keep small, frequently repeated vector shapes in the browser's bitmap cache.
  for (const [id, d] of Object.entries(art)) {
    if (!d.image || d.path || (id >= 480 && id < 630)) continue;
    const [, , w, h] = d.box;
    if (w > 0 && h > 0 && w * h < 18000 && w < 280 && h < 280) {
      d.image = surface(w, h, 3, (c) => c.drawImage(d.image, 0, 0, w, h));
    }
  }
  // The SWF composites the track textures using PlaceObject3 blend modes.
  // Multiplying by the whitened ice texture is equivalent to reducing its opacity.
  art[546].blend = "hard-light";
  art[552].blend = art[575].blend = "multiply";
  art[579].frames[0][1][4] = 46 / 256;
  art[1038].frames[0][3][4] = 0;
  tiles = Array.from({ length: 8 }, (_, i) => mapImage(i + 1, 1));
  balloons = [1032, 1042, 1050, 1038, 1029, 1046].map((id) =>
    surface(190, 253, 1.6, (c) => new Sprite(id).draw(c)),
  );
  icons = iconIDs.map((id, i) => {
    const sprite = new Sprite(id);
    if ([0, 3, 6].includes(i)) {
      sprite.x = 15;
      sprite.y = 44;
    }
    return sprite;
  });
  logo = surface(414, 170, 3, title);
  resize();
}
function resize() {
  const ratio = Math.min(devicePixelRatio || 1, 3);
  layoutTouchControls();
  const bounds = canvas.getBoundingClientRect();
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  const portraitMenu = !game && bounds.width < bounds.height;
  const width = touchPlay ? 480 : portraitMenu ? 488 : 640;
  scale = Math.min(canvas.width / width, canvas.height / 480);
  W = canvas.width / scale;
  H = canvas.height / scale;
  originX = (W - (touchPlay ? 480 : 640)) / 2;
  originY = (H - 480) / 2;
  background = surface(W, H, scale, backdrop);
  sidebar = null;
  if (game) board = mapImage(track, scale);
}
function floaters(now) {
  const waves = [
    [0, 0, 181, 90, -0.23],
    [3, 67, 273, 48, 0.21],
    [2, -12, 379, 66, -0.16],
    [1, 644, 206, 85, 0.22],
    [4, 575, 292, 50, -0.18],
    [0, 659, 395, 85, 0.21],
    [3, 548, 73, 35, 0.26],
    [1, 102, 46, 28, -0.25],
  ];
  for (const [i, x, y, w, tilt] of waves) {
    const px = x + (x < 320 ? -1 : 1) * originX * (w > 60 ? 0.61 : 0.25);
    ctx.save();
    ctx.translate(px + 5 * Math.sin(now * 0.0012 + x), y + 7 * Math.sin(now * 0.0018 + y));
    ctx.rotate(tilt + 0.05 * Math.sin(now * 0.001 + x));
    ctx.scale(w / 177, w / 177);
    ctx.beginPath();
    ctx.moveTo(0, 117);
    ctx.bezierCurveTo(16, 162, -34, 165, -9, 224);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#144f7980";
    ctx.stroke();
    ctx.drawImage(balloons[i], -95, -126, 190, 253);
    ctx.restore();
  }
}
function utility(x, y, type, fn, r = 16) {
  const hot = hit(x - r, y - r, 2 * r, 2 * r, fn);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r / 16, r / 16);
  circle(ctx, 0, 2, 16, "#075097", navy, 1.5);
  circle(
    ctx,
    0,
    0,
    16,
    gradient(ctx, -16, 32, hot ? "#ffda35" : "#4fcaff", hot ? "#ff9410" : "#0c72d6"),
    white,
    1.6,
  );
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = white;
  ctx.fillStyle = white;
  ctx.lineWidth = 2.1;
  const paths = {
    mute: "M3 -4 L10 4 M3 4 L10 -4",
    sound: "M3 -4 Q7 0 3 4 M7 -7 Q14 0 7 7",
    full: "M-8 -3 V-8 H-3 M3 -8 H8 V-3 M8 3 V8 H3 M-3 8 H-8 V3",
    pause: "M-4 -6 V6 M4 -6 V6",
    back: "M8 0 H-8 M-2 -7 L-9 0 L-2 7",
    home: "M-9 -1 L0 -9 L9 -1 M-7 -2 V7 H-2 V2 H2 V7 H7 V-2",
  };
  if (type === "sound" || type === "mute") ctx.fill(new Path2D("M-10 -3 H-6 L0 -8 V8 L-6 3 H-10 Z"));
  if (type === "pause") ctx.lineWidth = 4;
  ctx.stroke(new Path2D(paths[type]));
  ctx.restore();
}
function menu(now) {
  floaters(now);
  const stacked = screen === "menu" && W < 550 && H >= 812;
  const gap = stacked ? Math.min(158, (H - 346) / 4) : 0;
  const shift = stacked ? 112 - gap * 2 : 0;
  ctx.drawImage(logo, 113, shift - 3, 414, 170);
  const edge = originX + 609,
    top = 29 - originY;
  const size = W < 550 ? 23 : 16;
  utility(edge - 2 * size - 10, top, muted ? "mute" : "sound", soundToggle, size);
  if (document.fullscreenEnabled) utility(edge, top, "full", fullScreen, size);
  if (screen === "menu") {
    const progress = experimental ? extraMedals : medals;
    ctx.drawImage(art[1009].image, 203, shift + 164, 234, 23);
    for (let i = 0; i < 8; i++) {
      const x = stacked ? 320 + ((i % 2) - 0.5) * gap * 1.12 : 149 + (i % 4) * 114;
      const y = stacked ? shift + 204 + gap * (0.5 + Math.floor(i / 2)) : 253 + Math.floor(i / 4) * 113;
      const side = stacked ? gap - 16 : 102;
      const hot = hit(x - side / 2, y - side / 2, side, side, () => selectTrack(i + 1));
      ctx.save();
      ctx.translate(x, y + (hot ? -4 : 0));
      ctx.scale(side / 102, side / 102);
      if (hot) ctx.scale(1.04, 1.04);
      rect(ctx, -51, -46, 102, 102, 13, "#075794", navy, 2);
      rect(ctx, -51, -51, 102, 102, 13, hot ? "#ffdc29" : white, navy, 2);
      ctx.save();
      rect(ctx, -46, -46, 92, 92, 9, white);
      ctx.clip();
      ctx.drawImage(tiles[i], -46, -46, 92, 92);
      ctx.restore();
      rect(ctx, -46, -46, 92, 92, 9, "#0000", "#071c5455", 1.5);
      circle(ctx, -40, -40, 13, hot ? "#ffb300" : "#0f79d8", navy, 2);
      circle(ctx, -40, -40, 11, "#0000", white, 1.5);
      label(ctx, i + 1, -40, -39.5, 15, white);
      if (progress[i + 1]) {
        const m = new Sprite(957);
        m.gotoAndStop(progress[i + 1]);
        m.strap.gotoAndStop(i + 1);
        m.x = 20;
        m.y = -9;
        m.scaleX = m.scaleY = 0.3;
        m.draw(ctx);
      }
      ctx.restore();
    }
  } else {
    utility(31 - originX, top, "back", goMenu, size);
    rect(ctx, 108, 174, 424, 242, 19, "#0861aa", navy, 3);
    rect(ctx, 108, 168, 424, 242, 19, gradient(ctx, 168, 242, "#e9faff", "#a8e5ff"), white, 4);
    label(ctx, "CHOOSE DIFFICULTY", 320, 197, 27, white, "center", 340, 5);
    rect(ctx, 127, 229, 145, 145, 13, white, navy, 2);
    ctx.save();
    rect(ctx, 132, 234, 135, 135, 9, white);
    ctx.clip();
    ctx.drawImage(tiles[track - 1], 132, 234, 135, 135);
    ctx.restore();
    label(ctx, "TRACK " + track, 200, 385, 17, navy);
    for (let i = 0; i < 3; i++) {
      const y = 224 + i * 59;
      button(292, y, 216, 47, "", () => startGame(i), ["green", "gold", "red"][i]);
      label(ctx, ["EASY", "MEDIUM", "HARD"][i], 306, y + 24, 20, white, "left", 93, 2.8);
      label(ctx, [100, 75, 50][i] + " lives", 491, y + 24, 15, white, "right", 86, 2.3);
    }
  }
  experimentSwitch(stacked ? shift + 234 + gap * 4 : 451, W < 550 ? 1.33 : 1);
}
