"""Exercise the packaged game through Chromium mouse, touch and keyboard input."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import shutil
import subprocess
import threading
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
CAPTURES = ROOT / "captures"
ROUTES = json.loads(subprocess.check_output(["node", str(ROOT / "tests/routes.mjs")]))
GOALS = [{0:6,1:6},{2:9,5:6},{1:4,3:10,5:7},{1:5,4:12,5:9},{2:11,3:11,5:7},{0:9,2:10,3:10,5:8}]

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

@contextmanager
def origin():
    server = ThreadingHTTPServer(("127.0.0.1",0), partial(QuietHandler,directory=ROOT / "dist"))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        yield f"http://127.0.0.1:{server.server_port}/"
    finally:
        server.shutdown()
        server.server_close()

def center(page, pos):
    box=page.locator(f'.tile[data-pos="{pos}"]').bounding_box()
    assert box
    return (box["x"]+box["width"]/2,box["y"]+box["height"]/2)

def gesture(page, cdp, pair, touch, drag):
    a,b=(center(page,pos) for pos in pair)
    if not touch:
        if drag:
            page.mouse.move(*a)
            page.mouse.down()
            page.mouse.move(*b,steps=5)
            page.mouse.up()
        else:
            page.mouse.click(*a)
            page.mouse.click(*b)
    elif drag:
        for name,points in [("touchStart",[a]),("touchMove",[b]),("touchEnd",[])]:
            cdp.send("Input.dispatchTouchEvent",{"type":name,"touchPoints":[{"x":x,"y":y} for x,y in points]})
    else:
        page.touchscreen.tap(*a)
        page.touchscreen.tap(*b)

def touch_or_click(locator,touch):
    if touch:
        locator.tap()
    else:
        locator.click()

def board_snapshot(page):
    return page.locator(".tile").evaluate_all("""nodes => nodes.map(n => [Number(n.dataset.pos),n.dataset.type,n.dataset.special]).sort((a,b)=>a[0]-b[0])""")

def await_step(page, step, level):
    expect(page.locator("#turns")).to_have_text(str(step["remaining"]))
    expect(page.locator("#board")).to_have_attribute("data-phase",step["status"],timeout=12000)
    assert page.locator(".tile").count()==49
    need=sum(GOALS[level].values())
    collected=sum(min(step["counts"][t],v) for t,v in GOALS[level].items())
    assert int(page.locator("#drink").get_attribute("aria-valuenow"))==int(collected/need*100+.5)
    assert page.locator(".order-slip").evaluate("(el)=>el.scrollWidth<=el.clientWidth+1")
    numbers=page.locator(".goal-number").evaluate_all("els=>els.map(e=>e.getAttribute('aria-label'))")
    assert numbers==[f"{min(step['counts'][k],n)} trên {n}" for k,n in sorted(GOALS[level].items())]

def capture(page,name):
    assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
    page.evaluate("window.scrollTo(0,0)")
    page.evaluate("document.fonts.ready")
    board=page.locator(".machine").bounding_box()
    assert board["y"]>=0 and board["y"]+board["height"]<=page.viewport_size["height"]
    page.screenshot(path=CAPTURES/f"{name}.png")


def check_controls(page, selectors):
    for selector in selectors:
        for control in page.locator(selector).all():
            box=control.bounding_box()
            assert box and box["width"]>=44 and box["height"]>=44,(selector,box)
            assert control.evaluate("""el=>{
              const b=el.getBoundingClientRect();
              return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
            }"""),selector

def scenario(browser, url, touch):
    label="mobile" if touch else "desktop"
    ctx=browser.new_context(viewport={"width":390 if touch else 1440,"height":844 if touch else 900},
        device_scale_factor=2 if touch else 1,is_mobile=touch,has_touch=touch,locale="vi-VN")
    page=ctx.new_page()
    page.set_default_timeout(4500)
    errors,requests=[],[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("request",lambda req: requests.append(req.url))
    if touch:
        ctx.route(url,lambda route:route.fulfill(path=ROOT/"dist/index.html",content_type="text/html"))
        ctx.set_offline(True)
    page.goto(url);page.evaluate("document.fonts.ready")
    cdp=ctx.new_cdp_session(page)
    loc=page.locator
    def tap(selector):
        touch_or_click(loc(selector),touch)
    def shot(name):
        assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
        page.screenshot(path=CAPTURES/f"campaign-{label}-{name}.png",scale="css")
    def modal(kind):
        expect(loc("dialog")).to_be_visible()
        expect(loc("dialog")).to_have_attribute("data-kind",kind)
    expect(loc(".title-actions .primary")).to_have_text("Vào ca")
    expect(loc(".stall")).to_be_hidden()
    shot("start")
    tap(".title-actions .secondary")
    expect(loc(".order-card:disabled")).to_have_count(5)
    expect(loc(".order-card:enabled")).to_have_count(1)
    check_controls(page,[".order-card",".nav-back"])
    tap(".nav-back")
    tap(".title-actions .primary")
    expect(loc("#recipe-name")).to_have_text("Đá chanh")
    initial=board_snapshot(page)
    check_controls(page,["#shift-menu","#help","#audio","#hint",".tile","#skip-lesson"])
    expect(loc(".lesson-cell")).to_have_count(2)
    expect(loc(".guide-hand")).to_be_visible()
    shot("first-guide")
    page.evaluate("""() => {
      window.observedFlights=0;
      new MutationObserver(records=>records.forEach(r=>{
        window.observedFlights+=Array.from(r.addedNodes).filter(n=>n.classList?.contains('flying-piece')).length;
      })).observe(document.getElementById('flight-layer'),{childList:true});
    }""")
    gesture(page,cdp,[1,2],touch,True)
    expect(loc("#board-message")).to_contain_text("giữ nguyên lượt")
    expect(loc("#board")).to_have_attribute("data-phase","playing")
    assert board_snapshot(page)==initial
    expect(loc("#turns")).to_have_text("12")
    expect(loc(".lesson-cell")).to_have_count(2)
    tap("#hint");expect(loc("#board-message")).to_contain_text("viền vàng")
    tap("#audio")
    expect(loc("#audio")).to_have_attribute("aria-label","Bật âm thanh")
    tap("#skip-lesson");expect(loc("#guide-path *")).to_have_count(0)
    tap("#hint");expect(loc(".hinted")).to_have_count(2)
    tap("#help");modal("help")
    check_controls(page,[".settings","dialog .primary",".close-dialog"])
    tap("#lessons")
    tap("dialog .primary")
    expect(loc(".lesson-cell")).to_have_count(2)
    first=ROUTES["wins"][0][0]
    gesture(page,cdp,first["pair"],touch,True);await_step(page,first,0)
    assert page.evaluate("window.observedFlights")==3
    expect(loc("#lesson-note")).to_be_hidden()
    saved_board=board_snapshot(page)
    tap("#help");tap("#motion");tap("[data-action=practice]")
    expect(loc("#turns")).to_have_text("12");expect(loc("#skip-lesson")).to_have_text("Ra quầy")
    gesture(page,cdp,first["pair"],touch,True);modal("practice")
    expect(loc("#dialog-title")).to_have_text("Xong bài tập!")
    tap("[data-action=return-run]")
    assert saved_board==board_snapshot(page)
    page.reload()
    expect(loc(".title-actions .primary")).to_have_text("Chơi tiếp")
    tap(".title-actions .secondary");tap(".order-card[data-level='0']");modal("resume")
    tap("[data-resume='0']");assert saved_board==board_snapshot(page)
    page.reload();tap(".title-actions .primary")
    assert saved_board==board_snapshot(page)
    expect(loc("html")).to_have_class("reduced")
    expect(loc("#audio")).to_have_attribute("aria-label","Bật âm thanh")
    expect(loc("#turns")).to_have_text("11")
    page.evaluate("""() => {
      window.waves={flies:0,served:0};
      new MutationObserver(records=>records.forEach(r=>window.waves.flies+=r.addedNodes.length)).observe(document.getElementById('flight-layer'),{childList:true});
      new MutationObserver(records=>records.forEach(r=>{
        if(Array.from(r.addedNodes).some(n=>n.textContent==='Đã lên món!'))window.waves.served++;
      })).observe(document.getElementById('served'),{childList:true});
    }""")
    for level,path in enumerate(ROUTES["wins"]):
        if level>=2:
            tap(f"#counter-result [data-next='{level}']")
        expect(loc("#board")).to_have_attribute("data-level",str(level+1))
        for n,step in enumerate(path):
            if level==0 and n==0:continue
            if level==2 and n==1:
                expect(loc("#lesson-note")).to_contain_text("Ống hút × Bình lắc")
                expect(loc(".lesson-cell[data-pos='11']")).to_have_attribute("data-special","row")
                expect(loc(".lesson-cell[data-pos='18']")).to_have_attribute("data-special","shaker")
                expect(loc(".guide-arrow")).to_be_visible()
                if not touch:page.mouse.move(5,5)
                shot("combo-guide")
            gesture(page,cdp,step["pair"],touch,n%2==0)
            await_step(page,step,level)
            if level==1 and n==0:expect(loc(".tile[data-special='row']")).to_have_count(1)
            if level==2 and n==1:
                expect(loc("#board-message")).to_contain_text("3 hàng và 3 cột")
                expect(loc("#guide-path *")).to_have_count(0)
            if level==3 and n==0:expect(loc(".tile[data-special='syrup']")).to_have_count(1)
            if level==4 and n==0:expect(loc(".tile[data-special='shaker']")).to_have_count(1)
        expect(loc("#counter-result")).to_be_visible()
        expect(loc("dialog")).to_be_hidden()
        expect(loc(".stall")).to_be_hidden()
        expect(loc("body")).to_have_attribute("data-screen","result")
        if touch and level==0:
            old_size=page.viewport_size
            for w,h in [(320,568),(390,844)]:
                page.set_viewport_size({"width":w,"height":h})
                box=loc(".counter-next").bounding_box()
                assert box and 0<=box["y"] and box["y"]+box["height"]<=h,(w,h,box)
                assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
            page.set_viewport_size(old_size)
        remaining=path[-1]["remaining"];limit=remaining+len(path)
        stars=1+(remaining>=(limit+3)//4)+(remaining>=(limit+1)//2)
        expect(loc("#counter-result")).to_have_attribute("data-stars",str(stars))
        expect(loc("#counter-title")).to_be_visible()
        expect(loc("#counter-result .rating .earned")).to_have_count(stars)
        expect(loc(".star-key")).to_contain_text(f"2 sao: dư {(limit+3)//4}")
        if stars<3:expect(loc(".next-star")).to_contain_text(f"{stars+1} sao")
        check_controls(page,[".counter-next",".result-icon:visible"])
        if level==0:
            shot("receipt")
            tap("#counter-result [data-action=levels]");expect(loc(".order-card:enabled")).to_have_count(2)
            page.reload();tap(".title-actions .secondary")
            expect(loc(".order-card[data-level='0'] .earned")).to_have_count(stars)
            expect(loc(".order-card:enabled")).to_have_count(2);shot("levels")
            tap(".order-card[data-level='0']")
            expect(loc("#turns")).to_have_text("12");assert initial==board_snapshot(page)
            tap("#shift-menu");tap(".order-card[data-level='1']")
            page.evaluate("""() => {
              window.waves={flies:0,served:0};
              new MutationObserver(r=>r.forEach(e=>window.waves.flies+=e.addedNodes.length)).observe(document.getElementById('flight-layer'),{childList:true});
              new MutationObserver(r=>r.forEach(e=>{if([...e.addedNodes].some(n=>n.textContent==='Đã lên món!'))window.waves.served++})).observe(document.getElementById('served'),{childList:true});
            }""")
        print(label,"shift",level+1,"served with",remaining,"moves left,",stars,"stars",flush=True)
    assert page.evaluate("window.waves")=={"flies":0,"served":5}
    tap("#counter-result [data-action=levels]")
    expect(loc(".order-card:enabled")).to_have_count(6)
    tap(".nav-back");page.reload();tap(".title-actions .primary")
    expect(loc(".order-card:enabled")).to_have_count(6)
    tap(".order-card[data-level='0']")
    for n,step in enumerate(ROUTES["loss"]):
        gesture(page,cdp,step["pair"],touch,n%2==1)
        await_step(page,step,0)
    expect(loc("#counter-result")).to_be_visible()
    expect(loc("#counter-title")).to_have_text("Hết lượt!")
    expect(loc("#counter-result .rating")).to_have_count(0)
    check_controls(page,[".counter-next",".result-icon:visible"])
    tap(".counter-next")
    expect(loc("#turns")).to_have_text("12");assert initial==board_snapshot(page)
    if not touch:
        loc('.tile[data-pos="0"]').focus()
        for _ in range(3):page.keyboard.press("ArrowDown")
        page.keyboard.press("Enter");page.keyboard.press("ArrowDown");page.keyboard.press("Space")
        await_step(page,first,0)
    tap("#shift-menu");expect(loc(".order-card[data-level='0'] .earned")).to_have_count(3)
    tap(".order-card[data-level='0']")
    if loc("dialog").is_visible():tap("dialog [data-resume='0']")
    if touch:
        assert all(r==url or r.startswith("data:") for r in requests),requests
        for width,height in ((320,568),(360,740),(390,844)):
            page.set_viewport_size({"width":width,"height":height})
            tray=loc(".machine").bounding_box()
            assert tray["y"]>=0 and tray["y"]+tray["height"]<height
            assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
    assert not errors,errors
    print(label,"title, select, guides, invalid swap, practice, combos, six wins, best/reload, loss and retry passed",flush=True)
    ctx.close()

def migrate_previous_release(browser,url):
    ctx=browser.new_context(reduced_motion="reduce")
    legacy=url+"previous-edition.html"
    ctx.route(legacy,lambda r:r.fulfill(path=ROOT/"baseline/seafoam-v2.1/tram-giai-khat.html",content_type="text/html"))
    page=ctx.new_page();page.goto(legacy);cdp=ctx.new_cdp_session(page)
    for step in ROUTES["wins"][0]:
        gesture(page,cdp,step["pair"],False,True);await_step(page,step,0)
    page.get_by_role("button",name="Sang ca mới").click()
    gesture(page,cdp,[8,15],False,True)
    expect(page.locator("#turns")).to_have_text("13")
    expect(page.locator("#board")).to_have_attribute("data-phase","playing")
    old=board_snapshot(page);goals=page.locator("#goals").inner_text()
    page.goto(url);page.locator(".title-actions .primary").click()
    assert old==board_snapshot(page)
    expect(page.locator("#turns")).to_have_text("13")
    assert goals==page.locator("#goals").inner_text()
    page.locator("#shift-menu").click();expect(page.locator(".order-card:enabled")).to_have_count(2)
    expect(page.locator(".order-card[data-level='0'] .earned")).to_have_count(3)
    ctx.close();print("Real 2.1 save upgraded: second shift, 49 tiles, counts, moves, stars and unlock preserved",flush=True)

def unavailable_storage(browser,url):
    ctx=browser.new_context(reduced_motion="reduce")
    ctx.add_init_script("""for(const key of ['getItem','setItem']) Storage.prototype[key]=()=>{throw new DOMException('Storage unavailable','SecurityError')}""")
    page=ctx.new_page();page.goto(url);page.locator(".title-actions .primary").click()
    cdp=ctx.new_cdp_session(page)
    for step in ROUTES["wins"][0]:
        gesture(page,cdp,step["pair"],False,True);await_step(page,step,0)
    page.locator("#counter-result [data-action=levels]").click()
    expect(page.locator(".order-card:enabled")).to_have_count(2)
    expect(page.locator(".order-card[data-level='0'] .earned")).to_have_count(3)
    ctx.close();print("Denied local storage: win, stars and unlock work in memory",flush=True)

if __name__=="__main__":
    CAPTURES.mkdir(exist_ok=True)
    with sync_playwright() as p, origin() as url:
        executable=os.environ.get("CHROMIUM_PATH") or shutil.which("chromium") or shutil.which("google-chrome")
        browser=p.chromium.launch(executable_path=executable,args=["--no-sandbox"])
        print("Chromium",browser.version,flush=True)
        scenario(browser,url,False)
        scenario(browser,url,True)
        migrate_previous_release(browser,url)
        unavailable_storage(browser,url)
        browser.close()
