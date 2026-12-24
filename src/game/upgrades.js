// Each ID maps to an authored card. Upgrades 1–2 and 3–4 form separate paths.
const upgrades = {
  dart1: {
    price: 90,
    apply(tower, game) {
      tower.attackRadius += 25;
    },
  },
  dart2: {
    price: 90,
    apply(tower, game) {
      tower.attackRadius += 25;
    },
  },
  dart3: {
    price: 140,
    apply(tower, game) {
      tower.pierceMax += 1;
    },
  },
  dart4: {
    price: 120,
    apply(tower, game) {
      tower.pierceMax += 1;
    },
  },
  tack1: {
    price: 200,
    apply(tower, game) {
      tower.attackRate -= 15;
    },
  },
  tack2: {
    price: 180,
    apply(tower, game) {
      tower.attackRate -= 5;
      tower.transformed = true;
      tower.gotoAndStop(2);
      tower.timeSinceLastShot = 0;
    },
  },
  tack3: {
    price: 100,
    apply(tower, game) {
      tower.bulletScale = 1.3;
      tower.attackRadius += 10;
    },
  },
  tack4: {
    price: 100,
    apply(tower, game) {
      tower.bulletScale = 1.5;
      tower.attackRadius += 10;
    },
  },
  boomerang1: {
    price: 270,
    apply(tower, game) {
      tower.pierceMax += 3;
    },
  },
  boomerang2: {
    price: 280,
    apply(tower, game) {
      tower.transformed = true;
      tower.gotoAndStop(2);
      tower.pierceMax += 3;
      tower.timeSinceLastShot = 0;
    },
  },
  boomerang3: {
    price: 150,
    apply(tower, game) {
      tower.icebreak = true;
    },
  },
  boomerang4: {
    price: 120,
    apply(tower, game) {
      tower.leadbreak = true;
    },
  },
  bomb1: {
    price: 430,
    apply(tower, game) {
      tower.bulletScale = 1.5;
    },
  },
  bomb2: { price: 220 },
  bomb3: {
    price: 200,
    apply(tower, game) {
      tower.attackRadius += 20;
    },
  },
  bomb4: {
    price: 210,
    apply(tower, game) {
      tower.transformed = true;
      tower.shootPower = 25;
      tower.attackRate -= 8;
      tower.gotoAndStop(2);
      tower.timeSinceLastShot = 0;
    },
  },
  ice1: {
    price: 250,
    apply(tower, game) {
      tower.freezeLen += 20;
    },
  },
  ice2: { price: 250 },
  ice3: {
    price: 200,
    apply(tower, game) {
      tower.bulletScale = 1;
      tower.attackRadius += 15;
    },
  },
  ice4: { price: 290 },
  super1: {
    price: 1000,
    apply(tower, game) {
      tower.attackRadius += 50;
    },
  },
  super2: {
    price: 1400,
    apply(tower, game) {
      tower.attackRadius += 50;
    },
  },
  super3: {
    price: 3500,
    apply(tower, game) {
      tower.pierceMax += 1;
      tower.icebreak = true;
      tower.laser = true;
    },
  },
  super4: {
    price: 4000,
    apply(tower, game) {
      tower.pierceMax += 1;
      tower.icebreak = true;
      tower.leadbreak = true;
      tower.laser = true;
      tower.attackRate = 1;
    },
  },
  spikeopult1: {
    price: 250,
    apply(tower, game) {
      tower.attackRadius += 20;
    },
  },
  spikeopult2: {
    price: 825,
    apply(tower, game) {
      tower.pierceMax = 20;
    },
  },
  spikeopult3: {
    price: 250,
    apply(tower, game) {
      tower.attackRate -= 8;
    },
  },
  spikeopult4: {
    price: 575,
    apply(tower, game) {
      tower.transformed = true;
      tower.gotoAndStop(2);
    },
  },
  beacon1: {
    price: 500,
    apply(tower, game) {
      tower.attackRadius += 30;
    },
  },
  beacon2: { price: 1500 },
  beacon3: {
    price: 2500,
    apply(tower, game) {
      game.stormReady = true;
      tower.gotoAndStop(2);
    },
  },
  beacon4: { price: balance.COST_MONKEYSTORM },
};
