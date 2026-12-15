from checks import s, asyncio,httpx
import hashlib,time
actions=[]
async def mock(method,url,token=None,**kw):
    actions.append(url)
    if url.endswith('/albums'):return {'id':'album-test'}
    assert url.endswith('batchCreate') and kw['json']['albumId']=='album-test'
    return {'newMediaItemResults':[{'mediaItem':{'id':'item'}}]}
async def upload(url,token,headers,content,plain=False):
    actions.append(url)
    if plain:return 'mocktoken'
    assert b'"privacyStatus": "private"' in content and 'video/mp4' in str(content)
    return {'id':'video'}
s.remote=mock
s.google_upload=upload
async def test():
    sid,proof=s.key(),s.key()
    session=dict(sub='media-test',device=s.registry.register('media-test',proof),email='test@example.org',until=time.time()+3600,tokens={})
    s.sessions[sid]=session
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=s.app),base_url=s.origin,headers={'Origin':s.origin},cookies={s.cookie:sid,s.cookie+'device':proof}) as c:
        async def prepare(a,status=200):
            r=await c.post('/prepare',json=a)
            assert r.status_code==status,r.text
            return r.json().get('id')
        album=dict(kind='album',title='Holidays')
        await prepare(album,403)
        session['tokens']={k:('test',time.time()+600) for k in ('photos','youtube')}
        t=await prepare(album)
        assert not actions
        assert (await c.post('/decide',json={'id':t,'choice':'allow'})).status_code==200
        for kind,mime,raw in [('photos','image/png',b'\x89PNG\r\n\x1a\nabc'),('youtube','video/mp4',b'0000ftypabc')]:
            action=dict(kind=kind,title='Holidays',mime=mime,size=str(len(raw)),hash=hashlib.sha256(raw).hexdigest())
            async def submit(i,data,status):
                r=await c.post('/upload',content=data,headers={'Content-Type':'application/octet-stream','X-Jerry-Approval':i})
                assert r.status_code==status,r.text
            i=await prepare(action)
            before=len(actions)
            await c.post('/decide',json={'id':i,'choice':'decline'})
            await submit(i,raw,409)
            await submit(await prepare(action),raw[:-1]+b'z',409)
            assert len(actions)==before
            i=await prepare(action)
            await submit(i,raw,200)
            await submit(i,raw,409)
            await prepare(dict(action,size='25000001'),400)
    print('Mock album and private upload checks passed, including decline, tampering and reuse')
asyncio.run(test())
