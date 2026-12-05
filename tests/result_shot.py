import os
from browser import origin,ROUTES,ROOT,gesture,await_step
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p, origin() as url:
    b=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox'])
    for w,h in [(390,844),(320,568),(844,390),(1366,768)]:
        c=b.new_context(viewport=dict(width=(390 if w==844 else w),height=(844 if w==844 else h)),has_touch=w<1000,is_mobile=w<1000,reduced_motion='reduce')
        page=c.new_page()
        page.goto(url)
        page.locator('.title-actions .primary').click()
        cdp=c.new_cdp_session(page)
        for i,step in enumerate(ROUTES['wins'][0]):
            gesture(page,cdp,step['pair'],w<1000,True)
            await_step(page,step,0)
        expect(page.locator('.total-count')).to_have_text('3')
        page.evaluate('document.fonts.ready')
        page.set_viewport_size(dict(width=w,height=h))
        root=page.locator('#counter-result')
        expect(root.locator('.result-counter-art')).to_be_visible()
        assert page.locator('.result-counter-art').evaluate(r'''async el=>{
          const src=getComputedStyle(el).backgroundImage.match(/url\("(.*)"\)/)?.[1];
          if(!src?.startsWith('data:image/webp;base64,'))return false;
          const im=new Image(); im.src=src; await im.decode();
          return im.width>100 && im.height>100;
        }''')
        left,right,crown=[medal.bounding_box() for medal in root.locator('.rating svg').all()]
        assert left['x'] < crown['x'] < right['x'] and crown['y'] < min(left['y'],right['y']), (w,h,left,right,crown)
        assert crown['width']>max(left['width'],right['width']), (w,h,left,right,crown)
        rect=page.locator('.counter-next').bounding_box()
        assert rect and 0<=rect['y'] and rect['y']+rect['height']<=h,(w,h,rect)
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
        page.screenshot(path=ROOT/f'result-{w}x{h}.png',scale='css')
        c.close()
