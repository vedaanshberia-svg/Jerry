import tkinter as tk
import webbrowser
URL="JERRY_SITE"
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
root.after(300,lambda:webbrowser.open(URL+"/start"))
root.mainloop()
