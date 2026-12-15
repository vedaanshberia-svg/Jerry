"""Three browser registrations per verified Google subject, one shared host."""
import hashlib, os, secrets, sqlite3, time
from pathlib import Path
from fastapi import HTTPException

path=Path(os.getenv('JERRY_DB',str(Path.home()/'.jerry-devices.sqlite3')))
def digest(v):
    return hashlib.sha256(v.encode()).hexdigest()

def db():
    c=sqlite3.connect(path,timeout=4)
    c.row_factory=sqlite3.Row
    c.execute("""CREATE TABLE IF NOT EXISTS devices (
         owner TEXT, id TEXT PRIMARY KEY, proof TEXT, name TEXT, seen REAL,
         UNIQUE(owner,proof))""")
    return c

def register(sub,proof):
    owner=digest(sub)
    with db() as c:
        c.execute('BEGIN IMMEDIATE')
        row=c.execute('SELECT id FROM devices WHERE owner=? AND proof=?',(owner,digest(proof))).fetchone()
        if row:
            c.execute('UPDATE devices SET seen=? WHERE id=?',(time.time(),row['id']))
            return row['id']
        if c.execute('SELECT COUNT(*) FROM devices WHERE owner=?',(owner,)).fetchone()[0]>=3:
            raise HTTPException(409,'Three devices already registered. Remove a device in Jerry on one of those profiles first.')
        ident=secrets.token_hex(12)
        c.execute('INSERT INTO devices VALUES (?,?,?,?,?)',(owner,ident,digest(proof),'Device '+ident[:5],time.time()))
        return ident

def rows(s):
    with db() as c:
        return [dict(r) for r in c.execute('SELECT id,name,seen FROM devices WHERE owner=? ORDER BY rowid',(digest(s['sub']),))]

def valid(s,proof):
    with db() as c:
        return bool(c.execute('SELECT 1 FROM devices WHERE owner=? AND id=? AND proof=?',(digest(s['sub']),s['device'],digest(proof))).fetchone())

def change(s,mode,target,name=''):
    sql={'forget':'DELETE FROM devices','rename':'UPDATE devices SET name=?','beat':'UPDATE devices SET seen=?'}
    values={'forget':(),'rename':(name,),'beat':(time.time(),)}
    with db() as c:
        if not c.execute(sql[mode]+' WHERE owner=? AND id=?',values[mode]+(digest(s['sub']),target)).rowcount:
            raise HTTPException(404,'Device not found.')
