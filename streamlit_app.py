"""Run with streamlit run streamlit_app.py from the repository root."""
import os
import streamlit as st
from starlette.middleware import Middleware
from starlette.routing import Match

# Load local settings before the FastAPI configuration is evaluated.
try:
    for name in ('JERRY_ORIGIN','SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY',
                 'JERRY_OWNER_EMAIL','GOOGLE_CLIENT_ID','GOOGLE_CLIENT_SECRET','OPENAI_API_KEY'):
        if name in st.secrets:
            os.environ[name] = str(st.secrets[name])
except FileNotFoundError:
    pass

import server

if server.origin != 'http://127.0.0.1:8765':
    raise RuntimeError('Start Jerry locally at http://127.0.0.1:8765')

if os.name == 'nt' and os.getenv('JERRY_LOCAL_APPS') == '1':
    import asyncio
    import ctypes
    import subprocess
    from pathlib import Path

    system = Path(os.environ['SystemRoot']) / 'System32'
    programs = {name: system / exe for name, exe in
                [('calculator','calc.exe'),('notepad','notepad.exe'),('paint','mspaint.exe')]
                if (system / exe).is_file()}

    async def launch(name):
        path = programs[name]
        answer = await asyncio.to_thread(ctypes.windll.user32.MessageBoxW, None,
            'Open ' + name + ' on this computer?', 'Jerry', 0x104 | 0x20)
        if answer != 6:
            return 'Declined.'
        try:
            subprocess.Popen([str(path)], shell=False)
            return 'Launch requested.'
        except OSError:
            return 'Could not start this program.'

    server.launcher = (programs,launch)


class JerryRoutes:
    """Keep Streamlit health checks and its own UI available during setup."""
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope['type'] == 'http' and os.getenv('JERRY_ORIGIN'):
            for route in server.app.routes:
                if route.matches(scope)[0] == Match.FULL:
                    return await server.app(scope, receive, send)
        return await self.app(scope, receive, send)


app = st.App('streamlit_setup.py', middleware=[Middleware(JerryRoutes)])
