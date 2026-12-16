"""Local startup, restart and port-conflict checks, without a browser or real accounts."""
import socket, subprocess, sys, tempfile, time, shutil, os, urllib.request
from pathlib import Path
import start_local as local

with tempfile.TemporaryDirectory(prefix='Jerry test ') as folder:
    for pattern in ('*.py','*.html','*.js','*.css','*.svg','*.toml','*.txt'):
        for f in Path('.').glob(pattern):
            shutil.copy(f,folder)
    cmd=[sys.executable,'-u','start_local.py','--serve','--no-browser']
    env=dict(os.environ,JERRY_DB=str(Path(folder)/'db.sqlite3'))
    def check():
        return subprocess.run(cmd,cwd=folder,env=env,timeout=10,capture_output=True,text=True)
    with socket.socket() as busy:
        busy.bind((local.HOST,local.PORT))
        result=check()
        assert result.returncode and 'Port 8765 is unavailable' in result.stderr,result
    proc=subprocess.Popen(cmd,cwd=folder,env=env,stdout=subprocess.PIPE,text=True)
    try:
        for _ in range(100):
            if local.ready():break
            assert proc.poll() is None
            time.sleep(.1)
        assert local.ready()
        again=check()
        assert again.returncode==0 and 'Jerry is ready' in again.stdout
        with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(local.URL+'/download',timeout=4) as r:
            html=r.read().decode()
            assert 'Try again' in html and 'http-equiv="refresh"' not in html
            assert '/assets/icon.svg' in html and '/start' in html
    finally:
        proc.terminate()
        proc.wait(timeout=8)
    assert not local.ready()
    print('Local startup, repeated launch, busy port, downloaded shortcut and shutdown passed.')
