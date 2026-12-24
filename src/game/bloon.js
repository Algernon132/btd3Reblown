class Bloon extends Sprite {
  parentBlewUp = false;
  speed = 0;
  done = false;
  timeFrozen = 0;
  index = 0;
  blewup = false;
  initdone = false;
  popped = false;
  frozen = false;
  maxspeed = 0;
  side = 0;
  respawnMe = false;
  snapfrozen = false;
  frame = 0;
  game = null;
  rank = 0;
  freezer = null;
  constructor(id) {
    super(id);
    this.rank = 0;
    this.snapfrozen = false;
    this.popped = false;
    this.frozen = false;
    this.blewup = false;
    this.parentBlewUp = false;
    this.frame = 1;
    this.timeFrozen = 0;
    this.initdone = false;
    this.done = false;
  }
  random(limit) {
    return Math.floor(Math.random() * limit);
  }
  RemoveMe(popped) {
    if (!this.parent) return;
    var frozenParent = null;
    if (popped) {
      this.game.PoppedOne(false);
      frozenParent = null;
      if (this.snapfrozen) {
        frozenParent = this;
      }
      if (this.rank > 1 && this.respawnMe) {
        if (this.rank < 5) {
          this.game.NewBloon(
            this.rank - 1,
            this.currentFrame / this.totalFrames,
            this.x,
            this.y,
            this.name,
            this.side,
            frozenParent,
          );
        }
        if (this.rank == 5 || this.rank == 6) {
          this.game.NewBloon(
            4,
            (this.currentFrame + 5) / this.totalFrames,
            this.x,
            this.y,
            this.name,
            this.side,
            frozenParent,
          );
          this.game.NewBloon(
            4,
            (this.currentFrame - 5) / this.totalFrames,
            this.x,
            this.y,
            null,
            this.side,
            frozenParent,
          );
        }
        if (this.rank == 7) {
          this.game.NewBloon(
            5,
            (this.currentFrame + 4) / this.totalFrames,
            this.x,
            this.y,
            this.name,
            this.side,
            frozenParent,
          );
          this.game.NewBloon(
            5,
            (this.currentFrame - 4) / this.totalFrames,
            this.x,
            this.y,
            null,
            this.side,
            frozenParent,
          );
        }
        if (this.rank == 8) {
          this.game.NewBloon(
            5,
            (this.currentFrame + 5) / this.totalFrames,
            this.x,
            this.y,
            this.name,
            this.side,
            frozenParent,
          );
          this.game.NewBloon(
            5,
            (this.currentFrame + 1) / this.totalFrames,
            this.x,
            this.y,
            null,
            this.side,
            frozenParent,
          );
          this.game.NewBloon(
            6,
            (this.currentFrame - 1) / this.totalFrames,
            this.x,
            this.y,
            null,
            this.side,
            null,
          );
          this.game.NewBloon(
            6,
            (this.currentFrame - 5) / this.totalFrames,
            this.x,
            this.y,
            null,
            this.side,
            null,
          );
        }
        if (this.rank == 9) {
          this.game.NewBloon(
            8,
            (this.currentFrame + 6) / this.totalFrames,
            this.x,
            this.y,
            this.name,
            this.side,
            frozenParent,
          );
          this.game.NewBloon(
            8,
            (this.currentFrame - 6) / this.totalFrames,
            this.x,
            this.y,
            null,
            this.side,
            frozenParent,
          );
        }
        if (this.rank == 10) {
          this.game.NewBloon(
            9,
            (this.currentFrame + 5) / this.totalFrames,
            this.x,
            this.y,
            this.name,
            this.side,
            null,
          );
          this.game.NewBloon(
            9,
            (this.currentFrame + 2) / this.totalFrames,
            this.x,
            this.y,
            null,
            this.side,
            null,
          );
          this.game.NewBloon(
            9,
            (this.currentFrame - 2) / this.totalFrames,
            this.x,
            this.y,
            null,
            this.side,
            null,
          );
          this.game.NewBloon(
            9,
            (this.currentFrame - 5) / this.totalFrames,
            this.x,
            this.y,
            null,
            this.side,
            null,
          );
        }
      }
    }
    this.game.RemoveBloon(this);
  }
  Update() {
    var bullet = undefined;
    var spoke = 0;
    var projectile = undefined;
    if (!this.initdone) {
      this.Init();
      return;
    }
    if (this.popped || this.done) {
      return;
    }
    if (this.frozen) {
      var frozenTicks = Math.trunc(this.timeFrozen + 1);
      this.timeFrozen = frozenTicks;
      if (this.timeFrozen > this.freezer.freezeLen || this.timeFrozen > 100) {
        this.frozen = false;
        this.inner.inner.freeze.gotoAndStop(1);
      }
    } else {
      this.frame += this.speed * (this.coating?.slow ?? 1);
      this.gotoAndStop(Math.round(this.frame));
      if (this.currentFrame >= this.data.exit) {
        this.game.Escaped(this);
        this.RemoveMe(false);
        this.done = true;
        return;
      }
    }
    var index = 0;
    for (; index < this.game.bulletlist.length; index++) {
      bullet = this.game.bulletlist[index];
      if (bullet.isspread) {
        spoke = 1;
        while (spoke < 9) {
          projectile = bullet[bullet.type + "" + spoke];
          if (projectile?.visible && projectile.inner?.hitbit && !projectile.c) {
            projectile.c = true;
            if (this.inner.hitTestObject(projectile.inner.hitbit)) {
              if (this.rank == 7 && bullet.type != "bomb" && bullet.type != "ice") {
                ++bullet.pierceCount;
                playSound(6);
                projectile.visible = false;
                if (bullet.pierceCount >= bullet.pierceMax) {
                  bullet.DeleteMe();
                }
                return;
              }
              ++bullet.pierceCount;
              if (bullet.pierceCount >= bullet.pierceMax) {
                projectile.visible = false;
              }
              if (!this.frozen) {
                this.Pop("NA", bullet.shooter);
              } else {
                bullet.pierceCount += 5;
                playSound(1133);
              }
              return;
            }
          } else if (projectile?.c) {
            projectile.c = false;
          }
          spoke++;
        }
      } else if (bullet.hitbit) {
        if (bullet.type == "pineapple") {
          if (!bullet.exploded) {
            continue;
          }
        }
        if (this.inner.hitTestObject(bullet.hitbit)) {
          if (!(bullet.type == "glue" && this.rank != 10)) {
            if (this.rank == 7 && !bullet.leadbreak && bullet.type != "ice") {
              bullet.pierceCount += 5;
              playSound(6);
              if (bullet.pierceCount >= bullet.pierceMax) {
                bullet.DeleteMe();
              }
              return;
            }
            ++bullet.pierceCount;
            if (bullet.pierceCount >= bullet.pierceMax) {
              bullet.DeleteMe();
            } else if (bullet.count_txt) {
              bullet.count_txt.text = bullet.pierceMax - bullet.pierceCount;
            }
            if (bullet.type == "bomb" && !bullet.hashit) {
              bullet.hashit = true;
              bullet.vx = bullet.vy = 0;
              bullet.gotoAndPlay(2);
              if (bullet.shooter.upgrade2) {
                this.game.ShootBullet(bullet, null);
              }
            }
            if (bullet.type == "ice") {
              if (!this.frozen && this.rank != 6) {
                this.freezeMe(true, bullet);
              }
            } else if (!this.frozen) {
              this.Pop(bullet.type, bullet.shooter);
            } else if (bullet.icebreak) {
              this.Pop(bullet.type, bullet.shooter);
            } else if (bullet.type != "ice") {
              playSound(1133);
            }
            return;
          }
          if (this.speed == this.maxspeed) {
            if (bullet.pierceCount == 0) {
              playSound(5);
            }
            ++bullet.pierceCount;
            if (bullet.pierceCount >= bullet.pierceMax) {
              bullet.DeleteMe();
            }
            this.speed /= 3;
          }
        }
      }
    }
  }
  Init() {
    this.initdone = true;
    if (this.rank < 9) {
      this.inner.gotoAndStop(this.random(50));
    }
    switch (this.rank) {
      case 1:
        this.maxspeed = this.speed = 1;
        break;
      case 2:
        this.maxspeed = this.speed = 1.4;
        break;
      case 3:
        this.maxspeed = this.speed = 1.8;
        break;
      case 4:
        this.maxspeed = this.speed = 3.2;
        break;
      case 5:
        this.maxspeed = this.speed = 1.8;
        break;
      case 6:
        this.maxspeed = this.speed = 2.5;
        break;
      case 7:
        this.maxspeed = this.speed = 1;
        break;
      case 8:
        this.maxspeed = this.speed = 2.2;
        break;
      case 9:
        this.maxspeed = this.speed = 2.5;
        break;
      case 10:
        this.maxspeed = this.speed = 1;
    }
    this.maxspeed += this.game.globSpeedMod;
    this.speed = this.maxspeed;
  }
  freezeMe(directHit, bullet = null, frozenParent = null) {
    if (this.rank == 10 || this.rank == 9) {
      return;
    }
    this.stop();
    this.inner.inner.freeze.gotoAndPlay("drawOn");
    this.frozen = true;
    this.timeFrozen = 0;
    if (bullet != null) {
      this.freezer = bullet.shooter;
    }
    if (frozenParent != null) {
      this.freezer = frozenParent.freezer;
    }
    if (this.freezer.upgrade2) {
      if (this.speed == this.maxspeed && this.rank != 10) {
        this.speed /= 2;
      }
    }
    if (directHit) {
      if (this.freezer.upgrade4) {
        if (this.random(100) > 60) {
          this.snapfrozen = true;
          this.Pop(bullet.type, bullet.shooter);
        }
      }
    }
  }
  Pop(source, shooter = null, respawn = true) {
    this.done = true;
    this.respawnMe = respawn;
    this.popped = true;
    if ((source == "bomb" || source == "pineapple") && this.rank != 9 && this.rank != 10) {
      if (this.rank == 5) {
        this.popped = false;
        this.done = false;
        return;
      }
      if (shooter != null) {
        ++shooter.popcount;
      }
      this.blewup = true;
      this.RemoveMe(true);
    } else {
      if (shooter != null) {
        ++shooter.popcount;
      }
      this.popped = true;
      if (this.rank == 9) {
        if (this.inner.hits < 8) {
          playSound(4);
          this.popped = false;
          this.done = false;
        }
      }
      if (this.rank == 10) {
        if (this.inner.hits < 130) {
          this.popped = false;
          this.done = false;
        }
      }
      this.popAnimation();
    }
  }
}
