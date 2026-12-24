const items = [
  "dart",
  "tack",
  "boomerang",
  "spikeopult",
  "bomb",
  "ice",
  "beacon",
  "super",
  "spikes",
  "glue",
  "pineapple",
  "storm",
];
const expendables = new Set(["spikes", "glue", "pineapple"]);
const medalTypes = ["easy", "medium", "hard"];
function readSetting(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("btd3." + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function storeSetting(key, value) {
  try {
    localStorage.setItem("btd3." + key, JSON.stringify(value));
  } catch {}
}
const medals = readSetting("medals", {});
const AUTO_DELAY_MS = 2000;
class Session {
  speed = 1;
  autoStart = false;
  autoRemaining = AUTO_DELAY_MS;
  cycleSpeed() {
    this.speed = (this.speed % 3) + 1;
  }
  toggleAuto() {
    this.autoStart = !this.autoStart;
    this.autoRemaining = AUTO_DELAY_MS;
  }
  get countingDown() {
    return this.autoStart && !this.ingame && !this.result && this.curLevel < this.levelsArray.length;
  }
  advanceCountdown(elapsed) {
    if (!this.countingDown) return;
    this.autoRemaining -= elapsed;
    if (this.autoRemaining <= 0) this.start();
  }
  ticks = 0;
  numBloons = 0;
  ingame = false;
  noMore = true;
  curLevel = 0;
  currentTool = "none";
  towerholder = new Group();
  bloonholder = new Group();
  bulletholder = new Group();
  towerlist = [];
  bulletlist = [];
  levelsArray = [];
  levelHints = roundHints;
  towerplace = new Sprite(655);
  monkeystorm = new Sprite(899);
  towerinfo = { towername_txt: {}, towercost_txt: {}, towerinfo_txt: {} };
  stormReady = false;
  haveCurTower = false;
  currentTower = null;
  extraShots = [];
  extraFX = [];
  aim = { x: 240, y: 240 };
  setup(track, diff, useExtras = false) {
    Object.assign(this, balance);
    this.experimental = useExtras;
    this.shopItems = useExtras ? items.concat(extraKeys) : items;
    this.trackNum = track;
    this.SetDiff(diff);
    this.money = this.STARTING_MONEY;
    this.levelsArray = buildWaves(this);
    const path = new Sprite(537);
    path.gotoAndStop(track);
    path.x = -364.3;
    path.y = -320.15;
    this.blocked = path.children.map((c) => c.box());
    this.monkeystorm.x = -39.35;
    this.monkeystorm.y = 76.35;
    this.monkeystorm.stop();
    this.prices = items.map((k) =>
      this.GetPrice(this["COST_" + (k === "storm" ? "MONKEYSTORM" : k.toUpperCase())]),
    );
    if (useExtras) this.prices.push(...extraKeys.map((key) => this.GetPrice(extraTowers[key].price)));
    return this;
  }
  random(n) {
    return Math.floor(Math.random() * n);
  }
  RemoveBloon(b) {
    this.bloonholder.removeChild(b);
  }
  RemoveTower(t) {
    this.towerholder.removeChild(t);
    this.towerlist.splice(this.towerlist.indexOf(t), 1);
    this.refreshBeacons();
  }
  refreshBeacons() {
    this.stormReady = false;
    for (const t of this.towerlist) t.beaconRadius = t.beaconRate = false;
    for (const t of this.towerlist) if (t.type === "beacon") t.doBeaconUpdate();
    for (const t of this.towerlist) t.CalcRadius();
  }
  SelectTower(t) {
    this.DeselectCurrent();
    this.currentTower = t;
    this.haveCurTower = true;
    t.radiusmc.visible = true;
    t.CalcRadius();
    this.upgrades = [1, 3].map((n) => {
      const tier = n + Number(t["upgrade" + n]);
      const key = t.type + tier;
      const card = new Sprite(880);
      const [name, price, description] = t.spec?.paths[tier - 1] || [];
      if (t.spec) {
        // Retain the original plate, price, lock and purchased state. Only the
        // icon and static text above these shared layers are tower-specific.
        card.gotoAndStop("dart1");
        card.children = card.children.filter((child) => child.depth < 16);
      } else card.gotoAndStop(key);
      const cost = t.spec ? this.GetPrice(price) : this.GetPrice(upgrades[key].price),
        maxed = !!t["upgrade" + (n + 1)];
      card.hasbought.visible = maxed;
      card.cost_txt.visible = !maxed;
      card.cost_txt.text = cost;
      return { key, card, cost, maxed, tier, name, description };
    });
  }
  buyUpgrade(i) {
    const u = this.upgrades[i];
    if (!u.maxed && this.money >= u.cost) {
      if (this.currentTower.spec) this.currentTower.buy(u);
      else if (u.key === "beacon4") this.callMonkeyStorm();
      else {
        this.money -= u.cost;
        const tower = this.currentTower;
        tower.spentonme += u.cost;
        tower["upgrade" + u.tier] = true;
        upgrades[u.key].apply?.(tower, this);
        this.SelectTower(tower);
      }
      this.refreshBeacons();
    }
  }
  DeselectCurrent() {
    if (this.currentTower) this.currentTower.radiusmc.visible = false;
    this.haveCurTower = false;
    this.currentTower = null;
    this.currentTool = "none";
  }
  choose(i) {
    const type = this.shopItems[i];
    if (!type) return;
    if (type === "storm") {
      this.callMonkeyStorm();
      return;
    }
    if (this.money < this.prices[i]) {
      this.Output("Not enough money");
      return;
    }
    this.DeselectCurrent();
    this.currentTool = type;
    this.towerplace.gotoAndStop(extraTowers[type] ? "dart" : type);
    const r = extraTowers[type]?.range || this["RANGE_" + this.currentTool.toUpperCase()] || 20;
    this.towerplace.radiusmc.width = this.towerplace.radiusmc.height = 2 * r;
  }
  canPlace(x, y) {
    const ghost = this.towerplace;
    ghost.x = x;
    ghost.y = y;
    revision++;
    const b = ghost.hitbit.box();
    if (x < 10 || y < 10 || x > 460 || y > 470 || this.towerlist.some((t) => overlap(b, t.hitbit.box())))
      return false;
    return this.blocked.some((a) => overlap(a, b)) === expendables.has(this.currentTool);
  }
  place(x, y) {
    if (this.currentTool === "none") {
      const found = this.towerlist.findLast((t) => Math.hypot(x - t.x, y - t.y) < 22);
      found ? this.SelectTower(found) : this.DeselectCurrent();
      return;
    }
    if (!this.canPlace(x, y)) return;
    const type = this.currentTool,
      cost = this.prices[this.shopItems.indexOf(type)];
    if (cost > this.money) {
      this.Output("Not enough money");
      return;
    }
    if (expendables.has(type)) {
      this.money -= cost;
      this.mouseX = x;
      this.mouseY = y;
      this.ShootBullet(null, null);
      if (this.money < cost) this.DeselectCurrent();
    } else {
      this.CreateNewTower(type, x, y);
      this.refreshBeacons();
    }
  }
  callMonkeyStorm() {
    const cost = this.GetPrice(this.COST_MONKEYSTORM);
    if (!this.ingame || !this.stormReady || this.money < cost) return;
    this.stormReady = false;
    this.money -= cost;
    this.monkeystorm.gotoAndPlay(2);
  }
  Output(text) {
    this.message = text;
    this.messageUntil = performance.now() + 3500;
  }
  start() {
    if (this.ingame || this.result) return;
    if (!this.levelsArray[this.curLevel]) return;
    this.autoRemaining = AUTO_DELAY_MS;
    this.message = "";
    this.StartLevel();
  }
  endRound() {
    this.ingame = false;
    this.ClearBullets();
    if (this.curLevel === 50 || this.curLevel === this.levelsArray.length) {
      this.GameOver(true);
      return;
    }
    const bonus = 99 + this.curLevel;
    this.money += bonus;
    this.Output("Round " + this.curLevel + " cleared!  +$" + bonus + "   " + this.GetNextLevelHint());
  }
  GameOver(win) {
    this.ingame = false;
    this.ClearBullets();
    this.DeselectCurrent();
    if (win) {
      const progress = this.experimental ? extraMedals : medals;
      progress[this.trackNum] = Math.max(progress[this.trackNum] || 0, medalTypes.indexOf(this.diff) + 1);
      storeSetting(this.experimental ? "experimentalMedals" : "medals", progress);
    }
    this.result = win ? "win" : "loss";
  }
  tick() {
    if (!this.ingame) return;
    this.ticks++;
    revision++;
    const bloons = this.bloonholder.children.slice();
    for (const b of bloons) b.snapshot();
    for (const t of this.towerlist) {
      t.snapshot();
      t.advance();
    }
    for (const b of this.bulletlist.slice()) {
      b.snapshot();
      b.advance();
    }
    for (const b of bloons) {
      if (!this.ingame) return;
      b.advance();
      if (!b.parent || b.done) continue;
      if (b.coating) updateCoating(b);
      if (b.parent && !b.done) b.Update();
      if (b.coating && --b.coating.remaining <= 0) b.coating = null;
    }
    if (!this.ingame) return;
    const storm = this.monkeystorm;
    if (storm.playing) {
      storm.snapshot();
      storm.advance();
      if (storm.currentFrame >= 40) {
        storm.gotoAndStop(1);
        this.refreshBeacons();
      } else if (storm.inner) {
        for (const b of this.bloonholder.children.slice())
          if (!b.done && b.rank !== 10 && storm.inner.hitTestObject(b.inner)) b.Pop("storm", null, false);
      }
    }
    if (!this.noMore) {
      if (++this.counter > this.bloonInterval) {
        this.counter = 0;
        const wave = this.levelsArray[this.curLevel - 1];
        this.NewBloon(wave[this.bloonIndex++], 0, 0, 0, false, false);
        this.noMore = this.bloonIndex >= wave.length;
      }
    } else if (!this.bloonholder.numChildren && ++this.endRoundCount > 21) {
      this.endRound();
      return;
    }
    if (this.experimental) updateExtras(this);
    this.UpdateTowers();
    this.UpdateBullets();
  }
}
