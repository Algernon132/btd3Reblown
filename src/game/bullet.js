class Bullet extends Sprite {
  initdone = false;
  pierceMax = 0;
  shooter = null;
  isspread = false;
  timealive = 0;
  leadbreak = false;
  pierceCount = 0;
  exploded = false;
  hashit = false;
  type = null;
  lifespan = 0;
  vx = 0;
  vy = 0;
  alive = false;
  icebreak = false;
  damage = 0;
  game = null;
  constructor(id) {
    super(id);
    this.vx = this.vy = 0;
    this.hashit = false;
    this.alive = true;
    this.isspread = false;
    this.pierceCount = 0;
    this.icebreak = false;
    this.leadbreak = false;
  }
  Init() {
    this.initdone = true;
    this.visible = true;
    if ((this.type == "dart" || this.type == "super") && this.type != "laser") {
      this.inner.x += 8;
      this.hitbit.x += 6;
    }
    this.timealive = 0;
    this.exploded = false;
    switch (this.type) {
      case "dart":
        this.lifespan = 7;
        break;
      case "boomerang":
        this.lifespan = 50;
        break;
      case "spikes":
        this.lifespan = 999999;
        this.pierceMax = 10;
        this.vx = this.vy = 0;
        break;
      case "glue":
        this.lifespan = 999999;
        this.pierceMax = 20;
        this.vx = this.vy = 0;
        break;
      case "pineapple":
        this.lifespan = 999999;
        this.pierceMax = 400;
        this.icebreak = true;
        this.leadbreak = true;
        this.vx = this.vy = 0;
        break;
      case "tack":
      case "frag":
        this.lifespan = 5;
        break;
      case "ice":
        this.lifespan = 10;
        break;
      case "spikeopult":
        if (this.shooter.upgrade2) {
          this.lifespan = 40;
        } else {
          this.lifespan = 20;
        }
        break;
      case "bomb":
        this.lifespan = 18;
        break;
      case "super":
      case "laser":
        this.lifespan = 20;
    }
  }
  DeleteMe() {
    this.alive = false;
    this.game.RemoveBullet(this);
  }
  GetDistSq(x1, y1, x2, y2) {
    var dx = x1 - x2;
    var dy = y1 - y2;
    return dx * dx + dy * dy;
  }
  Update() {
    if (!this.initdone) {
      this.initdone = true;
      this.Init();
      return;
    }
    var age = Math.trunc(this.timealive + 1);
    this.timealive = age;
    if (this.timealive > this.lifespan) {
      this.DeleteMe();
      return;
    }
    this.x += this.vx;
    this.y += this.vy;
  }
}
