"""Capture actual portrait gameplay and its Web Audio output; verify rating feedback."""
import asyncio,base64,json,os,subprocess,time
from pathlib import Path
from playwright.async_api import async_playwright, expect
from browser import origin, ROUTES, ROOT

TAP_AUDIO="""() => {
  const originals = {connect:AudioNode.prototype.connect,buffer:AudioBufferSourceNode.prototype.start};
  window.buffersPlayed=0;
  AudioBufferSourceNode.prototype.start=function(...args){window.buffersPlayed++; return originals.buffer.apply(this,args)};
  AudioNode.prototype.connect=function(dest,...args){
    if (dest===this.context.destination && !window.gameRecorder) {
      const sink=this.context.createMediaStreamDestination();
      originals.connect.call(this,sink);
      const recorder=new MediaRecorder(sink.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:96000});
      const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      recorder.onstop=()=>{
        const reader=new FileReader();reader.onload=()=>window.gameAudio=reader.result;
        reader.readAsDataURL(new Blob(chunks,{type:recorder.mimeType}));
      };
      window.gameRecorder=recorder;
      window.startGameRecorder=()=>{window.audioBegan=performance.now();recorder.start();};
    }
    return originals.connect.call(this,dest,...args);
  };
}"""
async def move(page, cdp, pair):
    points=[]
    for idx in pair:
        box=await page.locator(f'.tile[data-pos="{idx}"]').bounding_box()
        points.append({'x':box['x']+box['width']/2,'y':box['y']+box['height']/2})
    for typ, data in [('touchStart',points[:1]),('touchMove',points[1:]),('touchEnd',[])]:
        await cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':data})

async def run(url):
    out=ROOT/'audio-capture'; out.mkdir(exist_ok=True)
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox'])
        ctx=await browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        await ctx.add_init_script('('+TAP_AUDIO+')()')
        page=await ctx.new_page(); await page.goto(url);await page.evaluate('document.fonts.ready')
        cdp=await ctx.new_cdp_session(page)
        await page.evaluate('''() => {
          const panel=document.getElementById('counter-result');
          window.medalEvents=[];
          new MutationObserver(batch=>{
            for(const m of batch){
              const star=m.target;
              if(star.matches?.('svg.award-visible') && !m.oldValue?.includes('award-visible')){
                const slot=[...star.parentElement.querySelectorAll('svg')].indexOf(star)+1;
                window.medalEvents.push([slot,performance.now()]);
              }
            }
          }).observe(panel,{attributes:true,attributeFilter:['class'],attributeOldValue:true,subtree:true});
        }''')
        combo='--combo' in __import__('sys').argv
        if combo:
            await page.emulate_media(reduced_motion='reduce')
            await page.locator('.title-actions .primary').tap()
            await page.locator('#audio').tap()
            for level in range(2):
                for step in ROUTES['wins'][level]:
                    await move(page,cdp,step['pair'])
                    await expect(page.locator('#board')).to_have_attribute('data-phase',step['status'],timeout=10000)
                await page.locator(f'#counter-result [data-next="{level+1}"]').tap()
            await page.emulate_media(reduced_motion='no-preference')
            await expect(page.locator('html')).not_to_have_class('reduced')
        if combo:
            out=ROOT/'combo-capture';out.mkdir(exist_ok=True)
        start=await page.evaluate('performance.now()')
        player_finished=False
        async def shoot():
            entries=[]
            while not player_finished:
                t=await page.evaluate('performance.now()')
                name=out/f'frame-{len(entries):04}.jpg'
                await page.screenshot(path=name,type='jpeg',quality=89,scale='css')
                entries.append((name.name,(t-start)/1000))
                await asyncio.sleep(.012)
            return entries
        camera=asyncio.create_task(shoot())
        try:
            await asyncio.sleep(.30)
            if combo:
                await page.locator('#audio').tap()
                await page.evaluate('window.startGameRecorder()')
                await asyncio.sleep(.25)
                path=ROUTES['wins'][2][:2]
            else:
                await page.locator('.title-actions .primary').tap()
                await page.evaluate('window.startGameRecorder()')
                await asyncio.sleep(.25)
                path=ROUTES['wins'][0]
            for step in path:
                await move(page,cdp,step['pair'])
                await expect(page.locator('#board')).to_have_attribute('data-phase',step['status'],timeout=10000)
                await asyncio.sleep(.20)
            if combo:
                await expect(page.locator('#board-message')).to_contain_text('Pha đôi')
                await asyncio.sleep(.32)
            else:
                await expect(page.locator('#counter-result')).to_have_attribute('data-award','running')
                await expect(page.locator('#counter-result svg.earned')).to_have_count(3)
                await expect(page.locator('dialog')).to_be_hidden()
                await expect(page.locator('.stall')).to_be_hidden()
                await expect(page.locator('.counter-next')).to_be_enabled()
                await page.wait_for_function('window.medalEvents.length===3')
                medals=await page.evaluate('window.medalEvents')
                assert [i for i,t in medals]==[1,2,3] and all(73 < medals[i+1][1]-medals[i][1] < 310 for i in range(2)),medals
                await expect(page.locator('#counter-result .medal-wave')).to_be_attached()
                await expect(page.locator('#counter-result')).to_have_attribute('data-fanfare','played')
                await asyncio.sleep(.17)
                await page.screenshot(path=out/'Tram-Giai-Khat-3-Sao.png',scale='css')
                await expect(page.locator('#counter-result')).to_have_attribute('data-award','done')
                await expect(page.locator('.total-count')).to_have_text('3')
                await asyncio.sleep(.39)
                await page.locator('#counter-result [data-next="1"]').tap()
                await expect(page.locator('#board')).to_have_attribute('data-level','2')
                await expect(page.locator('#counter-result')).to_be_hidden()
                await expect(page.locator('.stall')).to_be_visible()
                await asyncio.sleep(.30)
                first=ROUTES['wins'][1][0]
                turns=int(await page.locator('#turns').inner_text())
                await move(page,cdp,first['pair'])
                await expect(page.locator('#turns')).to_have_text(str(turns-1))
                await expect(page.locator('#board')).to_have_attribute('data-phase',first['status'],timeout=10000)
                await asyncio.sleep(.38)
            assert await page.evaluate('window.buffersPlayed')>=3
            offset=(await page.evaluate('window.audioBegan')-start)/1000
            await page.evaluate('window.gameRecorder.stop()')
            await page.wait_for_function('!!window.gameAudio')
            data=await page.evaluate('window.gameAudio')
            (out/'audio.webm').write_bytes(base64.b64decode(data.split(',')[1]))
        finally:
            player_finished=True
            frames=await camera
        manifest=''
        for i,(name,t) in enumerate(frames):
            span=max(.018,(frames[i+1][1]-t) if i+1<len(frames) else .05)
            manifest+=f"file '{name}'\nduration {span}\n"
        (out/'video.ffconcat').write_text(manifest+f"file '{frames[-1][0]}'\n")
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i','video.ffconcat','-itsoffset',str(max(0,offset-frames[0][1])),'-i','audio.webm','-map','0:v','-map','1:a','-vf','fps=30,format=yuv420p','-c:v','libx264','-preset','fast','-crf','21','-c:a','aac','-b:a','112k','-movflags','+faststart',('Tram-Giai-Khat-Combo.mp4' if combo else 'Tram-Giai-Khat-3-Sao-Co-Tieng.mp4')],cwd=out,check=True)
        if combo:
            await ctx.close();await browser.close();print('Played guided combo with live audio.');return
        await page.locator('#audio').tap()
        before=await page.evaluate('window.buffersPlayed')
        for step in ROUTES['wins'][1][1:]:
            await move(page,cdp,step['pair'])
            await expect(page.locator('#board')).to_have_attribute('data-phase',step['status'],timeout=10000)
        await expect(page.locator('#counter-result .rating svg.earned')).to_have_count(2)
        await expect(page.locator('#counter-result')).to_have_attribute('data-award','running')
        await page.locator('#counter-title').tap()
        await expect(page.locator('#counter-result')).to_have_attribute('data-award','done')
        await expect(page.locator('.total-count')).to_have_text('5')
        await expect(page.locator('#counter-result .award-skip')).to_be_hidden()
        assert await page.evaluate('window.buffersPlayed')==before
        await ctx.close();await browser.close()
        print('Verified complete three-star animation, rolling campaign total, next shift, skip and mute.',flush=True)

if __name__=='__main__':
    with origin() as game_url:
        asyncio.run(run(game_url))
