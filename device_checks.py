from checks import s,httpx,asyncio,urlparse,parse_qs,calls
import concurrent.futures
async def test():
    clients=[httpx.AsyncClient(transport=httpx.ASGITransport(app=s.app),base_url=s.origin,headers={'Origin':s.origin}) for _ in range(4)]
    a,b,c,d=clients
    async def login(client,status=303):
        r=await client.get('/connect/login')
        assert r.status_code==303
        r=await client.get('/auth/finish?code=mock')
        assert r.status_code==status,r.text
    async def post(client,url='devices',status=200,**kw):
        r=await client.post('/'+url,json=kw or {'mode':'beat'})
        assert r.status_code==status,r.text
        return r.json()
    for client in clients[:3]:await login(client)
    await login(d,409)
    await login(a)
    info=await post(a)
    assert len(info['entries'])==3 and sum(x['here'] for x in info['entries'])==1
    bid=next(x['id'] for x in (await post(b))['entries'] if x['here'])
    await post(b,mode='rename',name='My computer')
    assert any(x['name']=='My computer' for x in (await post(a))['entries'])
    await post(a,'handoff',400,target=bid,site='not-supported')
    await post(a,'handoff',target=bid,site='calendar')
    request=(await post(b))['incoming'][0]
    await post(c,'receive',404,id=request['id'],choice='allow')
    assert (await post(b,'receive',id=request['id'],choice='allow'))['site']=='calendar'
    await post(b,'receive',404,id=request['id'],choice='allow')
    note=dict(target=bid,name='Jerry-note.txt',content='Review this note')
    await post(a,'offer',**note)
    assert not (await post(c))['incoming']
    i=(await post(b))['incoming'][0]['id']
    await post(c,'receive',404,id=i,choice='allow')
    await post(b,'receive',id=i,choice='decline')
    await post(b,'receive',404,id=i,choice='allow')
    await post(a,'offer',**note)
    i=(await post(b))['incoming'][0]['id']
    assert (await post(b,'receive',id=i,choice='allow'))['content']==note['content']
    await post(b,'receive',404,id=i,choice='allow')
    await post(a,'offer',400,**dict(note,name='../unsafe.exe'))
    await post(a,'offer',400,**dict(note,content='My OTP'))
    with s.registry.db() as db:db.execute('update devices set seen=0 where id=?',(bid,))
    await post(a,'offer',409,**note)
    await post(a,mode='forget',target=bid)
    await post(b,status=401)
    await login(d)
    assert len((await post(d))['entries'])==3
    await post(a,'prepare',kind='ai',text='A newsletter')
    assert not any(x[0].endswith('responses') for x in calls)
    ticket=await post(a,'prepare',kind='ai',text='Newsletter')
    await post(a,'decide',id=ticket['id'],choice='decline')
    assert not any(x[0].endswith('responses') for x in calls)
    ticket=await post(a,'prepare',kind='ai',text='Newsletter')
    assert (await post(a,'decide',id=ticket['id'],choice='allow'))['draft']=='Draft'
    assert not any(x[0].endswith('/send') for x in calls)
    for client in clients:await client.aclose()
    print('Device cap, repeat sign-in, removal, stale status, note isolation and draft-only checks passed')
def register(n):
    try:
        return s.registry.register('race',str(n))
    except s.HTTPException as e:
        assert e.status_code==409
        return None
if __name__=='__main__':
    asyncio.run(test())
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
        assert sum(bool(i) for i in pool.map(register,range(100)))==3
    print('Three of 100 competing registrations admitted')
