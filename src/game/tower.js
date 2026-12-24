class Tower extends Sprite {
  attackRadius = 0;
  transformed = false;
  target = null;
  BEACON_RATE_FACTOR = 0.85;
  upgrade1 = false;
  upgrade2 = false;
  upgrade3 = false;
  upgrade4 = false;
  leadbreak = false;
  isspread = false;
  spentonme = 0;
  shootPower = 0;
  towerName = null;
  timeSinceLastShot = 0;
  type = null;
  beaconRate = false;
  attackRate = 0;
  laser = false;
  arsq = 0;
  AImode = null;
  BEACON_RANGE_FACTOR = 1.2;
  icebreak = false;
  popcount = 0;
  bulletScale = 0;
  game = null;
  beaconRadius = false;
  pierceMax = 0;
  freezeLen = 0;
  constructor(id) {
    super(id);
    this.popcount = 0;
    this.beaconRadius = this.beaconRate = false;
    this.leadbreak = false;
    this.transformed = false;
    this.freezeLen = 0;
    this.pierceMax = 1;
    this.icebreak = false;
    this.bulletScale = 1;
    this.upgrade1 = false;
    this.upgrade2 = false;
    this.upgrade3 = false;
    this.upgrade4 = false;
    this.isspread = false;
    this.towerName = "none";
    this.laser = false;
    this.type = "none";
    this.attackRate = 9999999999;
    this.timeSinceLastShot = 0;
    this.AImode = "first";
  }
  GetDistSq(x1, y1, x2, y2) {
    var dx = x1 - x2;
    var dy = y1 - y2;
    return dx * dx + dy * dy;
  }
  Init() {
    switch (this.type) {
      case "dart":
        this.attackRate = 33;
        this.attackRadius = this.game.RANGE_DART;
        this.spentonme = this.game.COST_DART;
        this.shootPower = 23;
        this.towerName = "Dart Monkey";
        break;
      case "boomerang":
        this.attackRate = 50;
        this.pierceMax = 2;
        this.attackRadius = this.game.RANGE_BOOMERANG;
        this.spentonme = this.game.COST_BOOMERANG;
        this.shootPower = 0;
        this.towerName = "Boomerang";
        break;
      case "tack":
        this.attackRate = 54;
        this.attackRadius = this.game.RANGE_TACK;
        this.isspread = true;
        this.spentonme = this.game.COST_TACK;
        this.shootPower = 15;
        this.towerName = "Tack Shooter";
        this.pierceMax = 8;
        break;
      case "bomb":
        this.attackRate = 54;
        this.shootPower = 13;
        this.attackRadius = this.game.RANGE_BOMB;
        this.towerName = "Cannon";
        this.spentonme = this.game.COST_BOMB;
        this.pierceMax = 18;
        this.icebreak = true;
        this.leadbreak = true;
        break;
      case "spikeopult":
        this.attackRate = 63;
        this.shootPower = 10;
        this.attackRadius = this.game.RANGE_SPIKEOPULT;
        this.towerName = "Spike-o-pult";
        this.spentonme = this.game.COST_SPIKEOPULT;
        this.pierceMax = 6;
        this.bulletScale = 1;
        break;
      case "ice":
        this.attackRate = 93;
        this.attackRadius = this.game.RANGE_ICE;
        this.towerName = "Ice Ball";
        this.spentonme = this.game.COST_ICE;
        this.bulletScale = 0.8;
        this.freezeLen = 50;
        this.pierceMax = 50;
        break;
      case "super":
        this.attackRate = 2;
        this.shootPower = 20;
        this.attackRadius = this.game.RANGE_SUPER;
        this.towerName = "Super Monkey";
        this.spentonme = this.game.COST_SUPER;
        this.pierceMax = 1;
        break;
      case "beacon":
        this.attackRate = 60;
        this.shootPower = 20;
        this.attackRadius = this.game.RANGE_BEACON;
        this.towerName = "Monkey Beacon";
        this.spentonme = this.game.COST_BEACON;
        this.pierceMax = 0;
        this.CalcRadius();
        this.doBeaconUpdate();
    }
    this.radiusmc.width = this.radiusmc.height = this.attackRadius * 2;
    this.CalcRadius();
    this.target = null;
    this.radiusmc.visible = false;
    this.game.SelectTower(this);
  }
  doBeaconUpdate() {
    var tower = null;
    var distanceSquared = undefined;
    var index = 0;
    while (index < this.game.towerlist.length) {
      if (this.upgrade3 && this.game.monkeystorm.currentFrame == 1) {
        this.game.stormReady = true;
      }
      tower = this.game.towerlist[index];
      if (tower.type != "beacon") {
        distanceSquared = this.GetDistSq(tower.x, tower.y, this.x, this.y);
        if (distanceSquared < this.arsq) {
          tower.beaconRadius = true;
          if (this.upgrade2) {
            tower.beaconRate = true;
          }
        }
        tower.CalcRadius();
      }
      index++;
    }
  }
  CalcRadius() {
    this.arsq = this.attackRadius * this.attackRadius;
    if (this.beaconRadius) {
      this.radiusmc.width = this.radiusmc.height = this.attackRadius * 2 * this.BEACON_RANGE_FACTOR;
    } else {
      this.radiusmc.width = this.radiusmc.height = this.attackRadius * 2;
    }
  }
  Update() {
    var elapsed = Math.trunc(this.timeSinceLastShot + 1);
    this.timeSinceLastShot = elapsed;
    var cooldown = this.attackRate;
    if (this.beaconRate) {
      cooldown *= this.BEACON_RATE_FACTOR;
      cooldown = Math.ceil(cooldown);
      if (cooldown < 1) {
        cooldown = 1;
      }
    }
    if (this.timeSinceLastShot > cooldown) {
      this.Shoot();
    }
  }
  cycleTarget() {
    // Keep the Gatling Gunner's existing one-click switch to pointer control.
    const modes =
      this.type === "gatling" ? ["first", "aim", "strongest", "last"] : ["first", "last", "strongest"];
    this.AImode = modes[(modes.indexOf(this.AImode) + 1) % modes.length];
  }
  targetScore(b) {
    const progress = b.currentFrame / b.totalFrames;
    if (this.AImode === "last") return -progress;
    // Rank takes precedence. Break ties by how far the bloon has travelled.
    return this.AImode === "strongest" ? 2 * b.rank + progress : progress;
  }
  GetTarget() {
    let best = null,
      highest = -Infinity;
    const radius = this.attackRadius * (this.beaconRadius ? this.BEACON_RANGE_FACTOR : 1);
    for (const b of this.game.bloonholder.children) {
      if (b.popped || b.done || (b.frozen && !this.icebreak)) continue;
      if (
        this.AImode === "strongest" &&
        ((b.rank === 7 && !this.leadbreak) || (b.rank === 5 && this.type === "bomb"))
      )
        continue;
      const d2 = this.GetDistSq(b.x + b.inner.x - 10, b.y + b.inner.y - 15, this.x, this.y);
      if (d2 >= radius * radius) continue;
      const score = this.targetScore(b);
      if (score > highest) {
        highest = score;
        best = b;
      }
    }
    return best;
  }
  deleteBeacon() {
    var tower = null;
    var distanceSquared = undefined;
    var index = 0;
    while (index < this.game.towerlist.length) {
      tower = this.game.towerlist[index];
      if (tower.type != "beacon") {
        distanceSquared = this.GetDistSq(tower.x, tower.y, this.x, this.y);
        if (distanceSquared < this.arsq) {
          tower.beaconRadius = false;
          if (this.upgrade2) {
            tower.beaconRate = false;
          }
        }
        tower.CalcRadius();
      }
      index++;
    }
  }
  Shoot() {
    if (this.type == "beacon") {
      this.doBeaconUpdate();
      return;
    }
    this.target = this.GetTarget();
    if (this.target) {
      this.timeSinceLastShot = 0;
      if (this.type == "tack" || this.type == "spikey" || this.type == "ice") {
        this.target = null;
      }
      this.game.ShootBullet(this, this.target);
    }
  }
}
