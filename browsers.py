import threading, time, os
from checks import s,calls
from playwright.sync_api import sync_playwright
import uvicorn
sid=s.key()
proof=s.key()
s.sessions[sid]=dict(device=s.registry.register('test',proof),sub='test',email='sender@example.org',until=time.time()+300,tokens={k:('test',time.time()+300) for k in s.scopes if k!='login'})
svc=uvicorn.Server(uvicorn.Config(s.app,host='127.0.0.1',port=8765,access_log=False,log_level='error'))
thread=threading.Thread(target=svc.run,daemon=True)
thread.start()
try:
    for _ in range(100):
        if svc.started:break
        time.sleep(.05)
    assert svc.started
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH')) as browser:
            for w,h in [(320,640),(390,844),(412,915),(768,1024),(1440,900)]:
                context=browser.new_context(viewport={'width':w,'height':h},has_touch=w<1000,is_mobile=w<1000)
                page=context.new_page()
                page.set_default_timeout(3500)
                errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.goto(s.origin+'/start')
                page.locator('summary').click()
                page.select_option('#region','IN')
                assert 'Continue with Google' in page.locator('a.google').inner_text()
                context.add_cookies([dict(name=s.cookie+"device",url=s.origin,value=proof),dict(name=s.cookie,url=s.origin,value=sid)])
                page.goto(s.origin+'/Jerry.html')
                page.wait_for_selector('#connect button')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),w
                page.fill('#q','open gmail')
                page.press('#q','Enter')
                page.click('#deny')
                page.click('#read')
                page.click('#allow')
                page.click('#messages button')
                assert page.input_value('#to')=='friend@example.org'
                page.click('#ai')
                page.click('#allow')
                page.wait_for_function("document.getElementById('body').value==='Draft'")
                page.click('#yes')
                page.click('#send')
                page.click('#deny')
                assert not any(x[0].endswith('/send') for x in calls)
                page.fill('#q','remind me to read in 10 minutes')
                page.press('#q','Enter')
                page.click('#rem')
                page.click('#allow')
                assert 'read' in page.locator('#list').inner_text()
                page.click('#busy')
                page.click('#allow')
                page.wait_for_function("document.getElementById('result').textContent.startsWith('No busy')")
                assert not errors,errors
                print(w,'passed')
                context.close()
finally:
    svc.should_exit=True
    thread.join(2)
