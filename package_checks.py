from checks import s,httpx,asyncio
import io,zipfile,re
async def test():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=s.app),base_url=s.origin) as c:
        for name in ('Download.html','Jerry.html'):
            content=(s.root/name).read_text(encoding='utf-8')
            ids=re.findall(r'\sid=([a-zA-Z0-9_-]+)',content)
            assert len(ids)==len(set(ids)),name
            for asset in re.findall(r'/assets/[a-zA-Z0-9_.-]+',content):
                assert (await c.get(asset)).status_code==200,asset
        from urllib.parse import unquote
        for url in ['/','/install','/Download.html']:
            page=(await c.get(url)).text
            assert 'download="Open-Jerry.html" href="/download"' in page
            assert 'href="/start"' in page
            for asset in re.findall(r'/assets/[a-zA-Z0-9_.-]+',page):
                assert (await c.get(asset)).status_code==200
        shortcut=await c.get('/download')
        assert shortcut.headers['content-disposition']=='attachment; filename="Open-Jerry.html"'
        assert s.origin+'/start' in shortcut.text and 'sb_publishable' not in shortcut.text
        standalone=(s.root/'Download.html').read_text(encoding='utf-8')
        assert unquote(standalone.split('data:text/html;charset=utf-8,')[1].split('"')[0])==shortcut.text
        for url in ['/start','/Jerry.html','/desktop']:
            r=await c.get(url)
            assert 'Continue with Google' in r.text and 'github' not in r.text.lower()
        assert (await c.get('/connect/login?next_page=https://example.org')).status_code==400
        assert (await c.get('/connect/login')).status_code==303
        r=await c.get('/auth/finish?code=mock')
        assert r.headers['location']=='/Jerry.html'
        assert 'id=q ' in (await c.get('/Jerry.html')).text
        assert (await c.get('/local-entry.js')).status_code==200
        assert 'Continue with Google' in (await c.get('/start')).text
        launched=[]
        async def launch(name):
            launched.append(name)
            return 'Launch requested.'
        s.launcher=({'calculator':True},launch)
        async def post(url,data):
            return await c.post(url,json=data,headers={'Origin':s.origin})
        assert (await post('/prepare',{'kind':'launch','name':'unknown'})).status_code==400
        for choice in ('decline','allow'):
            ticket=(await post('/prepare',{'kind':'launch','name':'calculator'})).json()
            payload={'id':ticket['id'],'choice':choice}
            assert (await post('/decide',payload)).status_code==200
            assert (await post('/decide',payload)).status_code==409
            assert len(launched)==int(choice=='allow')
        r=await c.get('/desktop')
        assert r.status_code==200
        with zipfile.ZipFile(io.BytesIO(r.content)) as z:
            assert z.testzip() is None
            assert set(z.namelist())=={'Jerry/Open-Jerry.html','Jerry/Jerry.pyw','Jerry/README.txt'}
            for name in z.namelist():
                assert b'sb_publishable_' not in z.read(name)
            assert (s.origin+'/start').encode() in z.read('Jerry/Open-Jerry.html')
            compile(z.read('Jerry/Jerry.pyw'),'launcher','exec')
            assert not any(x.endswith(('.sqlite3','.env','.tmp')) for x in z.namelist())
        assert (await c.get('/assets/server.py')).status_code==404
        assert (await c.post('/logout',json={},headers={'origin':s.origin})).status_code==200
        assert 'Continue with Google' in (await c.get('/Jerry.html')).text
        assert (await c.get('/me')).status_code==401
    print('HTML download, sign-in, chat, logout, assets and bubble ZIP passed')
asyncio.run(test())
