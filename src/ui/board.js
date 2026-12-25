function overlay() {
  const g = game,
    win = g.result === "win",
    loss = g.result === "loss";
  boxes.length = actions.length = 0;
  const left = touchPlay ? -80 : 0;
  rect(ctx, 0, 0, touchPlay ? 480 : 640, 480, 0, "#04275399");

  rect(ctx, 154 + left, 126, 332, 235, 18, "#075a9e", navy, 3);
  rect(ctx, 154 + left, 120, 332, 235, 18, gradient(ctx, 120, 240, "#fff", "#b4e8ff"), white, 3);
  label(
    ctx,
    win ? "VICTORY!" : loss ? "GAME OVER" : quitting ? "END GAME?" : "PAUSED",
    320 + left,
    161,
    38,
    win ? "#ffcc1b" : white,
    "center",
    299,
    6,
  );
  label(
    ctx,
    quitting
      ? "This game will be lost."
      : "Track " + track + "   ·   " + g.diff.toUpperCase() + "   ·   Round " + g.curLevel,
    320 + left,
    203,
    18,
    ink,
  );
  const more = win && g.curLevel < g.levelsArray.length;
  if (!g.result) {
    button(195 + left, 232, 250, 40, quitting ? "Keep Playing" : "Resume", pause, "green", 21);
    if (!quitting)
      button(
        195 + left,
        286,
        250,
        40,
        showFps ? "Hide FPS" : "Show FPS",
        () => {
          showFps = !showFps;
        },
        "blue",
        20,
      );
  } else if (more)
    button(
      195 + left,
      232,
      250,
      40,
      "Continue in Freeplay",
      () => {
        g.result = null;
        g.noMore = true;
      },
      "green",
      19,
    );
  else
    button(195 + left, 232, 250, 40, "Play Again", () => startGame(medalTypes.indexOf(g.diff)), "green", 20);
  if (g.result || quitting)
    button(
      195 + left,
      286,
      250,
      40,
      quitting ? "Quit to Track Select" : "Track Select",
      goMenu,
      quitting ? "red" : "blue",
      20,
    );
}
function playScreen(alpha, now) {
  const g = game;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, touchPlay ? 480 : 640, 480);
  ctx.clip();
  ctx.drawImage(board, 0, 0, 480, 480);
  g.bulletholder.draw(ctx, alpha);
  g.bloonholder.draw(ctx, alpha);
  if (g.experimental) drawExtraEffects(ctx, g, alpha);
  g.towerholder.draw(ctx, alpha);
  if (g.currentTool === "none" && g.towerlist.some((t) => t.aiming)) {
    ctx.save();
    ctx.translate(g.aim.x, g.aim.y);
    for (const [color, width] of [
      ["#14274e", 3.5],
      ["#fff964", 1.5],
    ]) {
      circle(ctx, 0, 0, 9, "transparent", color, width);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(new Path2D("M-14 0H-5 M5 0H14 M0 -14V-5 M0 5V14"));
    }
    ctx.restore();
  }
  if (g.monkeystorm.playing) g.monkeystorm.draw(ctx, alpha);
  rect(ctx, 6, 6, 130, 21, 7, "#05244baf");
  label(
    ctx,
    (g.curLevel ? "Round " + g.curLevel : "Track " + g.trackNum) + "   ·   " + g.diff.toUpperCase(),
    71,
    17,
    12,
  );
  if (g.message && now < g.messageUntil) {
    const msg = g.message.split("   ")[0];
    rect(ctx, 87, 438, 306, 32, 9, "#063260e6", white, 1.4);
    label(ctx, msg, 240, 455, 14, white, "center", 287);
  }
  if (g.currentTool !== "none" && mouse.x > 0 && mouse.x < 480 && mouse.y > 0 && mouse.y < 480) {
    const ok = g.canPlace(mouse.x, mouse.y);
    const r = g.towerplace.radiusmc.scaleX * 50.5;
    circle(ctx, mouse.x, mouse.y, r, ok ? "#ffffff56" : "#f51d1d5c", ok ? "#ffffffb8" : "#bd1717", 1.5);
    g.towerplace.radiusmc.visible = false;
    if (extraTowers[g.currentTool]) drawExtraMonkey(ctx, g.currentTool, mouse.x, mouse.y, 0, 1);
    else g.towerplace.draw(ctx);
    if (!ok) label(ctx, "×", mouse.x, mouse.y, 35, "#ff3838", "center", 40, 3);
  }
  if (touchPlay) updateDock();
  else shop();
  if (paused || g.result) overlay();
  ctx.restore();
}
