// Deterministic English command handling. Only the human can approve an action.
function parseTime(text,now=new Date()){
 const relative=text.match(/^(.*?)\s*?\bin (\d{1,5}) (minute|hour|day)s?$/i)
 if(relative){
 const amount=+relative[2],unit=relative[3].toLowerCase()
 if(!amount)return null
 const date=new Date(+now+amount*{minute:60000,hour:3600000,day:86400000}[unit])
 return {title:relative[1].trim(),date}
 }
 const absolute=text.match(/^(.*?)(?:\b(today|tomorrow|sunday|monday|tuesday|wednesday|thursday|friday|saturday|\d{4}-\d\d-\d\d) )?\bat (\d{1,2})(?::(\d{2}))?\s*([ap]\.?m\.?)?$/i)
 if(!absolute)return null
 let [,title,day,hour,minute='00',period]=absolute
 let h=+hour
 const m=+minute
 if(m>59||h>23||(period?(h<1||h>12):(!absolute[4]||h===0&&hour!=='00')))return null
 if(period)h=h%12+(/p/i.test(period)?12:0)
 const date=new Date(now)
 day=(day||'today').toLowerCase()
 if(day==='tomorrow')date.setDate(date.getDate()+1)
 else if(day.includes('-')){
 const [y,month,d]=day.split('-').map(Number)
 date.setFullYear(y,month-1,d)
 if(date.getMonth()!==month-1||date.getDate()!==d||y<2000||y>2099)return null
 }else if(day!=='today'){
 const target=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'].indexOf(day)
 date.setDate(date.getDate()+(target-date.getDay()+7)%7)
 }
 date.setHours(h,m,0,0)
 if(date.getHours()!==h||date.getMinutes()!==m||date<=now)return null
 title=title.trim().replace(/\s+on$/i,'')
 if(/\b(today|tomorrow|yesterday|next|tonight|at(?=\s+\d)|every|daily|january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(title))return null
 return {title,date}
}
function localStamp(date){
 return new Date(+date-date.getTimezoneOffset()*60000).toISOString().slice(0,19)
}
function voiceActions(raw){
 const text=raw.trim().replace(/^(?:hey )?jerry[,\s]+/i,'')
 if(callCommand(text)||socialCommand(text)||mediaCommand(text)||studioCommand(text))return true
 const s=text.replace(/[.?!]$/,'').replace(/\s+/g,' ')
 let m
 if(/^(?:reply|respond) to\b/i.test(text)){
 tell('Select the conversation first, then say “Reply” followed by your message.');return true
 }
 if((m=text.match(/^(?:reply(?: with)?|respond(?: with)?)\s+(.+)$/i))){
 if(!dialog.open){
 $('body').value=m[1];go('reply')
 if(!$('to').value.trim()){$('hint').textContent='Choose a recipient first.';return true}
 if($('via').value==='Gmail'){
 if(!$('subject').value.trim())$('subject').value='Reply'
 $('send').click()
 }else $('draft').click()
 }
 return true
 }
 if((m=text.match(/^(text|sms|whatsapp|email)\s+(.+?)\s+(?:saying|that|message)\s+(.+)$/i))){
 const channel=m[1].toLowerCase(),target=m[2].trim()
 const match=localList('aliases').find(x=>x.name===target.toLowerCase())
 const dest=match?match.to:channel==='email'?target:target.replace(/[ ()-]/g,'')
 $('inbox').value='';$('body').value=m[3];$('subject').value='Message'
 $('via').value=channel==='email'?'Gmail':channel==='whatsapp'?'WhatsApp':'SMS'
 $('to').value='';$('hint').textContent='';go('reply')
 if(!(channel==='email'?/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i:/^\+[1-9]\d{6,14}$/).test(dest)){
 $('hint').textContent='Enter a verified email or phone number with + and country code. No action taken.';return true
 }
 $('to').value=dest;checkMessage()
 $(channel==='email'?'send':'draft').click()
 return true
 }
 if(/^show (?:my )?reminders$/i.test(s)){go('agenda');return true}
 if((m=s.match(/^(am i free|check (?:my )?calendar|schedule|add (?:an? )?event|remind me(?: to)?|set a (?:google )?reminder(?: for)?)\s+(.+)$/i))){
 const kind=/^(am|check)/i.test(m[1])?'busy':/^(schedule|add)/i.test(m[1])?'event':/google/i.test(m[1])?'alert':'rem'
 const parsed=parseTime(m[2])
 $('when').value='';$('what').value=kind==='busy'?'':m[2]
 $('timeHelp').textContent='';go('agenda')
 if(!parsed||(kind==='busy'?!!parsed.title:!parsed.title)||parsed.title.length>180){
 $('timeHelp').textContent='Check the title and choose an exact future time. Nothing was scheduled.';return true
 }
 $('what').value=parsed.title;$('when').value=localStamp(parsed.date)
 $('timeHelp').textContent=parsed.date.toLocaleString()+' • '+Intl.DateTimeFormat().resolvedOptions().timeZone
 $(kind).click()
 return true
 }
 return false
}
function saveName(){
 const name=$('alias').value.trim().toLowerCase(),to=contactKey()
 if(!/^[\p{L}][\p{L} .'-]{0,39}$/u.test(name)||!/^(\+[1-9]\d{6,14}|[\w.+-]+@[\w.-]+\.[a-z]{2,})$/i.test(to)){
 $('warnings').textContent='Enter a name and the full international number or email.';return
 }
 const aliases=localList('aliases'),old=aliases.find(x=>x.name===name)
 const remove=old&&old.to===to
 review(remove?'Forget this voice name?':'Save voice name locally?',name+' → '+to+(old&&!remove?'\nReplaces '+old.to:''),()=>{
 const next=aliases.filter(x=>x.name!==name)
 if(!remove)next.push({name,to})
 storeList('aliases',next);$('warnings').textContent=remove?'Voice name removed.':'Voice name saved. Check the recipient each time.'
 })
}
function smsDraft(to,msg){
 if(!/^\+[1-9]\d{6,14}$/.test(to))return $('hint').textContent='Include + and country code.'
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)
 review('Open Messages?',to+'\n'+msg+'\nConfirm the recipient and send in Messages. Some phones require you to paste the text yourself.',()=>{
 location.assign('sms:'+to+(ios?'&':'?')+'body='+encodeURIComponent(msg))
 },'Allow & open')
}
