from playwright.sync_api import sync_playwright
B="http://127.0.0.1:4399"
res=[]
def ok(name,cond): res.append(("PASS" if cond else "FAIL")+" "+name)
with sync_playwright() as p:
    br=p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
    # Desktop
    pg=br.new_page(viewport={"width":1280,"height":800})
    pg.goto(B+"/tours/")
    todo=pg.get_by_role("button",name="Things to do")
    todo.click(); ok("desktop: things-to-do opens", todo.get_attribute("aria-expanded")=="true" and pg.locator("#panel-todo").is_visible())
    pg.screenshot(path="/tmp/shots/desktop-todo.png")
    dest=pg.get_by_role("button",name="Destinations"); dest.click()
    ok("desktop: opening destinations closes things-to-do", todo.get_attribute("aria-expanded")=="false" and pg.locator("#panel-dest").is_visible())
    ok("desktop: Karangasem with Amed listed", pg.locator("#panel-dest").get_by_role("link",name="Amed",exact=True).is_visible())
    ok("desktop: Beyond Bali section", pg.locator("#dest-beyond").is_visible())
    pg.screenshot(path="/tmp/shots/desktop-dest.png")
    pg.keyboard.press("Escape")
    ok("desktop: Escape closes and refocuses", dest.get_attribute("aria-expanded")=="false" and pg.evaluate("document.activeElement.textContent.includes('Destinations')"))
    dest.click(); pg.mouse.click(640,780)
    ok("desktop: click outside closes", dest.get_attribute("aria-expanded")=="false")
    # keyboard only
    pg.goto(B+"/"); pg.keyboard.press("Tab"); pg.keyboard.press("Tab"); pg.keyboard.press("Tab")
    pg.keyboard.press("Enter")
    ok("keyboard: Enter opens focused menu", pg.locator("#panel-todo").is_visible())
    pg.keyboard.press("Tab"); focused=pg.evaluate("document.activeElement.closest('#panel-todo')!==null")
    ok("keyboard: Tab moves into open panel", focused)
    # tab out closes
    for _ in range(12): pg.keyboard.press("Tab")
    ok("keyboard: tabbing past panel closes it", not pg.locator("#panel-todo").is_visible())
    # search
    pg.fill("#site-search","waterfall"); pg.keyboard.press("Enter"); pg.wait_for_url("**/search/?q=waterfall"); pg.wait_for_load_state()
    ok("search from header", "/search/?q=waterfall" in pg.url and pg.locator("text=results for").count()>0)
    # link click
    pg.goto(B+"/"); pg.get_by_role("button",name="Things to do").click(); pg.locator("#panel-todo").get_by_role("link",name="Wellness").click(); pg.wait_for_url("**category=wellness"); pg.wait_for_load_state()
    ok("category link works", "category=wellness" in pg.url and pg.locator("h1").inner_text()=="Wellness")
    # tablet
    for w,h,name in [(820,1180,"tablet"),(390,844,"mobile")]:
        m=br.new_page(viewport={"width":w,"height":h}, is_mobile=(name=="mobile"), has_touch=True)
        m.goto(B+"/")
        mt=m.locator("[data-menu-toggle]")
        ok(f"{name}: menu button visible, nav hidden", mt.is_visible() and not m.locator("#site-menu").is_visible())
        mt.tap() if name=="mobile" else mt.click()
        ok(f"{name}: menu opens", mt.get_attribute("aria-expanded")=="true" and m.locator("#site-menu").is_visible())
        m.screenshot(path=f"/tmp/shots/{name}-menu.png")
        d=m.get_by_role("button",name="Destinations"); d.tap() if name=="mobile" else d.click()
        ok(f"{name}: destinations accordion opens", m.locator("#panel-dest").is_visible())
        m.screenshot(path=f"/tmp/shots/{name}-dest.png")
        box=m.locator("#panel-dest").get_by_role("link",name="Amed",exact=True).bounding_box()
        ok(f"{name}: tap target >=44px ({box['height']:.0f})", box["height"]>=44)
        scroll=m.evaluate("(()=>{const e=document.getElementById('site-menu');return e.scrollHeight>e.clientHeight})()")
        ok(f"{name}: long menu scrolls inside panel", scroll)
        ok(f"{name}: page behind locked", m.evaluate("getComputedStyle(document.documentElement).overflow")=="hidden")
        m.keyboard.press("Escape"); m.keyboard.press("Escape")
        ok(f"{name}: Escape closes menu", mt.get_attribute("aria-expanded")=="false")
        overflow=m.evaluate("document.documentElement.scrollWidth>window.innerWidth")
        ok(f"{name}: no horizontal overflow", not overflow)
    br.close()
print("\n".join(res))
