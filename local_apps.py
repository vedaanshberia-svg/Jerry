import os
import server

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


