async function api(path,data){
 const r=await fetch('/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
 if(r.status===401)location.replace('/')
 const j=await r.json()
 if(!r.ok)throw Error(j.detail||'Request failed')
 return j
}
function notice(s){$('result').textContent=s;go('result')}
async function authorise(action,done){
 try{
 if(['ai','send'].includes(action.kind)&&isCode(action.text+' '+(action.subject||'')))return notice('Possible verification code or sensitive number. Remove it first.')
 const p=await api('prepare',action)
 const titles={ask:'Ask OpenAI this question?',translate:'Send this text for translation?',compose:'Send the topic to OpenAI for a draft?',othermail:'Send from the selected account?',rule:'Activate these permissions?',album:'Create this Google Photos album?',read:'Read five Gmail previews?',send:'Send this email now?',busy:'Check one hour?',event:'Add one-hour event?',alert:'Create a five-minute Google Calendar reminder with a popup at the start?',ai:'Do you want to draft a reply?',launch:'Open local app?'}
 const decide=choice=>api('decide',{id:p.id,choice})
 const detail=Object.entries(p.action).filter(([k])=>k!=='kind').map(([k,v])=>k+' • '+(k==='start'?new Date(v).toLocaleString():v)).join('\n')
 if(dialog.open){await decide('decline');return}
 const flags=['send','othermail'].includes(action.kind)?scan($('inbox').value+' '+action.to+' '+action.text):[]
 const caution=['send','othermail'].includes(action.kind)?((localList('contacts').includes(action.to.toLowerCase())?'Saved contact.':'Unknown recipient.')+' Identity unverified. '+flags.join(' • ')+'\n'):''
 const warning=action.kind==='ai'?'Only the text below goes to OpenAI. Nothing will be sent to the recipient.\n'+$('hint').textContent+'\n':''
 const auto=['send','othermail'].includes(action.kind)?messageType({sender:action.to,subject:action.subject,snippet:$('inbox').value}):''
 const ruleText=action.kind==='rule'?(action.mode==='Smart'?'Read new unread Gmail. Send eligible previews to OpenAI for drafts only.':'Read new unread Gmail. Automatically email the exact reply below with an automated label. One per sender per 24 hours. '+topics[action.topic])+'\nUp to 6 actions or 30 minutes. Pause stops future actions.\n':''
 review(titles[action.kind],ruleText+(auto?auto+'\n':'')+warning+caution+(action.kind==='othermail'?action.sender:user.email)+'\n'+detail+'\n\nExpires in two minutes.',async()=>{
 const result=await decide('allow')
 if(done)await done(result);else notice(result.message)
 },['send','othermail'].includes(action.kind)?'Allow & send':action.kind==='ai'?'Yes, draft':'Allow once',()=>decide('decline').catch(()=>{}))
 }catch(e){notice(e.message)}
}
function showInbox(data,append=false){
 const box=$('messages');if(!append)box.replaceChildren()
 for(const m of data.rows){
 const el=document.createElement('article'),btn=document.createElement('button')
 if(m.hidden||isCode(m.snippet+' '+m.subject)){el.textContent='Possible sensitive code hidden. Review in Gmail.';box.append(el);continue}
 el.textContent=(scan(m.sender+' '+m.subject+' '+m.snippet).length?'⚠ Review carefully • ':'')+m.sender+' — '+m.subject+' • '+m.snippet
 const category=m.sent?'Automatic reply submitted.':messageType(m)
 if(category)el.textContent=category+' '+el.textContent
 btn.textContent=m.draft?'Edit draft':'Review'
 btn.onclick=()=>{
 $('inbox').value=m.snippet;$('body').value=m.draft||'';$('sender').value=user.email;$('to').value=m.sender;$('subject').value='Re: '+m.subject
 $('via').value='Gmail';$('analyse').click()
 if(shipment(m.subject+' '+m.snippet))$('warnings').textContent+=' • Possible delivery update. Check with your merchant.'
 $('intent').value=''
 $('hint').textContent=category||$('hint').textContent
 go('reply')
 }
 el.append(btn)
 if(user.ai&&!m.sent&&!m.draft){
 const ask=document.createElement('button');ask.textContent='Reply?';ask.onclick=()=>{btn.click();$('ai').click()};el.append(ask)
 }
 const stage=shipment(m.subject+' '+m.snippet)
 if(stage){
 const update=document.createElement('button')
 update.textContent='Review delivery • '+stage
 update.onclick=()=>{$('stage').value=stage;$('orderName').value='';$('eta').value='';$('orderNote').textContent='Unverified suggestion from '+m.sender+' • '+m.subject+'. Check with the seller. Enter the same nickname to update an existing order.';go('orders')}
 el.append(update)
 }
 box.append(el)
 }
 if(!append)notice(data.rows.length?'Choose a message. Check the sender before replying.':'Inbox empty.')
}
let user
async function init(){
 user=await api('me')
 if(user.expires)setTimeout(()=>location.replace('/'),Math.max(1000,user.expires*1000-Date.now()+1000))
 apps=user.apps
 $('apps').textContent=apps.length?'Local apps • '+apps.join(', '):'Local launching requires the desktop companion.'
 $('mode').textContent='SIGNED IN • '+user.email
 const labels={read:'Read Gmail',send:'Send Gmail',busy:'Check availability',event:'Add events',photos:'Google Photos uploads',youtube:'Private YouTube uploads'}
 for(const [k,v] of Object.entries(labels)){
 const btn=document.createElement('button')
 btn.textContent=(user.permissions.includes(k)?'✓ ':'Connect • ')+v
 btn.disabled=user.permissions.includes(k)
 btn.onclick=()=>review('Connect '+v+'?', 'Google will ask you to grant this permission.',()=>location.assign('/connect/'+k))
 $('connect').append(btn)
 }
 $('logout').onclick=()=>review('Sign out?',user.email,async()=>{await api('logout',{});location.replace('/')})
 $('read').onclick=()=>authorise({kind:'read'},showInbox)
 $('send').onclick=()=>{
 if($('via').value!=='Gmail')return notice('Select Review draft to open your chosen app.')
 const alternate=user.alternate&&$('sender').value===user.alternate
 return authorise({...(alternate?{kind:'othermail',sender:user.alternate}:{kind:'send'}),to:$('to').value.trim(),subject:$('subject').value,text:$('body').value})
 }
 $('ai').disabled=!user.ai
 if(!user.ai)$('ai').textContent='AI unavailable • key needed'
 $('ai').onclick=()=>{
 const original=$('inbox').value,recipient=$('to').value,prior=$('body').value
 const intent=$('intent').value,subject=$('subject').value,via=$('via').value
 if(!original.trim())return $('inbox').focus()
 return authorise({kind:'ai',text:JSON.stringify({incoming:original,subject,channel:via,userIntent:intent,style:$('tone').value})},r=>{
 if(intent!==$('intent').value||subject!==$('subject').value||via!==$('via').value)return notice('Context changed. Draft discarded.')
 if(original!==$('inbox').value||recipient!==$('to').value||prior!==$('body').value)return notice('Message changed. Draft discarded.')
 $('body').value=r.draft==='NO_REPLY'?'':r.draft
 $('hint').textContent=r.draft==='NO_REPLY'?'No reply suggested.':(messageType({sender:recipient,subject,snippet:original})+' Check this draft before sending.')
 go('reply')
 })
 }
 for(const kind of ['busy','event','alert'])$(kind).onclick=()=>{
 const time=new Date($('when').value)
 if(!Number.isFinite(+time))return $('when').focus()
 const a={kind,start:time.toISOString()}
 if(kind!=='busy')a.name=$('what').value
 authorise(a)
 }
 const storageKey='agenda-'+user.uid
 try{reminders=JSON.parse(localStorage.getItem(storageKey)||'[]')}catch{}
 render();safetyInit();devicesInit();socialInit();mediaInit();studioInit()
}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
init().catch(e=>notice(e.message))
