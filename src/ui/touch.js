// The board always uses game coordinates. The dock uses CSS pixels and native buttons.
const element = (id) => document.getElementById(id);
const dock = element("dock"),
  panel = element("panel");
let touchPlay = false,
  touchStart = null,
  panelKey = "",
  panelOwner = null;
function layoutTouchControls() {
  const body = document.body,
    css = getComputedStyle(body);
  const width = body.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
  const height = body.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
  const tall = height > width;
  touchPlay = !!game && (matchMedia("(pointer: coarse)").matches || width < 640 || height < 440 || tall);
  body.classList.toggle("touch", touchPlay);
  body.classList.toggle("tall", tall);
  dock.hidden = !touchPlay;
  touchStart = null;
  panelKey = "";
  if (!touchPlay) {
    panelOwner = null;
    panel.replaceChildren();
    return;
  }
  const side = tall
    ? Math.min(width, height - Math.min(height * 0.49, 310))
    : Math.min(height, width - Math.min(285, width * 0.48));
  const dockWidth = tall ? Math.min(width, 600) : Math.min(width - side, 500);
  const dockHeight = tall ? Math.min(height - side, Math.max(340, width * 0.95)) : Math.min(height, 480);
  for (const [name, value] of Object.entries({ side, "dock-width": dockWidth, "dock-height": dockHeight }))
    body.style.setProperty("--" + name, Math.floor(value) + "px");
  if (game.currentTool === "none") clearPreview();
}
function clearPreview() {
  mouse = { x: -500, y: -500 };
}
function beginTouch(e) {
  touchStart = { id: e.pointerId, x: mouse.x, y: mouse.y, dragged: false };
}
function moveTouch(e) {
  if (!touchStart || touchStart.id !== e.pointerId) return;
  point(e);
  if (Math.hypot(mouse.x - touchStart.x, mouse.y - touchStart.y) > 7) touchStart.dragged = true;
  mouse.x = Math.max(1, Math.min(479, mouse.x));
  mouse.y = Math.max(1, Math.min(479, mouse.y));
}
function endTouch(e) {
  if (!touchStart || e.pointerId !== touchStart.id) return;
  if (touchPlay && !paused && !game.result) {
    moveTouch(e);
    if (game.currentTool === "none" && !touchStart.dragged) game.place(mouse.x, mouse.y);
  }
  touchStart = null;
}
function textNode(tag, content, style = "") {
  const node = document.createElement(tag);
  node.textContent = content;
  node.className = style;
  return node;
}
function action(title, run, style = "") {
  const b = textNode("button", title, style);
  b.onclick = () => {
    if (game && !paused && !game.result) run();
  };
  return b;
}
// A browser can suppress the next synthesized click after a touch drag.
// Activate on release over the same button. Keep native keyboard clicks.
function bindTouchButtons() {
  let pressed = null;
  dock.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    pressed = event.target.closest("button");
  });
  dock.addEventListener("pointercancel", () => {
    pressed = null;
  });
  dock.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    const button = pressed;
    pressed = null;
    if (button && button.contains(document.elementFromPoint(event.clientX, event.clientY))) button.click();
  });
  dock.addEventListener(
    "click",
    (event) => {
      if (event.detail && (event.pointerType === "touch" || event.sourceCapabilities?.firesTouchEvents)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true,
  );
}
function setupDock() {
  bindTouchButtons();
  const paths = {
    pause: "M8 5V19 M16 5V19",
    audio: "M4 9H8L14 4V20L8 15H4Z M18 8Q22 12 18 16",
    quit: "M2 11L12 3L22 11 M5 10V21H10V15H14V21H19V10",
    expand: "M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15",
  };
  for (const [key, path] of Object.entries(paths))
    element(key).innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>';
  element("expand").hidden = !document.fullscreenEnabled;
  element("audio").onclick = soundToggle;
  element("pause").onclick = pause;
  element("quit").onclick = () => {
    paused = true;
    quitting = true;
  };
  element("expand").onclick = fullScreen;
  element("speed").onclick = () => game.cycleSpeed();
  element("auto").onclick = () => game.toggleAuto();
  element("start").onclick = () => game.start();
}
function paintTouchShop(g) {
  panel.className = "shop";
  g.shopItems.forEach((type, i) => {
    g.ShowTowerInfo(type);
    const name = g.towerinfo.towername_txt.text;
    const b = action(
      "",
      () => {
        clearPreview();
        if (type === "storm" && (!g.ingame || !g.stormReady))
          g.Output("Use Monkey Storm with an upgraded Beacon during a round");
        else if (g.money < g.prices[i]) g.Output(name + " costs $" + g.prices[i]);
        else g.choose(i);
      },
      extraTowers[type] ? "extra" : "",
    );
    b.setAttribute("aria-label", name + " $" + g.prices[i]);
    b.dataset.item = type;
    const icon = surface(36, 36, 2, (c) => {
      if (extraTowers[type]) extraBadge(c, type, 18, 18, 17);
      else {
        if (type === "storm") icons[i].gotoAndStop(g.stormReady ? 2 : 1);
        c.translate(18, 18);
        c.scale(0.51, 0.51);
        icons[i].draw(c);
      }
    });
    b.append(icon, textNode("span", "$" + g.prices[i]));
    panel.append(b);
  });
}
function cancelTool() {
  game.DeselectCurrent();
  clearPreview();
}
function paintPlacement(g) {
  g.ShowTowerInfo(g.currentTool);
  const info = g.towerinfo;
  panel.append(
    textNode("h2", info.towername_txt.text + " · $" + info.towercost_txt.text),
    textNode("p", info.towerinfo_txt.text, "description"),
    textNode("p", "", "hint"),
  );
  const row = textNode("div", "", "controls");
  const confirm = action(
    "Place",
    () => {
      if (g.currentTool !== "none" && g.canPlace(mouse.x, mouse.y)) {
        g.place(mouse.x, mouse.y);
        clearPreview();
      }
    },
    "buy",
  );
  row.append(action("Cancel", cancelTool, "sell"), confirm);
  panel.append(row);
}
function paintTower(g, t) {
  const title = textNode("div", "", "tower-header");
  title.append(textNode("h2", ""));
  if (t.type === "gatling") {
    const aim = action(cursorLabel(t), () => t.toggleCursor());
    aim.setAttribute("aria-pressed", t.aiming);
    title.append(aim);
  }
  panel.append(title);
  const cards = textNode("div", "", "cards");
  g.upgrades.forEach((u, i) => {
    const card = action("", () => g.buyUpgrade(i));
    const { w, h } = cardSize(u);
    card.append(surface(w, h, 3, (c) => drawUpgradeCard(c, g, t, u)));
    card.disabled = u.maxed || u.cost > g.money;
    card.setAttribute(
      "aria-label",
      (u.name || "Upgrade path " + (i + 1)) + (u.maxed ? " purchased" : " $" + u.cost),
    );
    cards.append(card);
  });
  const controls = textNode("div", "", "controls");
  if (hasTargetControl(t)) controls.append(action(targetLabel(t), () => t.cycleTarget()));
  controls.append(
    action("Sell $" + Math.floor(t.spentonme * g.SELL_RATE), () => g.SellCurrentTower(), "sell"),
    action("Shop", cancelTool, "close"),
  );
  panel.append(cards, controls);
}
function setLabel(node, value) {
  if (node.textContent !== value) node.textContent = value;
}
let dockState = "";
function updateDock() {
  const g = game,
    t = g.currentTower;
  const state = [
    paused,
    g.result,
    g.ingame,
    g.money,
    g.lives,
    g.speed,
    g.autoStart,
    muted,
    g.curLevel,
    Math.ceil(g.autoRemaining / 1000),
  ].join("/");
  if (state !== dockState) {
    dockState = state;
    dock.inert = paused || !!g.result;
    setLabel(element("cash"), "$" + g.money);
    setLabel(element("lives"), String(g.lives));
    setLabel(element("speed"), g.speed + "×");
    setLabel(element("auto"), g.autoStart ? "Auto ON" : "Auto OFF");
    element("auto").setAttribute("aria-pressed", g.autoStart);
    element("audio").style.opacity = muted ? ".55" : "1";
    element("audio").setAttribute("aria-label", muted ? "Unmute" : "Mute");
    element("start").disabled = g.ingame;
    setLabel(
      element("start"),
      g.ingame
        ? "Round " + g.curLevel
        : g.countingDown
          ? "Start in " + Math.ceil(g.autoRemaining / 1000) + "s"
          : "Start Round " + (g.curLevel + 1),
    );
  }
  // Preserve button nodes through combat and while a finger is down.
  const key = [
    g.currentTool,
    g.stormReady,
    t?.AImode,
    t?.spentonme,
    ...(t ? g.upgrades.map((u) => u.cost <= g.money) : []),
  ].join("/");
  if (key !== panelKey || panelOwner !== (t || g)) {
    panelKey = key;
    panelOwner = t || g;
    panel.className = "";
    panel.replaceChildren();
    if (t) paintTower(g, t);
    else if (g.currentTool !== "none") paintPlacement(g);
    else paintTouchShop(g);
  }
  if (t) setLabel(panel.querySelector("h2"), t.towerName + " · " + t.popcount + " pops");
  else if (g.currentTool !== "none") {
    const ready = mouse.x > 0 && mouse.x < 480 && mouse.y > 0 && mouse.y < 480;
    const valid = ready && g.canPlace(mouse.x, mouse.y);
    panel.querySelector(".buy").disabled = !valid;
    setLabel(
      panel.querySelector(".hint"),
      !ready
        ? "Tap or drag on the map to preview."
        : valid
          ? "Drag to adjust, then tap Place."
          : expendables.has(g.currentTool)
            ? "Choose a spot on the road."
            : "Choose a clear spot beside the road.",
    );
  } else {
    for (let i = 0; i < g.prices.length; i++)
      panel.children[i].classList.toggle("expensive", g.prices[i] > g.money);
  }
}
