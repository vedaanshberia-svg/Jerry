"""Jerry's local desktop companion. Python 3.12+, Tk."""
from pathlib import Path
import os
import platform
import shutil
import subprocess
import threading
import webbrowser
import tkinter as tk
from tkinter import messagebox

HOST = '127.0.0.1:8765'
URL = 'http://' + HOST
system = platform.system()
if system == 'Windows':
    folder = Path(os.environ['SystemRoot']) / 'System32'
    programs = {k: [str(folder / v)] for k, v in {
        'calculator':'calc.exe', 'notepad':'notepad.exe',
        'paint':'mspaint.exe', 'task manager':'Taskmgr.exe'}.items()
        if (folder / v).is_file()}
elif system == 'Darwin':
    programs = {x.lower(): ['/usr/bin/open', '-a', x] for x in
                ('Calculator', 'TextEdit', 'Notes', 'Calendar', 'Music', 'Finder')}
else:
    programs = {k:[shutil.which(v)] for k,v in {
        'calculator':'gnome-calculator','files':'nautilus',
        'text editor':'gedit','music':'rhythmbox'}.items() if shutil.which(v)}

root = tk.Tk()
root.overrideredirect(True)
root.attributes('-topmost', True)
root.attributes('-alpha', .87)
root.geometry('66x66+40+100')
orb = tk.Canvas(root, width=66, height=66, bg='#19142b', highlightthickness=0)
orb.pack()
orb.create_oval(3,3,63,63,fill='#ba91ff',outline='#ffe0bc',width=2)
orb.create_oval(12,19,54,47,fill='#211534',outline='')
for x in (25,41):
    orb.create_line(x,30,x,36,fill='white',width=5,capstyle=tk.ROUND)

import asyncio
import server
import uvicorn
from concurrent.futures import Future

async def launch(name):
    answer=Future()
    def ask():
        answer.set_result(messagebox.askyesno("Jerry","Launch "+name+"?",parent=root,default="no"))
    root.after(0,ask)
    if not await asyncio.wrap_future(answer):
        return "Declined."
    try:
        subprocess.Popen(programs[name], shell=False)
        return "Launch requested."
    except OSError:
        return "Unable to open app."

if server.origin!=URL or not server.signin.configured():
    messagebox.showerror("Jerry","Configure Supabase sign-in first. See README.md.")
    raise SystemExit
server.launcher=(programs,launch)
service=uvicorn.Server(uvicorn.Config(server.app,host="127.0.0.1",port=8765,access_log=False,log_config=None))
worker=threading.Thread(target=service.run,daemon=True)
worker.start()
def ready():
    if service.started:
        show()
    elif worker.is_alive():
        root.after(150,ready)
    else:
        messagebox.showerror("Jerry","Cannot start companion. Check port 8765.")
        root.destroy()
def show():
    webbrowser.open(URL)
def press(e):
    orb.start=(e.x_root,e.y_root,e.x,e.y)
    orb.moved=False
def move(e):
    x,y,a,b=orb.start
    if abs(e.x_root-x)+abs(e.y_root-y)>5:
        orb.moved=True
    if orb.moved:
        root.geometry('+%d+%d'%(max(0,e.x_root-a),max(0,e.y_root-b)))
menu=tk.Menu(root,tearoff=False)
menu.add_command(label='Open Jerry',command=show)
menu.add_command(label='Quit Jerry',command=root.destroy)
orb.bind('<Button-1>',press)
orb.bind('<B1-Motion>',move)
orb.bind('<ButtonRelease-1>',lambda e: None if orb.moved else show())
orb.bind('<Button-3>',lambda e: menu.tk_popup(e.x_root,e.y_root))
orb.bind('<Control-Button-1>',lambda e: menu.tk_popup(e.x_root,e.y_root))
root.after(300,ready)
root.mainloop()
service.should_exit=True
worker.join(timeout=3)
