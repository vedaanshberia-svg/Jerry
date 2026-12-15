
const $=id=>document.getElementById(id), dialog=document.querySelector('dialog'), enc=encodeURIComponent
const desktop=location.hostname==='127.0.0.1' && location.port==='8765'
const tell=s=>$('status').textContent=s
const go=id=>$(id).scrollIntoView({block:'center'})
$('mode').textContent=desktop?'DESKTOP COMPANION':'BROWSER MODE'
let onDecline=null
function review(title,detail,run,label='Allow once',reject=null){
 if(dialog.open)return
 onDecline=reject
 $('bubble').dataset.state='review'
 $('title').textContent=title
 $('detail').textContent=detail
 $('allow').textContent=label
 $('allow').onclick=async()=>{
  onDecline=null
  dialog.close()
  $('allow').onclick=null
  $('bubble').dataset.state='thinking'
  try{await run()}catch(e){tell(e.message);go('q')}finally{if(!dialog.open)$('bubble').dataset.state='done'}
 }
 dialog.showModal()
}
function cancel(){$('bubble').dataset.state='idle';const reject=onDecline;onDecline=null;dialog.close();reject?.();$('allow').onclick=null;tell('Declined. Nothing was sent or changed.')}
$('deny').onclick=cancel
dialog.oncancel=cancel
function link(title,url,summary=''){
 const risk=inspectURL(url)
 if(risk.flags.length)return review('Suspicious link blocked',risk.host+' • '+risk.flags.join(' • '),()=>{},'Close')
 review(title,'Destination • '+risk.host+'\n'+summary+'\n\n'+url,()=>{
 let w=window.open('about:blank','_blank')
 if(!w)throw Error('Pop-up blocked. Allow pop-ups and retry.')
 w.opener=null;w.location.replace(url);tell('Requested a new tab. Check the destination to finish.')
 },'Allow & open')
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))
document.querySelectorAll('[data-fill]').forEach(b=>b.onclick=()=>{$('q').value=b.dataset.fill;$('q').focus()})
const sites={gmail:'mail.google.com',calendar:'calendar.google.com',drive:'drive.google.com',maps:'maps.google.com',spotify:'open.spotify.com',whatsapp:'web.whatsapp.com',youtube:'youtube.com',google:'google.com'}
let apps=[]
$('saveName').onclick=saveName
function command(raw){
 if(dialog.open)return
 if(voiceActions(raw))return
 raw=raw.trim().replace(/^(?:hey )?jerry[,\s]+/i,'')
 const s=raw.trim().replace(/[.?!]$/,'')
 if(/^(read|check|show)( my)? (inbox|emails|gmail)$/i.test(s))return $('read').click()
 if(/^(?:show (?:my )?devices|devices|is (?:my )?(?:computer|laptop|desktop) (?:switched )?on|switch (?:my )?computer on)$/i.test(s)){go('devices');return refreshDevices()}
 if(/^(orders|deliveries|track order)$/i.test(s))return go('orders')
 if(/^draft( a)? reply$/i.test(s))return go('reply')
 if(/^check( my)? calendar$/i.test(s))return go('agenda')
 let m=s.match(/^open (.+)$/i)
 if(m){
 const name=m[1].trim().toLowerCase()
 if(apps.includes(name))return authorise({kind:'launch',name})
 if(Object.hasOwn(sites,name))return link('Open '+name+'?','https://'+sites[name])
 if(/^(https:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/[^\s\\]*)?$/i.test(m[1]))return link('Open website?',new URL(/^https:/i.test(m[1])?m[1]:'https://'+m[1]).href)
 }
 if(m=s.match(/^(play|search(?: for)?|directions to|download|install) (.+)$/i)){
 const v=enc(m[2]),k=m[1].toLowerCase()
 const store=/Android/i.test(navigator.userAgent)?'https://play.google.com/store/search?c=apps&q=':/Mac|iPhone|iPad/.test(navigator.userAgent)?'https://apps.apple.com/us/search?term=':'https://apps.microsoft.com/search?query='
 return link('Open search results?',(k==='play'?'https://open.spotify.com/search/':k==='directions to'?'https://www.google.com/maps/dir/?api=1&destination=':k.startsWith('search')?'https://www.google.com/search?q=':store)+v,m[2])
 }
 if(m=s.match(/^note (.+)$/i))return review('Download Jerry-note.txt?',m[1],()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([m[1]],{type:'text/plain'}));a.download='Jerry-note.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 })
 if(/^reply$/i.test(s))return go('reply')
 if(user?.ai)return askChat(s);tell('I can’t perform that command. See Help for available actions.')
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();command($('q').value)}
$('when').step=1
let reminders=[]
function save(next){storeList("undo",[reminders]);localStorage.setItem("agenda-"+user.uid,JSON.stringify(next));reminders=next;render()}
function render(){
 $('list').replaceChildren()
 for(const item of reminders){
 const el=document.createElement('article'),b=document.createElement('button')
 el.textContent=(item.at<=Date.now()?'Due • ':'')+new Date(item.at).toLocaleString()+' — '+item.name
 b.textContent='Remove';b.onclick=()=>review('Remove reminder?',el.firstChild.textContent,()=>save(reminders.filter(x=>x!==item)))
 el.append(b);$('list').append(el)
 }
}
render()
const seen=new Set()
setInterval(()=>{
 if(dialog.open)return
 const r=reminders.find(x=>x.at<=Date.now()&&!seen.has(x))
 if(r){seen.add(r);render();review('Reminder due',r.name,()=>save(reminders.filter(x=>x!==r)),'Mark done')}
},1000)
function agenda(type){
 const at=+new Date($('when').value),name=$('what').value.trim()
 if(!at)return $('when').focus()
 if(type==='local'){
 const hits=reminders.filter(x=>x.at>=at&&x.at<at+3600000)
 return review('Local reminders only', (hits.map(x=>x.name).join('\n')||'No local reminders in this hour.')+'\nUse Check Google for live availability.',()=>{},'Close')
 }
 if(!name)return $('what').focus()
 const summary=name+'\n'+new Date(at).toLocaleString()
 if(type==='rem'){
 if(at<=Date.now())return review('Choose a future time',summary,()=>{},'Close')
 return review('Save on this device?',summary,()=>save([...reminders,{name,at}].sort((a,b)=>a.at-b.at)))
 }
 const stamp=t=>new Date(t).toISOString().replace(/[-:]|\.\d{3}/g,'')
 link('Create calendar draft?','https://calendar.google.com/calendar/render?action=TEMPLATE&text='+enc(name)+'&dates='+stamp(at)+'/'+stamp(at+3600000),summary+' • 1 hour')
}
for(const type of ['cal','rem','local'])$(type).onclick=()=>agenda(type)
$('analyse').onclick=()=>{
 checkMessage();const s=$('inbox').value.trim()
 $('hint').textContent=!s?'Paste a message first.':/dear (all|parents|students)|circular|announcement|no.reply|school notice/i.test(s)?'Likely a group notice. No reply suggested.':/free|available/i.test(s)?'Check your calendar before committing.':/\?/.test(s)?'Question detected. Choose a response or write your own.':'Review the message and decide whether to reply.'
}
$('inbox').oninput=()=>{$('intent').value=$('subject').value='';$('body').value=$('to').value=$('hint').textContent='';checkMessage()}
$('yes').onclick=()=>$('body').value='Yes.'
$('no').onclick=()=>$('body').value='No, thanks.'
$('skip').onclick=()=>{$('body').value='';$('hint').textContent='Declined. Nothing sent.'}
$('draft').onclick=()=>{
 const to=$('to').value.trim(),msg=$('body').value.trim(),gmail=['Gmail','Email app'].includes($('via').value)
 if(isCode(msg))return $('warnings').textContent='Remove sensitive codes before sharing.'
 if(!msg)return $('body').focus()
 if(!(gmail?/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i:/^\+?[1-9]\d{6,14}$/).test(to))return $('hint').textContent='Check the recipient address or number.'
 if($('via').value==='Email app'){
 const subject=$('subject').value.replace(/[\r\n]/g,' ')
 if(isCode(subject))return $('warnings').textContent='Check the subject for sensitive codes.'
 return review('Open your email app?',to+'\\n'+subject+'\\n'+msg+'\\nReview and send there.',()=>location.assign('mailto:'+to+'?subject='+enc(subject)+'&body='+enc(msg)),'Allow & open')
 }
 if($('via').value==='SMS')return smsDraft(to,msg)
 link('Open '+$('via').value+' draft?',gmail?'https://mail.google.com/mail/?view=cm&fs=1&to='+enc(to)+'&body='+enc(msg):'https://wa.me/'+to.replace('+','')+'?text='+enc(msg),to+'\n'+msg+'\nDraft text may appear in browser history. Send manually.')
}
function voice(){
 go('q')
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech)return tell('Voice unavailable here. Type your command instead.')
 review('Use the microphone once?','Your browser may process audio online. Review the proposed action before allowing it.',()=>{
 const r=new Speech();r.lang='en-IN';r.onresult=e=>{$('q').value=e.results[0][0].transcript;tell('Review the action before allowing it.');command($('q').value)}
 r.onerror=()=>tell('Voice unavailable. Check microphone permission or type.')
 r.onstart=()=>{$('bubble').dataset.state='listening';tell('Listening…')};r.onend=()=>{if(!dialog.open)$('bubble').dataset.state='idle';if($('status').textContent==='Listening…')tell('No speech detected.')}
 r.start()
 })
}
$('mic').onclick=$('face').onclick=voice
const b=$('bubble')
let drag,moved=false
function place(x,y){b.style.left=Math.max(0,Math.min(innerWidth-58,x))+'px';b.style.top=Math.max(0,Math.min(innerHeight-58,y))+'px'}
b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,b.offsetLeft,b.offsetTop];moved=false}
b.onpointermove=e=>{if(!drag)return;const x=e.clientX-drag[0],y=e.clientY-drag[1];if(Math.hypot(x,y)>5)moved=true;if(moved)place(drag[2]+x,drag[3]+y)}
b.onpointerup=b.onpointercancel=()=>drag=null
b.onclick=e=>{if(!moved||!e.detail){go('q');$('q').focus();tell('Type here or tap the microphone to speak.')}}
const c=document.querySelector('canvas'),ctx=c.getContext('2d')
function draw(){
 const w=c.width=c.clientWidth,h=c.height=c.clientHeight,y=matchMedia('(prefers-reduced-motion: reduce)').matches?0:scrollY
 for(let i=0;i<170;i++){ctx.fillStyle='#ffeaff88';ctx.fillRect(i*187.21%w,(i*i*71.33+y*.16)%h,1.4,1.4)}
 for(let i=0;i<78;i++){
 ctx.beginPath()
 for(let x=0;x<=w;x+=3){
 const u=x/w
 ctx.lineTo(x,h*(.68+.18*Math.sin(u*5-.9+i*.013)+.13*Math.sin(u*8+1+i*.025))+i*2+y*(.27-i*.003))
 }
 ctx.strokeStyle='hsla('+(253+i*1.05)+',95%,76%,.32)';ctx.stroke()
 }
}
draw();let frame
onscroll=()=>{if(scrollY<c.height&&!frame)frame=requestAnimationFrame(()=>{draw();frame=null})}
onresize=()=>{place(b.offsetLeft,b.offsetTop);draw()}
