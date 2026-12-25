function wrap(text, x, y, width, size, height, color = ink, maxLines = 8) {
  ctx.font = size + "px Lilita";
  let line = "",
    lineNo = 0;
  for (const word of text.split(/\s+/)) {
    if (ctx.measureText(line + " " + word).width > width && line) {
      label(ctx, line, x, y + lineNo * height, size, color, "left", width);
      line = "";
      lineNo++;
      if (lineNo >= maxLines) return;
    }
    line += (line ? " " : "") + word;
  }
  if (line) label(ctx, line, x, y + lineNo * height, size, color, "left", width);
}
function heart(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#ff454c";
  ctx.strokeStyle = "#8d2139";
  ctx.lineWidth = 1.5;
  const path = new Path2D("M0 9 C-20 -4 -6 -14 0 -6 C7 -14 20 -4 0 9");
  ctx.fill(path);
  ctx.stroke(path);
  circle(ctx, -4, -4, 1.7, "#ffb6b1");
  ctx.restore();
}
function cash(x, y) {
  circle(ctx, x, y, 9, "#ffbd06", "#c37004", 1.5);
  circle(ctx, x, y, 7, "#ffde22", "#fff890", 1);
  label(ctx, "$", x, y + 0.5, 13, "#a85804");
}
// Cache the static sidebar, including its interaction regions, between changes.
let sidebar = null;
function shop() {
  const g = game,
    t = g.currentTower;
  const key = [
    scale,
    muted,
    g.lives,
    g.money,
    g.ingame,
    g.speed,
    g.autoStart,
    Math.ceil(g.autoRemaining / 1000),
    g.curLevel,
    g.bloonIndex,
    g.stormReady,
    g.currentTool,
    t?.popcount,
    t?.AImode,
    t?.spentonme,
    paused,
    g.result,
  ].join("/");
  if (
    sidebar?.game !== g ||
    sidebar.key !== key ||
    sidebar.tower !== t ||
    sidebar.hover !== findShopHit(sidebar.regions)
  ) {
    const start = boxes.length;
    const stage = ctx;
    const img = surface(160, 480, scale, (c) => {
      c.translate(-480, 0);
      ctx = c;
      try {
        paintShop();
      } finally {
        ctx = stage;
      }
    });
    const regions = boxes.slice(start);
    sidebar = {
      game: g,
      key,
      img,
      regions,
      tower: t,
      events: actions.slice(start),
      hover: findShopHit(regions),
    };
  } else {
    boxes.push(...sidebar.regions);
    actions.push(...sidebar.events);
  }
  ctx.drawImage(sidebar.img, 480, 0, 160, 480);
}
function findShopHit(regions) {
  return regions.findIndex(([l, t, r, b]) => mouse.x >= l && mouse.x < r && mouse.y >= t && mouse.y < b);
}
function paintShop() {
  const g = game;
  rect(ctx, 480, 0, 160, 480, 0, gradient(ctx, 0, 480, "#167dcb", "#08569e"));
  rect(ctx, 480, 0, 2, 480, 0, navy);
  utility(501, 19, muted ? "mute" : "sound", soundToggle, 12);
  utility(540, 19, "pause", pause, 12);
  utility(
    579,
    19,
    "home",
    () => {
      paused = true;
      quitting = true;
    },
    12,
  );
  utility(618, 19, "full", fullScreen, 12);
  rect(ctx, 488, 35, 144, 28, 9, "#f4fdff", navy, 1.5);
  cash(501, 49);
  label(ctx, g.money, 514, 50, 17, ink, "left", 51);
  heart(577, 49);
  label(ctx, g.lives, 591, 50, 17, ink, "left", 36);
  rect(ctx, 488, 68, 144, 109, 9, "#dcf4ff", navy, 1.5);
  let inspecting = -1;
  if (g.experimental) rect(ctx, 490, 148, 140, 27, 6, "#ffd761", navy, 1);
  const step = g.experimental ? 26.5 : 35;
  const radius = g.experimental ? 12 : 16;
  for (let i = 0; i < g.shopItems.length; i++) {
    const x = 508 + (i % 4) * 35,
      y = (g.experimental ? 82 : 87) + Math.floor(i / 4) * step;
    const hot = hit(x - 17, y - step / 2, 34, step, () => g.choose(i));
    if (hot) inspecting = i;
    const active = g.shopItems[i] === g.currentTool;
    if (i >= items.length) {
      extraBadge(ctx, g.shopItems[i], x, y, hot ? 13 : 12);
      if (g.prices[i] > g.money) circle(ctx, x, y, 12, "#2a43644a");
      if (hot || active) circle(ctx, x, y, 13, "#0000", "#ff6811", 2);
      continue;
    }
    const icon = icons[i];
    if (i === 11) icon.gotoAndStop(g.stormReady ? 2 : 1);
    circle(
      ctx,
      x,
      y,
      radius,
      active || hot ? "#ffe551" : "#fafcff",
      active || hot ? "#ff930f" : "#4285a7",
      active || hot ? 2 : 1,
    );
    ctx.save();
    ctx.translate(x, y);
    const s = ((hot ? 0.51 : 0.47) * radius) / 16;
    ctx.scale(s, s);
    icon.draw(ctx);
    ctx.restore();
    if (g.prices[i] > g.money) circle(ctx, x, y, radius - 1, "#2a43644a");
  }
  const tool = g.currentTool,
    t = g.currentTower;
  rect(ctx, 488, 182, 144, 219, 9, "#f2fbff", navy, 1.5);
  if (inspecting !== -1 || tool !== "none") {
    const i = inspecting >= 0 ? inspecting : g.shopItems.indexOf(tool);
    g.ShowTowerInfo(g.shopItems[i]);
    const info = g.towerinfo;
    label(ctx, info.towername_txt.text, 560, 200, 16, navy, "center", 134);
    cash(538, 223);
    label(ctx, info.towercost_txt.text, 552, 224, 16, g.prices[i] > g.money ? "#c3322a" : ink, "left", 70);
    wrap(info.towerinfo_txt.text, 496, 244, 128, 11.3, 12.7, ink, 10);
    if (tool !== "none") button(497, 372, 126, 22, "Cancel", () => g.DeselectCurrent(), "red", 14);
  } else if (t) {
    const gunner = t.type === "gatling";
    label(ctx, t.towerName, gunner ? 528 : 560, 191, gunner ? 11 : 14, navy, "center", gunner ? 76 : 132);
    if (gunner)
      button(569, 185, 60, 20, cursorLabel(t), () => t.toggleCursor(), t.aiming ? "green" : "blue", 11);
    label(ctx, "Pops  " + t.popcount, gunner ? 528 : 560, 203, 10, "#307598");
    for (let i = 0; i < 2; i++) {
      const u = g.upgrades[i];
      const { w, h } = cardSize(u);
      const x = 560 - w / 2,
        y = 210 + i * 84;
      if (hit(x, y, w, h, () => g.buyUpgrade(i)))
        rect(ctx, x - 1, y - 1, w + 2, h + 2, 5, "#ffcf47", "#df8506", 0.8);
      drawUpgradeCard(ctx, g, t, u, x, y);
    }
    const canTarget = hasTargetControl(t);
    if (canTarget) button(494, 378, 63, 18, targetLabel(t), () => t.cycleTarget(), "blue", 11);
    button(
      canTarget ? 562 : 494,
      378,
      canTarget ? 64 : 132,
      18,
      "Sell $" + Math.floor(t.spentonme * g.SELL_RATE),
      () => g.SellCurrentTower(),
      "red",
      11.5,
    );
  } else {
    const first = g.curLevel === 0;
    ctx.save();
    ctx.translate(560, 245);
    ctx.scale(0.8, 0.8);
    if (first && g.experimental) {
      for (let i = 0; i < 4; i++) extraBadge(ctx, extraKeys[i], (i - 1.5) * 35, 0, 19);
    } else if (first) icons[0].draw(ctx);
    else {
      const w = 60;
      ctx.drawImage(balloons[(g.curLevel - 1) % 4], -w / 2, -w * 0.67, w, w * 1.33);
    }
    ctx.restore();
    label(
      ctx,
      first
        ? g.experimental
          ? "Experimental towers"
          : "Build your defense"
        : g.ingame
          ? "Round " + g.curLevel
          : "Round cleared!",
      560,
      292,
      15,
      ink,
      "center",
      133,
    );
    let text = first
      ? g.experimental
        ? "Gold row: Glue Gunner, Wizard, Gatling Gunner and Sun Monkey. Press Q, W, E or R to select."
        : "Choose a tower above, then place it beside the track. Start the round when you’re ready."
      : g.ingame
        ? "Select a tower to upgrade it or change its target."
        : g.GetNextLevelHint() || "Buy or upgrade towers before the next wave.";
    wrap(text, 499, 312, 123, 11.7, 13, ink, 7);
  }
  button(489, 408, 56, 25, "", () => g.cycleSpeed(), g.speed > 1 ? "gold" : "blue");
  ctx.save();
  ctx.fillStyle = white;
  ctx.strokeStyle = navy;
  ctx.lineWidth = 1;
  ctx.lineJoin = "round";
  const arrows = new Path2D("M496 414 L505 420.5 L496 427 Z M504 414 L513 420.5 L504 427 Z");
  ctx.fill(arrows);
  ctx.stroke(arrows);
  ctx.restore();
  label(ctx, g.speed + "×", 529, 421, 16, white, "center", 25, 2);
  button(
    551,
    408,
    80,
    25,
    g.autoStart ? "Auto ON" : "Auto OFF",
    () => g.toggleAuto(),
    g.autoStart ? "green" : "blue",
    14,
  );
  if (!g.ingame) {
    const next = g.curLevel + 1;
    const text = g.countingDown
      ? "Round " + next + " in " + Math.ceil(g.autoRemaining / 1000) + "s"
      : "Start Round  " + next;
    button(489, 441, 142, 32, text, () => g.start(), "green", 16);
  } else {
    rect(ctx, 489, 442, 142, 30, 7, "#064883", navy);
    const p = g.bloonIndex / g.levelsArray[g.curLevel - 1].length;
    if (p > 0) rect(ctx, 490, 443, 140 * p, 28, 6, "#1198d2");
    label(ctx, "Round " + g.curLevel, 560, 458, 16, white, "center", 133, 2);
  }
}

// Use the same backplate transform for the sidebar and the touch dock.
function cardSize(u) {
  const plate = u.card.children[0];
  const [bx, by, bw, bh] = bounds(plate.data);
  const fit = Math.min(132 / bw, 81 / bh);
  return { left: plate.x + bx, top: plate.y + by, bw, fit, w: bw * fit, h: bh * fit };
}
function drawUpgradeCard(c, g, t, u, x = 0, y = 0) {
  const { left, top, bw, fit } = cardSize(u);
  u.card.cantafford.visible = !u.maxed && u.cost > g.money;
  c.save();
  c.translate(x, y);
  c.scale(fit, fit);
  c.translate(-left, -top);
  u.card.draw(c);
  if (t.spec) drawExtraUpgrade(c, t, u, left, top, bw);
  c.restore();
}
function hasTargetControl(t) {
  return t.spec || ["dart", "boomerang", "spikeopult", "bomb", "super"].includes(t.type);
}
function targetLabel(t) {
  if (t.AImode === "strongest") return "Strongest";
  if (t.aiming) return "Auto aim";
  return t.AImode === "first" ? "Target First" : "Target Last";
}

function cursorLabel(t) {
  return t.aiming ? "Cursor ON" : "Cursor OFF";
}
