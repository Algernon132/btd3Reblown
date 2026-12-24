// Gameplay rules translated from the supplied BloonsTD, Tower, Bullet and Bloon scripts.
// Each path entry gives the authored sequence and the origin of its coordinates.
const routes = [
  null,
  [null, ["1", -54, 14]],
  [null, ["2", -48, -133]],
  [null, ["3", 47, -174]],
  [null, ["7_1", 337, -164], ["7_2", 82, -178]],
  [null, ["5", -35, -15]],
  [null, ["6_1", 140, -156], ["6_2", -65, 135], ["6_3", -85, -135]],
  [null, ["4", 240, 378]],
  [null, ["8_1", 250, -175], ["8_2", -66, -66], ["8_3", -72, 212]],
];
class BloonsTD extends Session {
  NewBloon(rank, progress, startX, startY, name, side, frozenParent = null) {
    var bloon = null;
    var frame = 0;
    var counter = Math.trunc(this.numBloons + 1);
    this.numBloons = counter;
    if (this.trackNum == 4 || this.trackNum == 6 || this.trackNum == 8) {
      if (!side) {
        if (this.trackNum == 4) {
          side = this.random(2) + 1;
          if (rank == 10) {
            side = 2;
          }
        } else {
          side = this.random(3) + 1;
          if (this.trackNum == 6 && rank == 10) {
            side = 3;
          }
        }
      }
    }
    var layer = rank;
    var label = name;
    if (!name) {
      counter = Math.trunc(this.bloonsSpawned + 1);
      this.bloonsSpawned = counter;
      label = "bloon" + this.bloonsSpawned;
    }
    const route = routes[this.trackNum][side || 1];
    bloon = new Bloon(symbols["Bloon_" + layer + "_" + route[0]]);
    bloon.name = label;
    var offsetX = route[1],
      offsetY = route[2];
    this.bloonholder.addChild(bloon);
    bloon.rank = layer;
    bloon.x = offsetX + this.random(10);
    bloon.y = offsetY + this.random(10);
    bloon.game = this;
    bloon.side = side;
    bloon.stop();
    if (progress) {
      frame = Math.round(progress * bloon.totalFrames);
      bloon.gotoAndStop(frame);
      bloon.frame = bloon.currentFrame;
      bloon.x = startX;
      bloon.y = startY;
    }
    if (frozenParent != null) {
      bloon.freezeMe(false, null, frozenParent);
    }
  }
  UpdateBullets() {
    for (const bullet of this.bulletlist) bullet.Update();
  }
  CreateNewTower(type, x, y) {
    const index = this.shopItems.indexOf(type);
    if (index < 0 || expendables.has(type) || type === "storm") return;
    const cost = this.prices[index];
    if (cost > this.money) {
      this.Output("Not enough money");
      return;
    }
    const tower = extraTowers[type] ? new ExperimentalTower(type) : new Tower(symbols[towerSprites[type]]);
    this.money -= cost;
    this.towerholder.addChild(tower);
    Object.assign(tower, { x, y, type, game: this });
    tower.Init();
    this.towerlist.push(tower);
  }
  StartLevel() {
    if (!this.noMore && this.numBloons == 0) {
      return;
    }
    this.endRoundCount = 0;
    this.curLevel++;
    if (this.curLevel > 50) {
      this.globSpeedMod = (this.curLevel - 50) / 15;
      if (this.diff == "medium") {
        this.globSpeedMod += 0.1;
      }
      if (this.diff == "hard") {
        this.globSpeedMod += 0.25;
      }
    }
    this.ingame = true;
    this.noMore = false;
    this.counter = 0;
    this.numBloons = 0;
    this.bloonIndex = 0;
    this.bloonsSpawned = 0;
    this.bloonInterval = 20 - this.curLevel;
    if (this.bloonInterval < 7) {
      this.bloonInterval = Math.ceil(7 - this.curLevel / 20);
    }
    switch (this.trackNum) {
      case 4:
      case 6:
      case 8:
        this.bloonInterval = Math.ceil(this.bloonInterval * 1.3);
    }
  }
  PoppedOne(keepCount) {
    if (!keepCount) this.numBloons--;
    // Freeplay awards cash less often, starting with round 51.
    if (this.curLevel <= 50 || this.random(this.curLevel < 60 ? 3 : 5) === 0) this.money++;
  }
  ClearBullets() {
    this.extraShots.length = 0;
    this.extraFX.length = 0;
    while (this.bulletholder.numChildren) this.bulletholder.removeChildAt(0);
    this.bulletlist = [];
  }
  RemoveBullet(bullet) {
    const index = this.bulletlist.indexOf(bullet);
    if (index < 0) return;
    this.bulletlist.splice(index, 1);
    this.bulletholder.removeChild(bullet);
  }
  ShowTowerInfo(type) {
    this.towerinfo.visible = true;
    if (extraTowers[type]) {
      const spec = extraTowers[type];
      this.towerinfo.towername_txt.text = spec.name;
      this.towerinfo.towercost_txt.text = this.GetPrice(spec.price);
      this.towerinfo.towerinfo_txt.text = spec.info;
      return;
    }
    switch (type) {
      case "dart":
        this.towerinfo.towername_txt.text = "Dart Monkey";
        this.towerinfo.towercost_txt.text = this.GetPrice(this.COST_DART);
        this.towerinfo.towerinfo_txt.text =
          "Shoots a single dart. Can upgrade to piercing darts, razor darts and long range darts";
        break;
      case "tack":
        this.towerinfo.towername_txt.text = "Tack Shooter";
        this.towerinfo.towercost_txt.text = this.GetPrice(this.COST_TACK);
        this.towerinfo.towerinfo_txt.text =
          "Shoots volley of tacks in 8 directions. Can upgrade to a blade shooter.";
        break;
      case "spikes":
        this.towerinfo.towername_txt.text = "Road Spikes";
        this.towerinfo.towercost_txt.text = this.GetPrice(this.COST_SPIKES);
        this.towerinfo.towerinfo_txt.text =
          "Place these road spikes on the track to pop bloons. Can pop 10 bloons before wearing out. Road spikes only last until the end of the round.";
        break;
      case "glue":
        this.towerinfo.towername_txt.text = "Monkey Glue";
        this.towerinfo.towercost_txt.text = this.GetPrice(this.COST_GLUE);
        this.towerinfo.towerinfo_txt.text =
          "Monkey glue slows down bloons. Each blob can slow down 20 bloons before wearing out. Monkey glue only lasts until the end of the round.";
        break;
      case "boomerang":
        this.towerinfo.towername_txt.text = "Boomerang";
        this.towerinfo.towercost_txt.text = this.GetPrice(this.COST_BOOMERANG);
        this.towerinfo.towerinfo_txt.text =
          "Throws a boomerang that follows a curved path back to the tower. Can pop multiple bloons at once. Upgrades to glaive thrower.";
        break;
      case "bomb":
        this.towerinfo.towername_txt.text = "Cannon";
        this.towerinfo.towercost_txt.text = this.GetPrice(this.COST_BOMB);
        this.towerinfo.towerinfo_txt.text =
          "Launches a bomb that explodes on impact. Can upgrade to bigger bombs and longer range, and Missile Launcher.";
        break;
      case "ice":
        this.towerinfo.towername_txt.text = "Ice Ball";
        this.towerinfo.towercost_txt.text = this.GetPrice(this.COST_ICE);
        this.towerinfo.towerinfo_txt.text =
          "Freezes nearby bloons. Frozen bloons are immune to anything sharp. Can upgrade to increased freeze time, and larger freeze radius.";
        break;
      case "super":
        this.towerinfo.towername_txt.text = "Super Monkey";
        this.towerinfo.towercost_txt.text = this.GetPrice(this.COST_SUPER);
        this.towerinfo.towerinfo_txt.text =
          "Super monkey shoots incredibly fast. Can upgrade to epic range, laser vision, and more!";
        break;
      case "pineapple":
        this.towerinfo.towername_txt.text = "Pineapple";
        this.towerinfo.towercost_txt.text = this.GetPrice(this.COST_PINEAPPLE);
        this.towerinfo.towerinfo_txt.text =
          "Like all healthy food, pineapples explode violently shortly after being placed, so don\'t put any down until you want to blow up some bloons.";
        break;
      case "storm":
        if (this.stormReady) {
          this.towerinfo.towername_txt.text = "Monkey Storm";
          this.towerinfo.towercost_txt.text = this.GetPrice(this.COST_MONKEYSTORM);
          this.towerinfo.towerinfo_txt.text =
            "Call in a storm of Super Monkeys - expensive, but it will wipe the screen clean of all bloons.";
        } else {
          this.towerinfo.towername_txt.text = "TOP SECRET";
          this.towerinfo.towercost_txt.text = "Classified";
          this.towerinfo.towerinfo_txt.text = "Classified top secret - by order of super monkey collective.";
        }
        break;
      case "spikeopult":
        this.towerinfo.towername_txt.text = "Spike-o-pult";
        this.towerinfo.towercost_txt.text = this.GetPrice(this.COST_SPIKEOPULT);
        this.towerinfo.towerinfo_txt.text =
          "Hurls a huge spiked ball that pops everything it touches. Can upgrade range, speed, and multi-shot";
        break;
      case "beacon":
        this.towerinfo.towername_txt.text = "Monkey Beacon";
        this.towerinfo.towercost_txt.text = this.GetPrice(this.COST_BEACON);
        this.towerinfo.towerinfo_txt.text =
          "Increases the attack range of all stuff within the beacon area. Can upgrade to increase attack speed in the area, and grants access to the most powerful ability ever.";
    }
  }
  GetNextLevelHint() {
    if (this.levelHints[this.curLevel]) {
      return this.levelHints[this.curLevel];
    }
    return "";
  }
  UpdateTowers() {
    var index = 0;
    while (index < this.towerlist.length) {
      this.towerlist[index].Update();
      index++;
    }
  }
  SetDiff(difficulty) {
    this.diff = difficulty;
    if (this.diff == "easy") {
      this.lives = this.MAX_LIVES_EASY;
      this.costmult = this.COST_MULT_EASY;
      this.globSpeedMod = 0;
    }
    if (this.diff == "medium") {
      this.lives = this.MAX_LIVES_MEDIUM;
      this.costmult = this.COST_MULT_MED;
      this.globSpeedMod = 0.1;
    }
    if (this.diff == "hard") {
      this.lives = this.MAX_LIVES_HARD;
      this.costmult = this.COST_MULT_HARD;
      this.globSpeedMod = 0.25;
    }
  }
  SellCurrentTower() {
    if (this.haveCurTower == true) {
      this.money += Math.floor(this.SELL_RATE * this.currentTower.spentonme);
      if (this.currentTower.type == "beacon") {
        this.currentTower.deleteBeacon();
      }
      this.RemoveTower(this.currentTower);
      this.DeselectCurrent();
    }
  }
  GetPrice(base) {
    return Math.round((base * this.costmult) / 5) * 5;
  }
  Escaped(bloon) {
    if (!this.ingame) return;
    this.lives = Math.max(0, this.lives - leakDamage[bloon.rank]);
    if (!this.lives) this.GameOver(false);
    else this.numBloons--;
  }
  ShootBullet(shooter, target) {
    var kind = null;
    var bullet = null;
    var distance = NaN;
    var impactX = 0;
    var impactY = 0;
    if (shooter) {
      kind = shooter.type;
      if (shooter.type == "bomb" && Boolean(shooter.alive)) {
        impactX = Number(shooter.x);
        impactY = Number(shooter.y);
        shooter = shooter.shooter;
        kind = "frag";
      }
    } else {
      kind = this.currentTool;
    }
    if (shooter) {
      if (shooter.laser) {
        kind = "laser";
      }
    }
    var speed = 0;
    var dx = 0;
    var dy = 0;
    if (target) {
      dx = target.x + target.inner.x - 10 - shooter.x;
      dy = target.y + target.inner.y - 15 - shooter.y;
      distance = Math.sqrt(dx * dx + dy * dy);
      dx /= distance;
      dy /= distance;
      speed = Number(shooter.shootPower);
    }
    switch (kind) {
      case "dart":
        bullet = new Bullet(symbols.Dart);
        break;
      case "boomerang":
        if (shooter.transformed) {
          bullet = new Bullet(symbols.Glaive);
        } else {
          bullet = new Bullet(symbols.Boomerang);
        }
        break;
      case "tack":
        if (shooter.transformed) {
          bullet = new Bullet(symbols.Blades);
        } else {
          bullet = new Bullet(symbols.Tack);
        }
        break;
      case "spikeopult":
        if (shooter.transformed) {
          bullet = new Bullet(symbols.SpikeyBalls);
        } else {
          bullet = new Bullet(symbols.SpikeyBall);
        }
        break;
      case "bomb":
        if (shooter.transformed) {
          bullet = new Bullet(symbols.Missile);
        } else {
          bullet = new Bullet(symbols.Bomb);
        }
        break;
      case "frag":
        bullet = new Bullet(symbols.Frags);
        break;
      case "ice":
        bullet = new Bullet(symbols.IceBomb);
        break;
      case "super":
        bullet = new Bullet(symbols.SuperDart);
        break;
      case "laser":
        if (shooter.upgrade4) {
          bullet = new Bullet(symbols.Plasma);
        } else {
          bullet = new Bullet(symbols.Laser);
        }
        break;
      case "spikes":
        bullet = new Bullet(symbols.RoadSpikes);
        break;
      case "glue":
        bullet = new Bullet(symbols.Glue);
        break;
      case "pineapple":
        bullet = new Bullet(symbols.Pineapple);
        break;
      default:
        bullet = new Bullet(symbols.Dart);
    }
    if (bullet) {
      this.bulletholder.addChild(bullet);
      if (shooter) {
        if (kind == "frag") {
          bullet.x = impactX;
          bullet.y = impactY;
          bullet.pierceMax = 1;
          bullet.isspread = true;
          bullet.icebreak = false;
          bullet.leadbreak = false;
        } else {
          bullet.x = shooter.x + dx * 10;
          bullet.y = shooter.y + dy * 10;
          bullet.pierceMax = shooter.pierceMax;
          bullet.isspread = shooter.isspread;
          bullet.icebreak = shooter.icebreak;
          bullet.leadbreak = shooter.leadbreak;
        }
        bullet.shooter = shooter;
        bullet.scaleX = bullet.scaleY = shooter.bulletScale;
      } else {
        bullet.x = this.mouseX;
        bullet.y = this.mouseY;
      }
      bullet.vx = dx * speed;
      bullet.vy = dy * speed;
      bullet.game = this;
      bullet.type = kind;
      bullet.rotation = dx || dy ? (Math.atan2(dy, dx) * 180) / Math.PI + 90 : 0;
      if (target) {
        shooter.rotation = bullet.rotation;
        if (kind != "laser" && shooter.inner?.arm) shooter.inner.arm.gotoAndPlay(3);
      }
      this.bulletlist.push(bullet);
      bullet.Init();
      if (kind === "ice") playSound(2);
    }
  }
}
