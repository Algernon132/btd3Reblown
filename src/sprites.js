const identity = [1, 0, 0, 1, 0, 0];
function multiply(a, b) {
  return [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ];
}
function project(m, [x, y, w, h]) {
  const l = m[0] * x + m[2] * y + m[4],
    t = m[1] * x + m[3] * y + m[5];
  const a = m[0] * w,
    b = m[1] * w,
    c = m[2] * h,
    d = m[3] * h;
  return [
    l + Math.min(0, a) + Math.min(0, c),
    t + Math.min(0, b) + Math.min(0, d),
    l + Math.max(0, a) + Math.max(0, c),
    t + Math.max(0, b) + Math.max(0, d),
  ];
}
function overlap(a, b) {
  return a[0] < b[2] && a[1] < b[3] && a[2] > b[0] && a[3] > b[1];
}
function bounds(d, frame = 1) {
  if (d.box) return d.box;
  d.boxes ??= [];
  if (d.boxes[frame]) return d.boxes[frame];
  let l = Infinity,
    t = Infinity,
    r = -Infinity,
    b = -Infinity;
  for (const [id, , , m] of d.frames[frame - 1]) {
    const a = project(m, bounds(art[id]));
    l = Math.min(l, a[0]);
    t = Math.min(t, a[1]);
    r = Math.max(r, a[2]);
    b = Math.max(b, a[3]);
  }
  return (d.boxes[frame] = l === Infinity ? [0, 0, 0, 0] : [l, t, r - l, b - t]);
}
class Group {
  children = [];
  get numChildren() {
    return this.children.length;
  }
  getChildAt(i) {
    return this.children[i];
  }
  addChild(child) {
    this.children.push(child);
    child.parent = this;
  }
  removeChildAt(i) {
    const [c] = this.children.splice(i, 1);
    if (c) c.parent = null;
  }
  removeChild(c) {
    const i = this.children.indexOf(c);
    if (i >= 0) this.removeChildAt(i);
  }
  draw(ctx, t) {
    for (const child of this.children) child.draw(ctx, t);
  }
}
let revision = 0;
class Sprite {
  visible = true;
  alpha = 1;
  playing = false;
  children = [];
  currentFrame = 0;
  x = 0;
  y = 0;
  scaleX = 1;
  scaleY = 1;
  rotation = 0;
  hits = 0;
  name = "";
  constructor(id, parent) {
    this.id = id;
    this.parent = parent;
    this.data = art[id];
    this.local = identity;
    this.totalFrames = this.data.frames?.length || 1;
    if (this.data.field) this.text = this.data.field[4];
    if (this.data.frames) this.seek(1, !this.data.btn && this.totalFrames > 1);
  }
  set width(v) {
    this.scaleX = v / bounds(this.data)[2];
  }
  set height(v) {
    this.scaleY = v / bounds(this.data)[3];
  }
  matrix() {
    if (this.rotation || this.scaleX !== 1 || this.scaleY !== 1) {
      const angle = (this.rotation * Math.PI) / 180,
        co = Math.cos(angle),
        si = Math.sin(angle);
      return [co * this.scaleX, si * this.scaleX, -si * this.scaleY, co * this.scaleY, this.x, this.y];
    }
    return [this.local[0], this.local[1], this.local[2], this.local[3], this.x, this.y];
  }
  world() {
    const m = this.matrix();
    return this.parent instanceof Sprite ? multiply(this.parent.world(), m) : m;
  }
  box() {
    if (this.valid !== revision) {
      this.cached = project(this.world(), bounds(this.data, this.currentFrame || 1));
      this.valid = revision;
    }
    return this.cached;
  }
  hitTestObject(s) {
    return overlap(this.box(), s.box());
  }
  stop() {
    this.playing = false;
  }
  play() {
    this.playing = true;
  }
  gotoAndStop(f) {
    this.seek(f, false);
  }
  gotoAndPlay(f) {
    this.seek(f, true);
  }
  seek(f, playing) {
    const d = this.data;
    if (typeof f === "string") f = d.labels[f];
    f = Math.min(this.totalFrames, Math.max(1, f || 1));
    this.playing = playing && !d.stops?.includes(f);
    if (this.currentFrame === f) return;
    this.currentFrame = f;
    this.valid = -1;
    const old = this.children;
    for (const c of old) if (c.name && this[c.name] === c) this[c.name] = null;
    const layers = d.frames[f - 1];
    this.children = layers.map(([id, depth, name, m, a, ratio, clip], index) => {
      let c = old[index];
      if (!c || c.id !== id || c.depth !== depth) c = old.find((v) => v.id === id && v.depth === depth);
      if (!c) c = new Sprite(id, this);
      c.name = name;
      c.depth = depth;
      c.alpha = a;
      c.local = m;
      c.x = m[4];
      c.y = m[5];
      c.clip = clip;
      c.valid = -1;
      if (name) this[name] = c;
      return c;
    });
    playSound(d.sounds?.[f]);
    if (f === 2 && (this.id === symbols.Bomb || this.id === symbols.Missile)) playSound(1);
    if (this.id === symbols.Pineapple) {
      if (f === 67) {
        this.exploded = true;
        playSound(7);
      }
      if (f === 81) this.DeleteMe();
    }
    if (f === 25 && (this.id === symbols.Boomerang || this.id === symbols.Glaive)) this.DeleteMe();
  }
  popAnimation() {
    const child = this.inner;
    if (this.rank >= 9) {
      child.hits++;
      if (!this.popped) {
        child.gotoAndStop(this.rank === 9 ? child.hits + 2 : 2);
        return;
      }
      if (this.rank === 9) {
        this.RemoveMe(true);
        return;
      }
      child.gotoAndPlay(5);
      playSound(3);
    } else {
      child.gotoAndPlay("pop");
      if (!child.data.sounds[child.currentFrame]) playSound(154);
    }
  }
  snapshot() {
    if (this.data.frames) {
      this.prev = this.matrix();
      for (const child of this.children) child.snapshot();
    }
  }
  advance() {
    if (this.playing) this.seek((this.currentFrame % this.totalFrames) + 1, true);
    if (this.data.labels?.pop && this.parent?.popped && this.currentFrame === this.totalFrames) {
      this.parent.RemoveMe(true);
      return;
    }
    for (const child of this.children) if (child.data.frames) child.advance();
  }
  draw(ctx, t = 1) {
    if (!this.visible || this.alpha <= 0 || this.name === "hitbit" || this.name === "cantplace") return;
    ctx.save();
    const m = this.matrix();
    if (this.prev && t < 1) {
      // Interpolate translation every refresh. Rotate turrets through the shorter arc.
      if (this instanceof Tower) {
        const start = Math.atan2(this.prev[1], this.prev[0]);
        const delta = Math.atan2(m[1], m[0]) - start;
        const angle = start + Math.atan2(Math.sin(delta), Math.cos(delta)) * t;
        m[0] = m[3] = Math.cos(angle);
        m[1] = Math.sin(angle);
        m[2] = -m[1];
      } else for (let i = 0; i < 4; i++) m[i] = this.prev[i] + (m[i] - this.prev[i]) * t;
      for (let i = 4; i < 6; i++) m[i] = this.prev[i] + (m[i] - this.prev[i]) * t;
    }
    ctx.transform(...m);
    ctx.globalAlpha *= this.alpha;
    if (this.data.blend) ctx.globalCompositeOperation = this.data.blend;
    const d = this.data;
    if (d.image) ctx.drawImage(d.image, ...d.box);
    else if (d.field) {
      const [x, y, w, h] = d.box;
      label(ctx, this.text || "", x + w / 2, y + h / 2, d.field[1], d.field[2], "center", w);
    } else {
      let end = 0;
      for (const c of this.children) {
        if (end && c.depth > end) {
          ctx.restore();
          end = 0;
        }
        if (c.clip) {
          if (c.data.path) {
            ctx.save();
            end = c.clip;
            const mat = ctx.getTransform();
            ctx.transform(...c.matrix());
            ctx.clip(c.data.path, "evenodd");
            ctx.setTransform(mat);
          }
        } else c.draw(ctx, t);
      }
      if (end) ctx.restore();
    }
    ctx.restore();
  }
}
