"""Optional high-refresh regression test with Python Playwright and Chromium."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

html = Path(__file__).resolve().parent.parent / 'dist' / 'Bloons-TD-3.html'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width':640,'height':480}, offline=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', lambda route: route.fulfill(path=html, content_type='text/html')
               if route.request.url == 'http://localhost/' else route.abort())
    page.goto('http://localhost/')
    page.wait_for_selector('#loading', state='detached')
    result = page.evaluate("""()=>{
      const save=window.requestAnimationFrame,rand=Math.random;
      const draw=Sprite.prototype.draw;
      let out=[];
      try{
        window.requestAnimationFrame=()=>0;
        Math.random=()=>.4;
        for(const hz of [60,120,144,240]){
          startGame(0);
          game.start();
          const xs=new Set();
          Sprite.prototype.draw=function(c,t){
            if(this===game.bloonholder.children[0]?.inner && this.prev)
              xs.add(this.prev[4]+t*(this.x-this.prev[4]));
            draw.call(this,c,t);
          };
          for(let i=0;i<=hz;i++)render(1000+1000*i/hz);
          out.push({hz,ticks:game.ticks,spawned:game.bloonIndex,
                    first:game.bloonholder.children[0].frame,distinctX:xs.size});
        }
      }finally{
        Sprite.prototype.draw=draw;
        window.requestAnimationFrame=save;
        Math.random=rand;
        goMenu();
      }
      return out;
    }""")
    print(result)
    assert not errors, errors
    assert all(r['ticks']==40 and r['spawned']==2 and r['first']==20 for r in result)
    assert all(a['distinctX']<b['distinctX'] for a,b in zip(result,result[1:]))
    # Each tower has nine combinations, including the base and mixed tiers.
    variants = page.evaluate("""()=>{
      const results=[];
      for(const type of extraKeys){
        const images=new Set();
        for(let left=0;left<=2;left++)for(let right=0;right<=2;right++){
          const tower={upgrade1:left>=1,upgrade2:left===2,upgrade3:right>=1,upgrade4:right===2};
          const sprite=surface(64,64,2,c=>drawExtraMonkey(c,type,32,32,0,1,tower));
          images.add(sprite.toDataURL());
        }
        results.push(images.size);
      }
      return results;
    }""")
    assert variants == [9,9,9,9], variants
    print("All 36 experimental tower variants are distinct within their upgrade paths.")
    # Step the actual game clock with fixed browser timestamps.
    page.evaluate("""()=>{
        window.requestAnimationFrame=fn=>{window.sendFrame=fn;return 1};
        window.sendFrame=render;
        window.time=1000;
        startGame(0);
    }""")
    def advance(ms=0):
        page.evaluate("n=>{while(n>250){sendFrame(time+=250);n-=250}sendFrame(time+=n)}",ms)
    def click(x,y):
        page.mouse.click(x,y)
        advance()
    def press(key):
        page.keyboard.press(key)
        advance()

    # Inspect the actual card transforms, including both tiers on every tower.
    ratios = page.evaluate("""()=>{
      const draw = Sprite.prototype.draw, scales = [];
      Sprite.prototype.draw = function(c,t) {
        if (this.id === 880) {
          const m = c.getTransform();
          scales.push(m.a / m.d);
        }
        draw.call(this,c,t);
      };
      try {
        game = new BloonsTD().setup(1,"easy",true);
        game.money = 1000000;
        for (const type of items.slice(0,8).concat(extraKeys)) {
          game.CreateNewTower(type,100,100);
          for (let tier=0; tier<2; tier++) {
            paintShop();
            game.buyUpgrade(0);
            game.buyUpgrade(1);
          }
        }
      } finally {
        Sprite.prototype.draw = draw;
        startGame(0);
      }
      return scales;
    }""")
    assert len(ratios) == 48 and all(abs(r-1) < 1e-6 for r in ratios)
    print("All 48 upgrade cards use uniform scaling.")
    advance()
    click(508,87)
    click(43,84)
    click(525,387)
    click(542,246)
    click(542,330)
    assert page.evaluate("game.currentTower.AImode==='last' && game.currentTower.upgrade1 && game.currentTower.upgrade3")
    click(525,387)
    assert page.evaluate("game.currentTower.AImode==='strongest'")
    click(525,387)
    assert page.evaluate("game.currentTower.AImode==='first'")
    click(598,387)
    assert page.evaluate("game.towerlist.length===0")
    page.evaluate("startGame(0)")
    advance()
    click(510,420)
    click(510,420)
    click(585,420)
    advance(500)
    assert page.evaluate("game.speed===3 && game.autoStart && game.autoRemaining===1500")
    press("p")
    advance(3000)
    assert page.evaluate("game.curLevel===0 && game.autoRemaining===1500")
    press("p")
    advance(1500)
    assert page.evaluate("game.curLevel===1 && game.ingame")
    advance(1000)
    assert page.evaluate("game.ticks===120")
    press("s")
    advance(1000)
    assert page.evaluate("game.ticks===160")
    press("s")
    advance(1000)
    assert page.evaluate("game.ticks===240")
    # Complete the wave with the actual round logic, then cancel the countdown.
    page.evaluate("()=>{for(let n=0;n<2000 && game.ingame;n++)game.tick()}")
    advance(1000)
    press("a")
    advance(3000)
    assert page.evaluate("!game.ingame && game.curLevel===1")
    press("a")
    advance(2000)
    assert page.evaluate("game.curLevel===2 && game.ingame")
    page.evaluate("game.GameOver(true)")
    advance(4000)
    assert page.evaluate("!game.ingame && game.curLevel===2")
    click(313,253)
    advance(2000)
    assert page.evaluate("game.curLevel===3 && game.ingame")
    page.evaluate("game.GameOver(false)")
    advance(4000)
    assert page.evaluate("!game.ingame && game.curLevel===3")
    click(313,253)
    advance(4000)
    assert page.evaluate("game.speed===1 && !game.autoStart && !game.curLevel")
    assert not errors, errors
    print("Speed, auto-start, pause, cancellation, result screens and replay passed.")
    page.evaluate("goMenu()")
    advance()
    assert page.evaluate("!experimental")
    click(425,451)
    press("1")
    assert page.evaluate("experimental")
    press("e")
    assert page.evaluate("!experimental")
    press("e")
    press("1")
    page.evaluate("game.money=50000")
    for i,(kind,key,x,y) in enumerate([('sprayer','q',43,84),('wizard','w',170,135),
                                      ('gatling','e',53,208),('solar','r',310,170)]):
        press(key)
        assert page.evaluate("game.currentTool")==kind
        press('Escape')
        click(508+i*35,162)
        assert page.evaluate("game.currentTool")==kind
        click(x,y)
        assert page.evaluate("game.currentTower?.type")==kind
        click(525,387)
        assert page.evaluate("game.currentTower.AImode")=='last'
        click(525,387)
        assert page.evaluate("game.currentTower.AImode==='strongest'")
        for cy in (246,330,246,330):
            click(542,cy)
        assert page.evaluate("game.upgrades.every(u=>u.maxed)")
    click(53,208)
    for mode in ('aim','strongest','aim'):
        click(596,196)
        assert page.evaluate("game.currentTower.AImode")==mode
    page.mouse.move(200,180)
    press('Space')
    advance(1500)
    assert page.evaluate("game.aim.x===200 && game.aim.y===180 && game.currentTower.aiming")
    assert page.evaluate("game.extraShots.some(s=>s.source.aiming && s.vx>0 && s.vy<0)")
    click(598,387)
    assert page.evaluate("game.towerlist.length===3")
    page.evaluate("goMenu()")
    advance()
    click(425,451)
    press("1")
    press("1")
    press("q")
    assert page.evaluate("!game.experimental && game.shopItems.length===12 && game.currentTool==='none'")
    assert not errors, errors
    print("Experimental toggle, shop, hotkeys, upgrades, targeting, cursor aim and return to classic passed.")
    browser.close()
