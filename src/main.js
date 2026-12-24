let lastTime = 0,
  accumulator = 0,
  frames = 0,
  lastFps = 0;
// Physics follows the authored time base. Rendering runs on every animation callback.
const STEP = 1000 / 40;
function render(now) {
  const dt = lastTime ? Math.min(250, now - lastTime) : 0;
  lastTime = now;
  if (screen === "play" && !paused && !document.hidden) {
    if (game.ingame) {
      accumulator += dt * game.speed;
      while (game.ingame && accumulator + 1e-7 >= STEP) {
        game.tick();
        accumulator = Math.max(0, accumulator - STEP);
      }
      if (!game.ingame) accumulator = 0;
    } else {
      // The player always gets the same time to cancel, even at top speed.
      game.advanceCountdown(dt);
    }
  }
  frames++;
  if (now - lastFps >= 750) {
    fps = Math.round((frames * 1000) / (now - lastFps));
    frames = 0;
    lastFps = now;
  }
  boxes.length = actions.length = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, originX * scale, originY * scale);
  if (screen === "play") playScreen(accumulator / STEP, now);
  else menu(now);
  if (showFps) {
    rect(ctx, 5 - originX, 454 + originY, 59, 20, 6, "#062b4ec9");
    label(ctx, fps + " FPS", 34 - originX, 465 + originY, 12);
  }
  hover = findHit();
  canvas.style.cursor = hover >= 0 ? "pointer" : "default";
  requestAnimationFrame(render);
}
function soundToggle() {
  muted = !muted;
  storeSetting("mute", muted);
  if (!muted) enableAudio();
  else audioContext?.suspend();
}
function fullScreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen?.().catch(() => {});
}
function selectTrack(n) {
  track = n;
  screen = "difficulty";
  playSound(154);
}
function startGame(i) {
  game = new BloonsTD().setup(track, medalTypes[i], experimental);
  resize();
  screen = "play";
  paused = false;
  quitting = false;
  sidebar = null;
  accumulator = 0;
  lastTime = 0;
}
function goMenu() {
  screen = "menu";
  game = null;
  paused = false;
  quitting = false;
  board = null;
  resize();
  sidebar = null;
}
function pause() {
  if (game && !game.result) {
    paused = !paused;
    quitting = false;
    lastTime = 0;
  }
}
function findHit() {
  return boxes.findLastIndex((b) => mouse.x >= b[0] && mouse.y >= b[1] && mouse.x < b[2] && mouse.y < b[3]);
}
function point(e) {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) * W) / rect.width - originX;
  mouse.y = ((e.clientY - rect.top) * H) / rect.height - originY;
  if (
    game?.experimental &&
    !paused &&
    (!touchPlay || game.currentTool === "none") &&
    mouse.x >= 0 &&
    mouse.x < 480 &&
    mouse.y >= 0 &&
    mouse.y < 480
  ) {
    game.aim = { x: mouse.x, y: mouse.y };
  }
}
function escapeAction() {
  if (screen === "difficulty") goMenu();
  else if (game) {
    if (game.result) goMenu();
    else if (paused) pause();
    else if (game.currentTower || game.currentTool !== "none") game.DeselectCurrent();
    else pause();
  }
}
async function boot() {
  await loadAssets();
  muted = readSetting("mute", false);
  setupGraphics();
  document.getElementById("loading").remove();
  window.addEventListener("resize", resize);
  setupDock();
  canvas.addEventListener("pointermove", (e) => {
    if (!e.isPrimary) return;
    if (!touchPlay) point(e);
    else if (e.buttons && !paused && !game.result) moveTouch(e);
  });
  canvas.addEventListener("pointerup", endTouch);
  canvas.addEventListener("pointercancel", () => {
    touchStart = null;
  });
  canvas.addEventListener("pointerleave", () => {
    if (!touchPlay) mouse = { x: -500, y: -500 };
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (!e.isPrimary) return;
    point(e);
    enableAudio();
    if (e.button === 2) {
      game?.DeselectCurrent();
      return;
    }
    if (e.button !== 0) return;
    const hitIndex = findHit();
    if (hitIndex >= 0) actions[hitIndex]();
    else if (touchPlay && !paused && !game.result) {
      canvas.setPointerCapture(e.pointerId);
      beginTouch(e);
    } else if (
      game &&
      !paused &&
      !game.result &&
      mouse.x >= 0 &&
      mouse.y >= 0 &&
      mouse.x < 480 &&
      mouse.y < 480
    )
      game.place(mouse.x, mouse.y);
    boxes.length = actions.length = 0;
  });
  window.addEventListener("keydown", (e) => {
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    enableAudio();
    const key = e.key.toLowerCase();
    if (!game && key === "e") toggleExperimental();
    if (key === "i") showFps = !showFps;
    if (key === "m") soundToggle();
    if (key === "f") fullScreen();
    if (key === "escape") escapeAction();
    if (screen === "menu" && /^[1-8]$/.test(key)) selectTrack(+key);
    else if (screen === "difficulty" && /^[1-3]$/.test(key)) startGame(+key - 1);
    else if (game && !game.result) {
      if (key === "p" || (key === " " && (paused || game.ingame))) pause();
      else if (key === " " && !paused) game.start();
      else if (key === "s" && !paused) game.cycleSpeed();
      else if (key === "a" && !paused) game.toggleAuto();
      else if (!paused && game.experimental && ["q", "w", "e", "r"].includes(key))
        game.choose(items.length + "qwer".indexOf(key));
      else if (!paused && /^[1-9]$/.test(key)) game.choose(+key - 1);
    }
  });
  document.addEventListener("visibilitychange", () => {
    lastTime = 0;
    if (document.hidden && (game?.ingame || game?.countingDown)) paused = true;
  });
  requestAnimationFrame(render);
}
boot().catch((err) => {
  const loading = document.getElementById("loading");
  if (loading) loading.textContent = "Could not load the game. " + err.message;
  console.error(err);
});
