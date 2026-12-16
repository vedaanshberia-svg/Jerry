"""Local Windows entry point. Run the same server on loopback without a UI framework."""
import os
import socket
import subprocess
import sys
import threading
import time
import webbrowser
from pathlib import Path
from http.client import HTTPConnection, HTTPException

ROOT = Path(__file__).resolve().parent
HOST, PORT = '127.0.0.1', 8765
URL = f'http://{HOST}:{PORT}'


def ready():
    connection = HTTPConnection(HOST, PORT, timeout=1)
    try:
        connection.request('GET', '/start')
        response = connection.getresponse()
        return response.status == 200 and b'Sign in to Jerry' in response.read(65536)
    except (OSError, HTTPException):
        return False
    finally:
        connection.close()


def open_jerry():
    print('Jerry is ready. Open', URL, 'and keep this window open.', flush=True)
    if '--no-browser' not in sys.argv:
        webbrowser.open(URL)


def wait_until_ready():
    for _ in range(120):
        if ready():
            open_jerry()
            return
        time.sleep(.25)
    print('Jerry did not respond. Check for startup errors in this window.')


def bootstrap():
    python = ROOT / '.venv' / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')
    if not python.exists():
        print('Creating the Jerry Python environment...')
        subprocess.run([sys.executable, '-m', 'venv', '.venv'], check=True)
    requirements = (ROOT / 'requirements-local.txt').read_text().splitlines()
    probe = "from importlib.metadata import version;import fastapi,uvicorn,httpx;import sys;sys.exit(any(version(n)!=v for n,v in (x.split('==') for x in sys.argv[1:])))"
    if subprocess.run([python, '-c', probe, *requirements], stderr=subprocess.DEVNULL).returncode:
        print('Installing local server packages. The first run needs internet.')
        subprocess.run([python, '-m', 'pip', 'install', '-r', 'requirements-local.txt'], check=True)
    return subprocess.call([python, '-u', __file__, '--serve', *sys.argv[1:]])


def serve():
    import tomllib
    import uvicorn
    config = ROOT / '.streamlit' / 'secrets.toml'
    config.parent.mkdir(exist_ok=True)
    if not config.exists():
        config.write_bytes((ROOT / 'local-settings.example.toml').read_bytes())
    try:
        values = tomllib.loads(config.read_text(encoding='utf-8-sig'))
    except tomllib.TOMLDecodeError:
        raise SystemExit('Invalid .streamlit/secrets.toml. Check the quotation marks using local-settings.example.toml.')
    for key in ('SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','GOOGLE_CLIENT_ID',
                'GOOGLE_CLIENT_SECRET','OPENAI_API_KEY','JERRY_OWNER_EMAIL'):
        if key in values:
            os.environ[key] = str(values[key])
    os.environ.update(JERRY_ORIGIN=URL, JERRY_LOCAL_APPS='1')
    import server
    import local_apps
    if not server.signin.configured():
        print('Google sign-in needs configuration. See SETUP.md. The download page is available.')
    threading.Thread(target=wait_until_ready,daemon=True).start()
    uvicorn.run(server.app, host=HOST, port=PORT, access_log=False, proxy_headers=False)
    return 0


def main():
    os.chdir(ROOT)
    if sys.version_info < (3,11):
        raise SystemExit('Use Python 3.12 with pip. This Python version is too old.')
    if ready():
        open_jerry()
        return 0
    with socket.socket() as test:
        if os.name == 'nt':
            test.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        else:
            test.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            test.bind((HOST, PORT))
        except OSError:
            raise SystemExit('Port 8765 is unavailable. Close any old Jerry server window and retry. Do not close unrelated programs.')
    try:
        return serve() if '--serve' in sys.argv else bootstrap()
    except subprocess.CalledProcessError:
        raise SystemExit('Python setup failed. Check your internet connection and the installation error above.')
    except OSError as exc:
        raise SystemExit('Check that the entire ZIP is extracted into a writable folder. '+str(exc))


if __name__ == '__main__':
    sys.exit(main())
