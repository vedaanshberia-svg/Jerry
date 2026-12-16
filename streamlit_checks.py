"""Exercise the real Streamlit launcher on loopback without external services."""
import os, subprocess, sys, time
import httpx

origin='http://127.0.0.1:8765'
for configured in (False,True):
    env=os.environ.copy()
    env.pop('JERRY_ORIGIN',None)
    if configured:
        env.update(JERRY_ORIGIN=origin,SUPABASE_URL='https://example.supabase.co',
                   SUPABASE_PUBLISHABLE_KEY='sb_publishable_test')
    with subprocess.Popen([sys.executable,'-m','streamlit','run','streamlit_app.py',
        '--server.port=8765','--server.address=127.0.0.1','--server.headless=true',
        '--browser.gatherUsageStats=false'],env=env) as proc:
        try:
            with httpx.Client(base_url=origin,trust_env=False) as client:
                for _ in range(100):
                    assert proc.poll() is None
                    try:
                        if client.get('/_stcore/health').status_code==200:break
                    except httpx.ConnectError:pass
                    time.sleep(.1)
                else:raise TimeoutError('Streamlit did not start')
                r=client.get('/')
                print(r.status_code,r.text[:80])
                assert r.status_code==200
                if configured:
                    assert 'Download Jerry' in r.text
                    assert 'Open-Jerry.html' in client.get('/download').headers['content-disposition']
                    for path in ['/start','/Jerry.html','/desktop']:
                        assert 'Continue with Google' in client.get(path).text
                    assert client.get('/me').status_code==401
                    assert client.get('/assets/regions.js').status_code==200
                    assert client.get('/connect/login').headers['location'].startswith('https://example.supabase.co/auth/v1/authorize?')
                    assert client.get('/auth/finish').status_code==403
                else:
                    assert 'streamlit' in r.text.lower()
        finally:
            proc.terminate()
            proc.wait(timeout=10)
print('Streamlit setup and Jerry routes passed')
