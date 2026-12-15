"""Isolated API checks. Never contact providers."""
import asyncio, os, time, base64, email, random
from urllib.parse import urlparse,parse_qs
os.environ['JERRY_ORIGIN']='http://127.0.0.1:8765'
os.environ.pop('JERRY_OWNER_EMAIL',None)
import tempfile
testdir=tempfile.TemporaryDirectory()
os.environ['JERRY_DB']=os.path.join(testdir.name,'registry.sqlite3')
import server as s
import httpx
s.client=s.secret=s.ai='mock'
s.signin.base='https://mock.supabase.co'
s.signin.public='sb_publishable_mock'
async def fake_exchange(code,verifier):
    assert code=='mock' and len(verifier)>=43
    return 'test','sender@example.org',time.time()+3600
s.signin.exchange=fake_exchange
calls=[]
wrong=False
async def mock(method,url,token=None,**kw):
    calls.append((url,kw))
    if url.endswith('/token'):
        return dict(access_token='test',expires_in=3600,scope=' '.join(s.api+'auth/'+x for x in s.scopes.values()))
    if url.endswith('userinfo'):
        return dict(sub='wrong' if wrong else 'test',email_verified=True,email='wrong@example.org' if wrong else 'sender@example.org')
    if url.endswith('freeBusy'):return {'calendars':{'primary':{'busy':[]}}}
    if url.endswith('responses'):return dict(output=[dict(content=[dict(type='output_text',text='Draft')])])
    if url==s.gmail:return dict(messages=[dict(id='one')])
    if url.endswith('/one'):return dict(payload=dict(headers=[dict(name='From',value='friend@example.org')]),snippet='Hello')
    return {}
s.remote=mock
async def main():
    global wrong
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=s.app),base_url=s.origin,headers={'Origin':s.origin}) as c:
        async def post(path,d,code=200):
            r=await c.post('/'+path,json=d)
            assert r.status_code==code,(path,r.text,code)
            return r.json()
        async def connect(p,status=303):
            r=await c.get('/connect/'+p)
            if p=='login':
                assert r.headers['location'].startswith(s.signin.base+'/auth/v1/authorize?provider=google&')
                url='/auth/finish?code=mock'
                assert (await c.get(url)).status_code==status
                assert (await c.get(url)).status_code==403
                return
            state=parse_qs(urlparse(r.headers['location']).query)['state'][0]
            url='/callback?state='+state+'&code=mock'
            assert (await c.get(url)).status_code==status
            assert (await c.get(url)).status_code==403
        assert (await c.get('/me')).status_code==401
        assert (await c.get('/callback?state=x&code=y')).status_code==403
        await connect('login')
        wrong=True
        await connect('send',403)
        wrong=False
        send=dict(kind='send',to='friend@example.org',subject='Review',text='Yes')
        await post('prepare',send,403)
        for p in ('read','send','event','busy'):await connect(p)
        assert (await c.post('/prepare',json=send,headers={'origin':'https://example.org'})).status_code==403
        assert (await c.get('/me',headers={'host':'example.org'})).status_code==403
        for d in [dict(send,to='bad'),dict(send,subject='x\nBcc: hidden'),dict(send,extra='a'),{'kind':'launch','name':'unknown'},dict(kind='busy',start='2030-01-01')]:
            await post('prepare',d,400)
        for text in ['OTP','verification code','passcode','123456','UPI PIN','1 2 3 4 5 6']:
            await post('prepare',dict(send,text=text),400)
            await post('prepare',dict(kind='ai',text=text),400)
        t='2030-01-01T14:05:00+05:30'
        for action in [send,dict(kind='read'),dict(kind='ai',text='hi'),dict(kind='busy',start=t),dict(kind='event',start=t,name='Plan'),dict(kind='alert',start='2090-04-01T08:00:00+05:30',name='Reminder')]:
            before=len(calls)
            p=await post('prepare',action)
            assert p['action']==action
            await post('decide',dict(id=p['id'],choice='decline'))
            await post('decide',dict(id=p['id'],choice='allow'),409)
            assert len(calls)==before
            p=await post('prepare',action)
            approve=dict(id=p['id'],choice='allow')
            await post('decide',dict(approve,text='changed'),400)
            result=await post('decide',approve)
            await post('decide',approve,409)
            assert len(calls)>before
            if action==send:
                msg=email.message_from_bytes(base64.urlsafe_b64decode(calls[-1][1]['json']['raw']))
                assert msg['To']==send['to'] and msg.get_payload().strip()=='Yes'
            if action['kind']=='ai':assert result['draft']=='Draft'
            if action['kind']=='read':assert result['rows'][0]['sender']==send['to']
            if action['kind']=='alert':
                event=calls[-1][1]['json']
                assert event['reminders']['overrides']==[dict(method='popup',minutes=0)]
                assert event['transparency']=='transparent' and '08:05:00' in event['end']['dateTime']
            if action['kind']=='event':assert calls[-1][1]['json']['end']['dateTime'].endswith('15:05:00+05:30')
        i=(await post('prepare',send))['id']
        responses=await asyncio.gather(*[c.post('/decide',json={'id':i,'choice':'allow'}) for _ in range(30)])
        assert [r.status_code for r in responses].count(200)==1
        await post('logout',{})
        await post('prepare',send,401)
        print('OAuth, session, provider mocks, approval, 30 concurrent decisions passed')
    for i in range(10000):
        k=s.key()
        owner=str(i)
        s.tickets[k]=dict(sid=owner,until=time.time()+(-1 if i%2 else 10),action=send)
        for user in ['other'+owner,owner,owner]:
            allowed=False
            try:
                s.consume(user,k)
                allowed=True
            except s.HTTPException as e:
                assert e.status_code==409
            assert allowed==(user==owner and i%2==0 and user!=last if user==owner else False)
            last=user
        s.tickets.pop(k,None)
    print('10000 approval sequences passed')
if __name__=='__main__':asyncio.run(main())
