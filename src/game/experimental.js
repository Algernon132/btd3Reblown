// Optional shop entries, in the same order as the Q W E R shortcuts.
// Each pair of upgrades is a separate two-step path.
const extraTowers = {
  sprayer: {
    name: "Glue Gunner",
    price: 425,
    range: 115,
    cooldown: 25,
    color: "#b2ed32",
    info: "Slows a bloon by half for 4 seconds. Add acid to pop layers. Cannot glue blimps.",
    paths: [
      ["Sticky Mix", 200, "Slows bloons by 70%\nfor 6 seconds."],
      ["Acid Glue", 475, "Pops one layer\nevery 0.6 seconds."],
      ["Quick Pump", 225, "Sprays almost\ntwice as fast."],
      ["Splatter", 575, "Coats up to 6 bloons\nper shot."],
    ],
  },
  wizard: {
    name: "Wizard",
    price: 750,
    range: 120,
    cooldown: 26,
    color: "#c78cff",
    info: "Casts seeking magic that jumps to a second bloon. Pops lead and frozen bloons.",
    paths: [
      ["Arc Spark", 425, "Magic jumps to 4\nbloons per cast."],
      ["Lightning", 1100, "Hits up to 8 bloons\nwith longer jumps."],
      ["Far Sight", 225, "Adds 35 to\ncasting range."],
      ["Quick Cast", 775, "Casts twice\nas often."],
    ],
  },
  gatling: {
    name: "Gatling Gunner",
    price: 1250,
    range: 155,
    cooldown: 7,
    color: "#5ce4ff",
    info: "Fires a stream of darts across the map. Switch to Cursor to aim with your pointer.",
    paths: [
      ["Sharp Darts", 450, "Each dart can\nhit 3 bloons."],
      ["Hot Rounds", 950, "Pops lead and\nfrozen bloons."],
      ["Fast Motor", 625, "Fires 60% more\ndarts per second."],
      ["Twin Barrel", 1450, "Fires two parallel\ndarts at once."],
    ],
  },
  solar: {
    name: "Sun Monkey",
    price: 4000,
    range: 155,
    cooldown: 12,
    color: "#ffbc21",
    info: "Launches twin rays of sunlight that seek separate targets. Hits all bloon types.",
    paths: [
      ["Sunburst", 1600, "Each ray hits 2\nextra bloons."],
      ["Solar Flare", 3200, "Hits 5 nearby bloons.\n5 hits on armor."],
      ["Long Rays", 750, "Adds 45 to\nattack range."],
      ["High Noon", 2850, "Fires four rays\nat once."],
    ],
  },
};
const extraKeys = Object.keys(extraTowers);
const extraMedals = readSetting("experimentalMedals", {});
let experimental = readSetting("experimental", false) === true;
function toggleExperimental() {
  experimental = !experimental;
  storeSetting("experimental", experimental);
}

function bloonPoint(b, mix = 1) {
  const inner = b.inner;
  const prev = inner.prev;
  return {
    x: b.x + inner.x - 11 + (prev ? (prev[4] - inner.x) * (1 - mix) : 0),
    y: b.y + inner.y - 18 + (prev ? (prev[5] - inner.y) * (1 - mix) : 0),
  };
}
function activeBloon(b) {
  return b?.parent && b.initdone && !b.done && !b.popped;
}
function distance2(a, b) {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
}
function canHit(t, b) {
  if (!activeBloon(b)) return false;
  if (t.type === "sprayer") return b.rank !== 10 && !b.coating;
  return t.type !== "gatling" || t.upgrade2 || (b.rank !== 7 && !b.frozen);
}

class ExperimentalTower extends Tower {
  constructor(type) {
    // Reuse the original monkey footprint and radius for collision and placement.
    super(symbols.DartMonkey);
    this.type = type;
    this.spec = extraTowers[type];
    this.towerName = this.spec.name;
    this.attackRate = this.spec.cooldown;
    this.attackRadius = this.spec.range;
    this.lastFired = -100;
  }
  Init() {
    this.spentonme = this.game.GetPrice(this.spec.price);
    this.CalcRadius();
    this.game.SelectTower(this);
  }
  buy(u) {
    this.game.money -= u.cost;
    this.spentonme += u.cost;
    this["upgrade" + u.tier] = true;
    if (this.type === "sprayer" && this.upgrade3) this.attackRate = 13;
    if (this.type === "wizard") {
      if (this.upgrade3) this.attackRadius = this.spec.range + 35;
      if (this.upgrade4) this.attackRate = 12;
    }
    if (this.type === "gatling" && this.upgrade3) this.attackRate = 4;
    if (this.type === "solar" && this.upgrade3) this.attackRadius = this.spec.range + 45;
    this.game.SelectTower(this);
  }
  targets(count) {
    const list = [];
    const radius = this.attackRadius * (this.beaconRadius ? this.BEACON_RANGE_FACTOR : 1);
    for (const b of this.game.bloonholder.children) {
      if (!canHit(this, b) || distance2(this, bloonPoint(b)) > radius * radius) continue;
      const score = this.targetScore(b);
      let i = 0;
      while (i < list.length && list[i].score >= score) i++;
      if (i < count) {
        list.splice(i, 0, { score, b });
        if (list.length > count) list.pop();
      }
    }
    return list.map((entry) => entry.b);
  }
  toggleCursor() {
    if (this.type !== "gatling") return;
    if (this.aiming) this.AImode = this.autoPriority;
    else {
      this.autoPriority = this.AImode;
      this.AImode = "aim";
    }
  }
  get aiming() {
    return this.type === "gatling" && this.AImode === "aim";
  }
  Shoot() {
    const count = this.type === "solar" ? (this.upgrade4 ? 4 : 2) : 1;
    const targets = this.aiming ? [] : this.targets(count);
    if (!targets.length && !this.aiming) return;
    const p = this.aiming ? this.game.aim : bloonPoint(targets[0]);
    const angle = Math.atan2(p.y - this.y, p.x - this.x);
    this.rotation = (angle * 180) / Math.PI + 90;
    if (!this.game.bloonholder.numChildren) return;
    this.timeSinceLastShot = 0;
    this.lastFired = this.game.ticks;
    const n = this.type === "gatling" && this.upgrade4 ? 2 : count;
    for (let i = 0; i < n; i++) {
      const target = targets.length ? targets[i % targets.length] : null;
      const offset = (i - (n - 1) / 2) * (this.type === "gatling" ? 12 : 6);
      const x = this.x + Math.cos(angle) * 16 - Math.sin(angle) * offset;
      const y = this.y + Math.sin(angle) * 16 + Math.cos(angle) * offset;
      this.game.extraShots.push({
        source: this,
        target,
        x,
        y,
        px: x,
        py: y,
        age: 0,
        vx: Math.cos(angle) * 23,
        vy: Math.sin(angle) * 23,
        hits: new Set(),
        pierce: this.upgrade1 ? 3 : 1,
      });
    }
  }
  draw(c, mix) {
    if (this.radiusmc.visible && !this.aiming) {
      circle(
        c,
        this.x,
        this.y,
        this.attackRadius * (this.beaconRadius ? this.BEACON_RANGE_FACTOR : 1),
        "#ffffff52",
        "#0d264d83",
        1.3,
      );
    }
    const current = (this.rotation * Math.PI) / 180;
    const prev = this.prev ? Math.atan2(this.prev[1], this.prev[0]) : current;
    const delta = current - prev;
    const angle = prev + Math.atan2(Math.sin(delta), Math.cos(delta)) * mix;
    const recoil = Math.max(0, 1 - (this.game.ticks - this.lastFired + mix) / 4);
    // Track input even between shots and before the round starts.
    const aim = this.game.aim;
    const facing = this.aiming ? Math.atan2(aim.y - this.y, aim.x - this.x) + Math.PI / 2 : angle;
    drawExtraMonkey(c, this.type, this.x, this.y, facing, 1, this, recoil);
  }
}

// Follow-up arcs start at the previous impact. Splash attacks stay centered on the first.
function burst(g, start, end, color) {
  g.extraFX.push({ start, end, color, ticks: 7 });
}
function impact(g, shot) {
  const t = shot.source,
    kind = t.type;
  let b = shot.target;
  const origin = bloonPoint(b);
  const limit =
    kind === "sprayer"
      ? t.upgrade4
        ? 6
        : 1
      : kind === "wizard"
        ? t.upgrade2
          ? 8
          : t.upgrade1
            ? 4
            : 2
        : t.upgrade2
          ? 6
          : t.upgrade1
            ? 3
            : 1;
  const radius = kind === "wizard" ? (t.upgrade2 ? 100 : 66) : kind === "solar" && t.upgrade2 ? 60 : 40;
  let from = origin;
  for (let i = 0; i < limit && b; i++) {
    const point = bloonPoint(b);
    shot.hits.add(b);
    burst(g, from, point, t.spec.color);
    if (kind === "sprayer") {
      b.coating = {
        source: t,
        remaining: t.upgrade1 ? 240 : 160,
        slow: t.upgrade1 ? 0.3 : 0.5,
        acid: t.upgrade2,
        age: 0,
      };
      if (!i) playSound(5);
    } else {
      const damage = kind === "solar" && t.upgrade2 && b.rank >= 9 ? 5 : 1;
      for (let j = 0; j < damage && activeBloon(b); j++) b.Pop(kind, t);
    }
    if (i + 1 === limit) break;
    if (kind === "wizard") from = point;
    b = null;
    let best = radius * radius;
    for (const next of g.bloonholder.children) {
      if (shot.hits.has(next) || !canHit(t, next)) continue;
      const dist = distance2(from, bloonPoint(next));
      if (dist < best) {
        best = dist;
        b = next;
      }
    }
  }
}
function advanceShot(g, s) {
  const t = s.source;
  s.px = s.x;
  s.py = s.y;
  if (++s.age > 60) return false;
  if (t.type === "gatling") {
    s.x += s.vx;
    s.y += s.vy;
    // Check the entire dart segment, including fast shots crossing between ticks.
    for (const b of g.bloonholder.children) {
      if (!activeBloon(b) || s.hits.has(b)) continue;
      const p = bloonPoint(b);
      const k = Math.max(
        0,
        Math.min(1, ((p.x - s.px) * s.vx + (p.y - s.py) * s.vy) / (s.vx * s.vx + s.vy * s.vy)),
      );
      if ((p.x - s.px - k * s.vx) ** 2 + (p.y - s.py - k * s.vy) ** 2 > (b.rank === 10 ? 31 : 13) ** 2)
        continue;
      if (!canHit(t, b)) {
        playSound(6);
        return false;
      }
      s.hits.add(b);
      b.Pop("gatling", t);
      if (--s.pierce === 0) return false;
    }
    return s.x > -60 && s.x < 540 && s.y > -60 && s.y < 540;
  }
  if (!canHit(t, s.target)) {
    const [replacement] = t.targets(1);
    if (!replacement) return false;
    s.target = replacement;
  }
  const p = bloonPoint(s.target);
  const distance = Math.hypot(p.x - s.x, p.y - s.y);
  const step = t.type === "sprayer" ? 13 : t.type === "wizard" ? 17 : 21;
  if (distance <= step + 6) {
    impact(g, s);
    return false;
  }
  s.x += ((p.x - s.x) * step) / distance;
  s.y += ((p.y - s.y) * step) / distance;
  return true;
}
function updateExtras(g) {
  g.extraFX = g.extraFX.filter((f) => --f.ticks > 0);
  g.extraShots = g.extraShots.filter((s) => advanceShot(g, s));
}
function updateCoating(b) {
  const glue = b.coating;
  if (!glue) return;
  if (glue.acid && ++glue.age % 24 === 0) b.Pop("acid", glue.source);
}
