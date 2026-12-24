"""Run after build.py with Playwright WebKit installed. Exercise both delivery modes."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(browser, url, corrupt=False):
    page = browser.new_page(viewport={"width": 390, "height": 740},
                            is_mobile=True, has_touch=True, device_scale_factor=3)
    if corrupt:
        # Simulate an undecodable SVG without modifying a game asset.
        page.add_init_script("""
            const decode = HTMLImageElement.prototype.decode;
            HTMLImageElement.prototype.decode = function () {
                HTMLImageElement.prototype.decode = decode;
                return Promise.reject(new Error("test decode failure"));
            };
        """)
    page.goto(url)
    if corrupt:
        page.get_by_text("Could not decode sprite").wait_for()
        assert "graphics/" in page.locator("#loading").inner_text()
    else:
        page.locator("#loading").wait_for(state="detached")
        # WebKit rejects SVGs with subpixel intrinsic sizes. Both tiny details
        # must decode without changing their original in-game bounds.
        assert page.evaluate("""() => [777,849].every(id => art[id].image && art[id].box[3] < 1)""")
        page.keyboard.press("1")
        page.keyboard.press("1")
        page.locator("[data-item=dart]").wait_for()
        assert page.evaluate("game.trackNum === 1 && game.lives === 100")
    page.close()
    print("Passed", "decode failure reporting" if corrupt else url)


if __name__ == "__main__":
    handler = partial(Handler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.webkit.launch()
        site = f"http://127.0.0.1:{server.server_port}/"
        check(browser, site)
        check(browser, (ROOT / "dist/Bloons-TD-3.html").as_uri())
        check(browser, site, corrupt=True)
        browser.close()
        server.shutdown()
