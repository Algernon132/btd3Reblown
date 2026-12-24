const fs = require("node:fs");

const vm = require("node:vm");
const assert = require("node:assert/strict");
const { join } = require("node:path");
const read = (file) => fs.readFileSync(join(__dirname, "..", file));
const manifest = JSON.parse(read("assets/manifest.json"));
const files = Object.fromEntries(manifest.sprites.map((path) => [path, read("assets/" + path).toString()]));
const symbols = JSON.parse(read("assets/" + manifest.symbols));
const src = Array.from(
  read("index.html")
    .toString()
    .matchAll(/<script defer src="(src\/(?:assets|sprites|game\/[^"]+)\.js)"/g),
  (m) => read(m[1]).toString(),
).join("\n");
const tests = `
art=readSprites(data.manifest,data.files);symbols=data.symbols;
let seed=19;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;

{
 const classic=new BloonsTD().setup(1,'easy');
 classic.choose(12);
 assert.equal(classic.currentTool,'none');
 assert.equal(classic.shopItems.length,12);
}

for(const diff of medalTypes) {
 const g=new BloonsTD().setup(1,diff,true);
 g.money=1e6;
 for(const [i,type] of extraKeys.entries()){
   const expected=g.GetPrice([425,750,1250,4000][i]);
   g.ShowTowerInfo(type);
   assert.equal(g.towerinfo.towercost_txt.text,expected);
   assert.equal(g.prices[12+i],expected);
   const before=g.money;
   g.CreateNewTower(type,43,84);
   assert.equal(g.money,before-expected);
   assert.equal(g.currentTower.spentonme,expected);
   for(const k of [0,0,1,1])g.buyUpgrade(k);
   assert.equal(g.currentTower.spentonme,before-g.money);
 }
}
console.log("All difficulty prices and full upgrade costs passed.");
for(const type of ['dart','boomerang','spikeopult','bomb','super',...extraKeys]){
 const g=new BloonsTD().setup(1,'easy',true);
 g.money=1e6;
 g.CreateNewTower(type,100,100);
 const t=g.currentTower;
 function add(rank,progress,x=105){
    const b={rank,currentFrame:progress,totalFrames:100,initdone:true,x,y:100,inner:{x:10,y:15}};
    g.bloonholder.addChild(b);
    return b;
 }
 const first=add(1,90),last=add(2,1),trailing=add(9,13),leading=add(9,17);
 add(10,99,490);
 add(10,95).popped=true;
 const pick=()=>t.spec?t.targets(1)[0]:t.GetTarget();
 assert.equal(pick(),first);
 t.cycleTarget();
 if(type==='gatling')assert.ok(t.aiming);
 else assert.equal(pick(),last);
 t.cycleTarget();
 assert.equal(t.AImode,'strongest');
 assert.equal(pick(),leading);
 if(type==='solar')assert.equal(t.targets(2)[1],trailing);
 const blimp=add(10,2);
 assert.equal(pick(),type==='sprayer'?leading:blimp);
 blimp.done=leading.done=trailing.done=true;
 const lead=add(7,11);
 assert.equal(pick(),t.leadbreak||(t.spec&&type!=='gatling')?lead:last);
 lead.done=true;
 for(const k of [0,0,1,1])g.buyUpgrade(k);
 assert.equal(t.AImode,'strongest');
 t.cycleTarget();
 if(type==='gatling'){assert.equal(pick(),last);t.cycleTarget();}
 assert.equal(pick(),first);
}
console.log('Strongest priority passed range, immunity, tie and cycling checks on all nine targeted towers.');
for(const [i,type] of extraKeys.entries()){
 const g=new BloonsTD().setup(1,'easy',true);
 g.money=0;g.choose(12+i);
 assert.equal(g.currentTool,'none');
 g.money=100000;g.choose(12+i);
 assert.ok(g.canPlace(43,84));g.place(43,84);
 const t=g.currentTower;
 assert.equal(t.type,type);
 assert.equal(g.money,100000-g.prices[12+i]);
 g.start();
 for(let f=0;f<190;f++)g.tick();
 if(type==='sprayer'){
    const b=g.bloonholder.children.find(b=>b.coating?.remaining>1);
    assert.ok(b);const before=b.frame;g.tick();
    assert.ok(Math.abs(b.frame-before-b.speed/2)<1e-6);
    assert.equal(t.popcount,0);
 }else assert.ok(t.popcount>0,type+' has not popped any bloons');
 const budget=g.money+t.spentonme;
 for(const path of [0,0,1,1]){
    const expected=g.money-g.upgrades[path].cost;
    g.buyUpgrade(path);
    assert.equal(g.money,expected);
 }
 assert.equal(t.spentonme,budget-g.money);
 assert.ok(g.upgrades.every(u=>u.maxed));
 g.buyUpgrade(0);assert.equal(t.spentonme,budget-g.money);
 for(let f=0;f<280;f++)g.tick();
 assert.ok(t.popcount>0,type);
 const refund=Math.floor(t.spentonme*g.SELL_RATE);
 const cash=g.money;g.SellCurrentTower();
 assert.equal(g.money,cash+refund);
 assert.equal(g.towerlist.length,0);
 for(let f=0;f<2400&&g.ingame;f++)g.tick();
 assert.ok(!g.ingame&&!g.extraShots.length&&!g.extraFX.length);
}
console.log('All four experimental towers passed combat, pricing, upgrade and resale checks.');
{
 const g=new BloonsTD().setup(1,'hard',true);
 g.money=1e6;g.lives=1e6;
 for(const [i,type] of extraKeys.entries()){
   g.CreateNewTower(type,50+i*80,95+i*46);
   g.currentTower.AImode="strongest";
   for(const k of [0,0,1,1])g.buyUpgrade(k);
 }
 for(const round of [20,37,50,51]){
   g.curLevel=round-1;g.start();
   for(let f=0;f<6000&&g.ingame;f++)g.tick();
   assert.equal(g.ingame,false,'Experimental round '+round);
   if(round===50){
     assert.equal(g.result,'win');
     assert.equal(extraMedals[1],3);
     assert.equal(medals[1],undefined);
   }
   g.result=null;
 }
 console.log('Experimental combat passed through victory and Freeplay with separate medals.');
}
for(let i=1;i<=8;i++){
  const g=new BloonsTD().setup(i,'easy');
  assert.equal(g.levelsArray.length,149);
  assert.equal(g.levelsArray[0].length,14);
  g.start();
  for(let f=0;f<2250;f++)g.tick();
  assert.equal(g.lives,86);
  assert.equal(g.money,750);
  assert.equal(g.ingame,false);
  assert.equal(g.bloonholder.numChildren,0);
}
console.log('All eight tracks passed first-round escape and reward checks.');
for(let i=0;i<8;i++){
  const g=new BloonsTD().setup(1,'easy');
  g.money=100000;
  g.choose(i);
  assert.equal(g.canPlace(43,84),true);
  g.place(43,84);
  assert.equal(g.money,100000-g.prices[i]);
  for(const path of [0,0,1,1])g.buyUpgrade(path);
  assert.ok(g.currentTower.upgrade2 && (i===6||g.currentTower.upgrade4));
  g.SellCurrentTower();
  assert.equal(g.towerlist.length,0);
}
console.log('Tower placement, upgrade paths and selling passed.');
{
 const g=new BloonsTD().setup(1,'hard');
 g.lives=1;g.start();
 for(let i=0;i<1800;i++)g.tick();
 assert.equal(g.result,'loss');
}
for(let i=1;i<=8;i++){
 const g=new BloonsTD().setup(i,'hard');
 // Allow every enemy type to be exercised even if the defense leaks bloons.
 g.money=1e6;g.lives=1e6;
 for(let j=0;j<8;j++){
   g.CreateNewTower(items[j],60+((j*301)%350),90+(j*127)%300);
   for(const k of [0,0,1,1])g.buyUpgrade(k);
 }
 const rounds=i===1?Array.from({length:51},(_,n)=>n+1):[20,40,50];
 for(const num of rounds){
   g.curLevel=num-1;g.start();
   for(const t of ['pineapple','glue','spikes']){
     g.currentTool=t;g.mouseX=100;g.mouseY=140;g.ShootBullet(null,null);
   }
   for(let f=0;f<6000&&g.ingame;f++){
     if(f===260)g.callMonkeyStorm();
     g.tick();
   }
   assert.equal(g.ingame,false,'Stalled at track '+i+' round '+num);
   if(num===50)assert.equal(g.result,'win');
   g.result=null;
 }
 console.log('Track',i,'passed',rounds.length,'combat rounds.');
}
`;
vm.runInNewContext(src + tests, { data: { manifest, files, symbols }, assert, console, performance });
