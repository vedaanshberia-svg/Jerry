let pendingMail=null,dictating=false
const historyLines=[]
function logChat(line){
 historyLines.push(line)
 $('trail').textContent=historyLines.slice(-5).join('\n')
 if($('speakBack').checked&&window.speechSynthesis&&window.SpeechSynthesisUtterance){
 const u=new window.SpeechSynthesisUtterance(line.slice(0,450));u.lang='en-IN';window.speechSynthesis.speak(u)
 }
}
function voiceAddress(v){
 const alias=localList('aliases').find(x=>x.name===v.toLowerCase().trim())
 const addr=alias?.to||v.trim()
 return /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(addr)?addr:''
}
function mailFlow(raw){
 const s=raw.trim().replace(/[.?!]$/,'')
 if(/^cancel$/i.test(s)){pendingMail=null;return false}
 if(pendingMail&&Date.now()>pendingMail.until)pendingMail=null
 const m=s.match(/^(?:send |write |draft |compose )?(?:(?:an?|this) )?(email|invitation|invite)(?: to)?(?: (.*))?$/i)
 if(!pendingMail&&(!m||/\bsaying\b/i.test(s)))return false
 if(m){
 let rest=(m[2]||'').trim(),from=''
 rest=rest.replace(/(?:^| )(?:from|through) ([\w.+-]+@[\w.-]+\.[a-z]{2,})\b/i,(_,addr)=>{from=addr;return ''}).trim()
 const parts=rest.split(/\s+(?:about|regarding|for)\s+/i)
 pendingMail={address:voiceAddress(parts[0]),topic:parts.slice(1).join(' '),kind:m[1],from,until:Date.now()+120000}
 }else if(!pendingMail.address)pendingMail.address=voiceAddress(s)
 else if(!pendingMail.topic)pendingMail.topic=s
 const p=pendingMail
 if(!p.address||!p.topic){
 logChat(!p.address?'Who should receive it? Give a saved name or email address.':'What should the '+p.kind+' be about?')
 $('q').value='';$('q').focus();return true
 }
 pendingMail=null
 if(p.from&&![user.email,user.alternate].filter(Boolean).some(x=>x.toLowerCase()===p.from.toLowerCase())){
 logChat('That sender is not connected. Use Account to connect a second Gmail address.');return true
 }
 if(p.from)$('sender').value=p.from.toLowerCase()===user.email.toLowerCase()?user.email:user.alternate
 $('inbox').value='';$('to').value=p.address;$('via').value='Gmail';$('body').value=''
 $('subject').value=(/^inv/i.test(p.kind)?'Invitation to ':'')+p.topic.slice(0,150)
 $('intent').value='Write '+(/^inv/i.test(p.kind)?'an invitation':'an email')+' about '+p.topic
 $('hint').textContent='Review the topic and add any details before drafting.'
 go('reply')
 if(user.ai)composeMail();else $('hint').textContent='AI is not configured. Write the message below.'
 return true
}
function composeMail(){
 const topic=$('intent').value||$('subject').value
 if(!topic.trim())return $('intent').focus()
 const old=['to','subject','body','intent','sender','tone'].map(id=>$(id).value)
 authorise({kind:'compose',text:JSON.stringify({topic,style:$('tone').value,previousDraft:$('body').value})},r=>{
 if(old.some((v,i)=>v!==$(['to','subject','body','intent','sender','tone'][i]).value))return notice('Fields changed. Draft discarded.')
 $('body').value=r.draft;$('hint').textContent='Review names, dates and any placeholders before sending.';go('reply')
 })
}
function studioCommand(input){
 const t=input.trim().replace(/[.?!]$/,'')
 if(/^pause(?: jerry| automation)?$/i.test(t)){pauseAll();return true}
 if(/^(?:morning )?briefing$/i.test(t)){brief();return true}
 if(/^translate /i.test(t)){authorise({kind:'translate',text:t.slice(10)},r=>logChat(r.draft));return true}
 if(/^ask /i.test(t)){askChat(t.slice(4));return true}
 if(/^download https:\/\//i.test(t)){
 const url=t.slice(9).trim(),risk=inspectURL(url)
 if(risk.flags.length||!/\.(pdf|jpg|jpeg|png|txt|mp4)$/i.test(url))tell('Only direct HTTPS PDF, text, image or MP4 links without suspicious indicators are supported.')
 else review('Download from '+risk.host+'?',url+'\nThe browser must allow the download. File contents are unverified.',async()=>{
 const r=await fetch(url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})
 const ext=url.split('.').pop().toLowerCase()
 const allowed={pdf:'application/pdf',txt:'text/plain',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',mp4:'video/mp4'}
 if(!r.ok||r.headers.get('content-type')?.split(';')[0]!==allowed[ext])throw Error('File type or server response not supported.')
 const reader=r.body.getReader(),chunks=[];let total=0
 while(true){const part=await reader.read();if(part.done)break
 total+=part.value.byteLength;if(total>25000000){await reader.cancel();throw Error('25 MB download limit.')}chunks.push(part.value)}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(chunks));a.download='Jerry-download.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 })
 return true
 }
 return mailFlow(input)
}
function askChat(text){
 if(!text.trim())return
 if(!user.ai)return tell('Set up AI first. Help lists the available local commands.')
 authorise({kind:'ask',text},r=>{logChat(r.draft);go('q')})
}
function brief(){
 const next=reminders.filter(r=>r.at>Date.now()).sort((a,b)=>a.at-b.at)
 const count=localList('orders').filter(o=>!['Delivered','Cancelled'].includes(o.stage)).length
 logChat(next.length+' upcoming reminders • '+count+' open orders'+(next.length?'\nNext up • '+next[0].name+' at '+new Date(next[0].at).toLocaleString():''))
 go('q')
}
const topics={hours:'What are your opening hours? | What time do you open? | When are you open?',prices:'What are your prices? | Can you send your price list? | How much does it cost?',availability:'Are you available? | Are you free? | Can you talk?'}
function explainMode(){
 const mode=$('policy').value
 const send=['Trusted','Business'].includes(mode)
 $('autoFields').hidden=!send;$('trustedAddress').hidden=mode!=='Trusted'
 if(mode==='Business'&&$('topic').value==='availability')$('topic').value='hours'
 $('availability').disabled=mode==='Business'
 $('ruleHelp').textContent=mode==='Manual'?'No polling. Review each action.':mode==='Smart'?'Send eligible new Gmail question previews to OpenAI to draft only. You decide whether to send.':'Auto-send your approved text with an automation label only for these exact plain-text questions • '+topics[$('topic').value]
}
let polling=false,working=false
async function activity(){
 const data=await api('activity')
 polling=data.mode!=='Manual'
 $('live').textContent=data.mode+(polling?' • '+data.remaining+' actions left • ends '+new Date(data.until*1000).toLocaleTimeString():' • Auto-replies off here')
 $('log').textContent=data.history.map(i=>new Date(i.time*1000).toLocaleTimeString()+' · '+i.text).join('\n')||'Nothing recorded in this session.'
}
async function pauseAll(){
 polling=false
 try{const r=await api('pause',{});tell(r.message);await activity()}catch(e){tell('Pause not confirmed. '+e.message)}
}
async function pollMail(){
 if(working||!polling||dialog.open)return
 working=true
 try{
 const data=await api('poll',{})
 if(data.rows.length){
 showInbox(data,true)
 $('newMail').textContent=data.rows.length+' new previews. Open Account to review.'
 tell($('newMail').textContent)
 }
 }catch(e){$('newMail').textContent=e.message}
 finally{working=false;await activity().catch(()=>{polling=false})}
}
function startMode(){
 const mode=$('policy').value
 if(mode==='Manual')return pauseAll()
 const smart=mode==='Smart'
 const rule={kind:'rule',mode,topic:smart?'draft only':$('topic').value,sender:mode==='Trusted'?$('trustedAddress').value.trim().toLowerCase():smart?'no sending':'all eligible senders',reply:smart?'Never send':$('template').value.trim()}
 if(!rule.sender||!rule.reply)return $('newMail').textContent='Complete the sender and reply first.'
 authorise(rule,async()=>{await activity();go('studio')})
}
let recorder
async function recordClip(){
 if(recorder?.state==='recording'){recorder.stop();return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return tell('Recording unavailable in this browser.')
 review('Record up to 30 seconds?','Audio stays in this tab until you approve transcription. Tap again to stop.',async()=>{
 const stream=await navigator.mediaDevices.getUserMedia({audio:true})
 try{
 const rec=new MediaRecorder(stream),chunks=[];recorder=rec
 rec.ondataavailable=e=>chunks.push(e.data)
 rec.onstop=()=>{
 stream.getTracks().forEach(t=>t.stop());$('record').textContent='Precise dictation'
 if(dialog.open)return
 review('Send recording to OpenAI?','Transcribe in English. Edit the returned text before submitting.',async()=>{
 const r=await fetch('/speech',{method:'POST',headers:{'Content-Type':rec.mimeType.split(';')[0]},body:new Blob(chunks)})
 const d=await r.json()
 if(!r.ok)throw Error(d.detail)
 $('q').value=d.text;go('q');$('q').focus()
 })
 }
 rec.start();$('record').textContent='Stop recording';setTimeout(()=>{if(rec.state==='recording')rec.stop()},30000)
 }catch(e){stream.getTracks().forEach(t=>t.stop());throw e}
 })
}
function studioInit(){
 $('sender').append(new Option(user.email,user.email))
 if(user.alternate)$('sender').append(new Option(user.alternate,user.alternate))
 $('sender').value=user.email
 $('other').onclick=()=>review('Connect another Gmail sender?','Select a different Google account and grant send access. This does not change your primary account.',()=>location.assign('/connect/alternate'))
 $('compose').onclick=composeMail;$('compose').disabled=!user.ai
 $('vision').disabled=!user.ai
 $('vision').onclick=()=>{
 const f=$('screen').files[0]
 if(!f||f.size>3000000)return notice('Choose a JPG or PNG up to 3 MB.')
 review('Send this screenshot to OpenAI?',f.name+' • '+f.size+' bytes. Remove private details first.',async()=>{
 const r=await fetch('/vision',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:f})
 const d=await r.json()
 if(!r.ok)throw Error(d.detail)
 logChat(d.text);go('q')
 })
 }
 $('record').onclick=recordClip;$('record').disabled=!user.ai
 $('policy').onchange=$('topic').onchange=explainMode;explainMode()
 $('applyRule').onclick=startMode;$('pause').onclick=$('kill').onclick=pauseAll
 $('brief').onclick=brief
 $('ask').onclick=()=>askChat($('q').value)
 $('tone').value=localList('tone')[0]||'Balanced'
 $('rememberTone').onclick=()=>{const tone=$('tone').value;review('Remember this writing style?',tone,()=>storeList('tone',[tone]))}
 $('routine').onclick=()=>{const text=$('q').value.trim();if(text)review('Save this command on this browser?',text,()=>{storeList('routine',[text]);$('playRoutine').textContent='Run • '+text.slice(0,40)})}
 $('playRoutine').onclick=()=>{const saved=localList('routine')[0];if(saved)command(saved);else tell('Save a command first.')}
 $('clearChat').onclick=()=>{historyLines.length=0;$('trail').textContent='';pendingMail=null;$('q').value=''}
 $('undo').onclick=()=>{const old=localList('undo')[0];if(old)review('Restore the previous local reminder list?',old.length+' reminders',()=>save(old));else notice('No local reminder edits to undo.')}
 if(typeof document.addEventListener==='function'){
 document.querySelectorAll('#sky details button').forEach(b=>b.addEventListener('click',()=>b.closest('details').removeAttribute('open')))
 $('q').addEventListener('input',()=>{if(!$('q').value) $('status').textContent='Ready when you are.'})
 activity().catch(e=>$('live').textContent=e.message)
 setInterval(pollMail,60000)
 }
}
