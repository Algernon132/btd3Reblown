"""Exercise the multi-file site from a nested GitHub Pages-style path."""
import argparse
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
site = "http://localhost/btd3Reblown/"
parser = argparse.ArgumentParser()
parser.add_argument("--captures",type=Path)
args=parser.parse_args()

def serve(route):
    url = route.request.url
    if url.startswith(site):
        path = root / (url[len(site):] or "index.html")
        if path.is_file() and root in path.resolve().parents:
            return route.fulfill(path=path)
    route.abort()

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
    page=browser.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,offline=True)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("console",lambda m: print(m.text[:240]) if m.type=="error" else None)
    page.route("**/*",serve)
    page.goto(site)
    page.wait_for_selector("#loading",state="detached")
    def capture(name):
        if args.captures:
            page.screenshot(path=args.captures/(name+".png"))
    def tap(x,y):
        pos=page.evaluate("""([x,y])=>{
          const b=canvas.getBoundingClientRect();
          return [b.x+(x+originX)*b.width/W,b.y+(y+originY)*b.height/H];
        }""",[x,y])
        page.touchscreen.tap(*pos)
        page.wait_for_timeout(100)
    def control(selector):
        page.locator(selector).tap(timeout=4000)
        page.wait_for_timeout(100)
    def size(w,h):
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(250)
        assert page.evaluate("""()=>{
          const b=canvas.getBoundingClientRect();
          return Math.abs(b.width-b.height)<1 && [...document.querySelectorAll('#board, #dock, #dock button')].every(n=>{
            const r=n.getBoundingClientRect();
            return r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;
          });
        }"""), (w,h)
    capture("phone-menu")
    tap(420,662)
    tap(232,79)
    tap(360,246)
    page.wait_for_selector("[data-item=solar]",timeout=4000)
    capture("phone-shop")
    for w,h in [(320,568),(568,320),(844,390),(768,1024),(390,844)]:
        size(w,h)
        capture(f"shop-{w}")
    control("[data-item=dart]")
    tap(2,2)
    assert page.is_disabled("#panel .buy")
    # Drag from an invalid edge position into the first tower spot.
    box = page.locator("#board").bounding_box()
    client = page.context.new_cdp_session(page)
    def drag_event(kind,x=None,y=None):
        points=[] if x is None else [dict(x=box["x"]+x*box["width"]/480,y=box["y"]+y*box["height"]/480)]
        client.send("Input.dispatchTouchEvent",dict(type=kind,touchPoints=points))
    drag_event("touchStart",5,5)
    drag_event("touchMove",43,84)
    drag_event("touchEnd")
    page.wait_for_function("!document.querySelector('#panel .buy').disabled",timeout=3000)
    assert page.evaluate("game.money===650 && !game.towerlist.length")
    capture("phone-place")
    control("#panel .buy")
    assert page.evaluate("game.currentTower.type==='dart' && game.money===435")
    capture("phone-upgrade")
    control(".cards button:first-child")
    control(".controls button:first-child")
    control(".controls button:first-child")
    assert page.evaluate("game.currentTower.upgrade1 && game.currentTower.AImode==='strongest'")
    size(844,390)
    capture("phone-wide")
    control(".close")
    control("[data-item=spikes]")
    control("#panel .sell")
    control("#speed")
    control("#start")
    control("#auto")
    assert page.evaluate("game.ingame && game.speed===2 && game.autoStart")
    control("#pause")
    assert page.evaluate("paused")
    tap(240,250)
    assert page.evaluate("!paused")
    tap(43,84)
    assert page.evaluate("!!game.currentTower")
    control("#panel .sell")
    assert page.evaluate("!game.towerlist.length")
    page.evaluate("game.money=20000")
    size(390,844)
    control("[data-item=gatling]")
    tap(43,84)
    control("#panel .buy")
    control(".tower-header button")
    assert page.evaluate("game.currentTower.aiming")
    control(".cards button:first-child")
    assert page.evaluate("game.currentTower.aiming && game.currentTower.upgrade1")
    box = page.locator("#board").bounding_box()
    drag_event("touchStart",95,90)
    drag_event("touchMove",180,150)
    drag_event("touchEnd")
    page.wait_for_timeout(200)
    assert page.evaluate("game.currentTower.aiming && Math.abs(game.aim.x-180)<1 && Math.abs(game.aim.y-150)<1")
    capture("gatling-phone")
    size(568,320)
    capture("gatling-small")
    control(".tower-header button")
    assert page.evaluate("game.currentTower.AImode==='first'")
    control("#quit")
    tap(240,306)
    assert page.evaluate("screen==='menu' && !game && dock.hidden")
    assert not errors,errors
    print("Portrait and landscape shop, placement, targeting, rotation, combat, pause, sale and exit passed.")
    browser.close()
