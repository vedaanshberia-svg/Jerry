"""Create a standalone Windows test kit with an isolated offline interface."""
import zipfile,pathlib,re
root=pathlib.Path(__file__).resolve().parent
read=lambda name:(root/name).read_text(encoding='utf8')
preview=read('Jerry.html').replace('<script src="local-entry.js"></script>','').replace('<a class=shellLink href=/desktop>Desktop bubble ZIP</a>','').replace('>Download page</a>','>Download</a>').replace('/assets/','').replace('href=/install>Download','href="Read%20me.txt">Local setup')
preview=preview.replace('<link rel=manifest href=manifest.webmanifest>','')
preview=preview.replace('<header>','<header><strong>Local preview · Services disconnected</strong>')
js=read('cloud.js')
js="""async function api(path){
 if(path==='me')return {uid:'offline',email:'',apps:[],permissions:[],ai:false}
 if(path==='devices')return {entries:[],incoming:[]}
 if(path==='activity')return {mode:'Manual',history:[]}
 throw Error('This feature needs the server and a connected account.')
}
"""+js[js.index('function notice'):]
js=js.replace("'SIGNED IN • '+user.email","'OFFLINE PREVIEW'").replace('btn.disabled=user.permissions.includes(k)','btn.disabled=true').replace("$('logout').onclick=", "$('logout').disabled=true;$('logout').onclick=")
preview=preview.replace('src="cloud.js"','src="offline.js"')
preview=preview.replace('<meta charset=utf-8>',"""<meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="connect-src 'none'; object-src 'none'; form-action 'none'">""")
with zipfile.ZipFile(root.parent/'Jerry-Windows-Test.zip','w',zipfile.ZIP_DEFLATED) as z:
 for name in ['Start Jerry.cmd','start_local.py','local_apps.py','requirements-local.txt','Try Bubble.cmd','local-settings.example.toml','requirements.txt','streamlit_app.py','streamlit_setup.py','signin.py','registry.py','rules.py','server.py','bubble.pyw','Jerry.html','Download.html','icon.svg','icon192.png','icon512.png','manifest.webmanifest','SETUP.md','supabase/migrations/001_profiles.sql','licenses/iso-codes.txt','licenses/LGPL-2.1','emergency-sources.md']+[f.name for ext in ['*.js','*.css'] for f in root.glob(ext)]:
  z.write(root/name,'Jerry/'+name)
 z.writestr('Jerry/Preview.html',preview)
 z.writestr('Jerry/offline.js',js)
 z.writestr('Jerry/Read me.txt','Extract all files. Open Preview.html for the local interface. External links may open real apps. Use Start Jerry.cmd for the local server, then Try Bubble.cmd. The first run installs packages into .venv using Python. Google sign-in and the protected download need Supabase. See SETUP.md. Close the bubble using its right-click menu. Press Ctrl+C in the server window to stop.')
