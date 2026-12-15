"""Run without a Supabase project. Every HTTP response is synthetic."""
import asyncio, base64, hashlib, json, secrets, time
from urllib.parse import parse_qs, urlparse
from unittest.mock import patch
import httpx
import signin as auth

async def test():
    auth.base='https://project.supabase.co'
    auth.public='sb_publishable_test'
    assert auth.configured()
    for _ in range(1000):
        verifier=secrets.token_urlsafe(32)
        url=auth.authorize('https://jerry.example.org',verifier)
        q=parse_qs(urlparse(url).query)
        assert q['provider']==['google'] and q['redirect_to']==['https://jerry.example.org/auth/finish']
        assert verifier not in url and auth.public not in url
        assert base64.urlsafe_b64decode(q['code_challenge'][0]+'=')==hashlib.sha256(verifier.encode()).digest()
    real=httpx.AsyncClient
    def provider(req):
        assert req.headers['apikey']==auth.public
        if req.url.path=='/auth/v1/token':
            assert req.url.params['grant_type']=='pkce'
            assert json.loads(req.content)==dict(auth_code='code',code_verifier=verifier)
            if case=='rejected':return httpx.Response(400)
            return httpx.Response(200,json=dict(user=dict(id='a'),access_token='token',expires_at=time.time()+(-1 if case=='expired' else 3600)))
        assert req.url.path=='/auth/v1/user' and req.headers['authorization']=='Bearer token'
        return httpx.Response(200,json=dict(id='b' if case=='mismatch' else 'a',email='A@example.org',
            email_confirmed_at=None if case=='unconfirmed' else 'today',
            app_metadata=dict(provider='email' if case=='email' else 'google')))
    with patch.object(httpx,'AsyncClient',lambda **kw:real(transport=httpx.MockTransport(provider),**kw)):
        for case in ['ok','email','expired','mismatch','unconfirmed','rejected']:
            try:
                user=await auth.exchange('code',verifier)
                assert case=='ok' and user[:2]==('a','a@example.org')
            except auth.HTTPException as e:
                assert case!='ok' and e.status_code in [401,403]
    print('1000 PKCE challenges and six mocked Supabase exchanges passed.')
asyncio.run(test())
