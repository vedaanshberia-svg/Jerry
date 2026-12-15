from checks import s,httpx,asyncio
import io,zipfile,re
async def test():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=s.app),base_url=s.origin) as c:
        for name in ('login.html','Jerry.html','install.html'):
            content=(s.root/name).read_text()
            ids=re.findall(r'\sid=([a-zA-Z0-9_-]+)',content)
            assert len(ids)==len(set(ids)),name
            for asset in re.findall(r'/assets/[a-zA-Z0-9_.-]+',content):
                assert (await c.get(asset)).status_code==200,asset
        for url in ['/','/start','/install','/download']:
            r=await c.get(url)
            assert 'Continue with Google' in r.text and 'github' not in r.text.lower()
        assert (await c.get('/connect/login?next_page=https://example.org')).status_code==400
        assert (await c.get('/connect/login?next_page=/download')).status_code==303
        r=await c.get('/auth/finish?code=mock')
        assert r.headers['location']=='/download'
        assert 'Continue with Google' in (await c.get('/start')).text
        r=await c.get('/download')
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
    print('HTML references, unique IDs and desktop ZIP passed')
asyncio.run(test())
