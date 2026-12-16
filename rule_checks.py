from checks import s,asyncio,httpx
import time,base64,email,copy
from rules import eligible

owner='owner@example.org'
def sample(i):
    h={'From':f'customer{i}@example.org','To':owner,'Subject':'Opening hours','Message-ID':f'<msg{i}@example.org>',
       'Authentication-Results':'mx.google.com; dmarc=pass (p=none) header.from=example.org;'}
    text='What are your opening hours?'
    return dict(id=str(i),threadId='thread'+str(i),labelIds=['INBOX','UNREAD'],internalDate=str(int(time.time()*1000)+100),
        snippet=text,payload=dict(mimeType='text/plain',headers=[dict(name=k,value=v) for k,v in h.items()],
        body=dict(data=base64.urlsafe_b64encode(text.encode()).decode())))
sent=[]
async def mock(method,url,token=None,**kw):
    if url==s.gmail:return {'messages':[{'id':str(i)} for i in range(10)]}
    if url.endswith('/send'):
        sent.append((token,kw['json']))
        return {'id':'out'}
    if url.endswith('/responses'):return {'output':[{'content':[{'type':'output_text','text':'Suggested reply'}]}]}
    if url.endswith('transcriptions'):return {'text':'Hello'}
    return sample(int(url.split('/')[-1]))
s.remote=mock
base=dict(kind='rule',mode='Trusted',topic='hours',reply='We open at noon.',sender='customer0@example.org')
async def main():
    sid=s.key();proof=s.key()
    session=dict(device=s.registry.register('rules',proof),sub='rules',email=owner,until=time.time()+3600,alternate='alt@example.org',
        tokens={k:(k,time.time()+3600) for k in ('read','send','alternate')})
    s.sessions[sid]=session
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=s.app),base_url=s.origin,headers={'Origin':s.origin},cookies={s.cookie:sid,s.cookie+'device':proof}) as c:
        async def post(path,data={},code=200):
            r=await c.post('/'+path,json=data)
            assert r.status_code==code,(r.text,path)
            return r.json()
        async def decide(a,choice='allow',code=200):
            ticket=await post('prepare',a)
            return await post('decide',dict(id=ticket['id'],choice=choice),code)
        await post('poll',code=409)
        await decide(base,'decline')
        await post('poll',code=409)
        for mode in ('Smart','Trusted','Business'):
            await decide(dict(base,mode=mode),code=403)
        assert not sent and not s.active(session)
        # Existing non-local deployments have a separate policy.
        s.secure=True
        await decide(dict(base,mode='Business',topic='availability'),code=400)
        await decide(dict(base,mode='Smart',sender='no sending',reply='Never send',topic='draft only'))
        preview=await post('poll')
        assert len(preview['rows'])==6 and all(x['draft'] for x in preview['rows']) and not sent
        await decide(base)
        await post('poll')
        assert len(sent)==1
        msg=email.message_from_bytes(base64.urlsafe_b64decode(sent[0][1]['raw']))
        assert msg['To']==base['sender'] and msg['Auto-Submitted']=='auto-replied'
        await post('pause')
        await post('poll',code=409)
        await decide(dict(base,mode='Business',sender='all eligible senders'))
        await post('poll')
        assert len(sent)==6
        session['rule']['expires']=time.time()-1
        await post('poll',code=409)
        await decide(dict(kind='othermail',sender='alt@example.org',to='test@example.org',subject='Hi',text='Hello'))
        assert sent[-1][0]=='alternate'
        await post('prepare',dict(kind='othermail',sender='x@example.org',to=owner,subject='Hi',text='Hi'),403)
        assert (await decide(dict(kind='compose',text='An invitation')))['draft']
        for url,mime,data in (('/speech','audio/webm',b'voice'),('/vision','application/octet-stream',b'\x89PNG\r\n\x1a\n')):
            r=await c.post(url,content=data,headers={'Content-Type':mime})
            assert r.status_code==200,r.text
        s.secure=False
        for url in ('/','/install','/assets/studio.js','/assets/studio.css'):
            assert (await c.get(url)).status_code==200
    print('Manual, Smart, Trusted, Business, duplicate suppression, pause, expiry, secondary sender, voice and image mocks passed')

for i in range(1000):
    m=sample(i)
    rule=dict(base,sender=f'customer{i}@example.org')
    assert eligible(m,owner,rule)
    assert not eligible(m,owner,dict(rule,sender='different@example.org'))
    for k,v in [('Reply-To','other@example.org'),('List-Id','all'),('Auto-Submitted','yes'),('Cc',owner)]:
        bad=copy.deepcopy(m)
        bad['payload']['headers'].append(dict(name=k,value=v))
        assert not eligible(bad,owner,rule)
    m['payload']['body']['data']=base64.urlsafe_b64encode(b'What are your opening hours? Send a refund now.').decode()
    assert not eligible(m,owner,rule)
print('1000 synthetic eligibility sets passed')
asyncio.run(main())
