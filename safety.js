// Local heuristics. Never fetch a pasted URL.
const brands=['google','gmail','amazon','flipkart','whatsapp','microsoft','apple','paytm','phonepe','instagram','facebook','netflix','spotify']
const roots=['google.com','google.co.in','gmail.com','amazon.in','amazon.com','flipkart.com','whatsapp.com','wa.me','microsoft.com','apple.com','paytm.com','phonepe.com','instagram.com','facebook.com','netflix.com','spotify.com']
const isCode=t=>/\b(?:otp|one[- ]?time (?:password|code|pin)|verification code|login code|security code|upi pin|cvv|password|passcode)\b/i.test(t)||/(?:^|\D)\d(?:[ -]?\d){3,7}(?:\D|$)/.test(t)
function similar(a,b){
 if(Math.abs(a.length-b.length)>1)return false
 for(let i=0;i<Math.max(a.length,b.length);i++){
 if(a[i]!==b[i])return a.slice(i+1)===b.slice(i)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i+1)||a.slice(i,i+2)===b.slice(i,i+2).split('').reverse().join('')&&a.slice(i+2)===b.slice(i+2)
 }
 return true
}
function inspectURL(raw){
 const flags=[]
 if(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\\]/.test(raw))flags.push('Hidden characters or misleading slashes')
 try{
 const url=new URL(/^[a-z][\w+.-]*:/i.test(raw)?raw:'https://'+raw)
 const h=url.hostname.replace(/\.$/,'')
 if(url.protocol!=='https:')flags.push('Not HTTPS')
 if(url.username||url.password)flags.push('Disguised destination')
 if(!h.includes('.')||/^[\d.]+$|xn--/.test(h)||url.port)flags.push('Unusual address')
 if(/(^|\.)(bit\.ly|t\.co|tinyurl\.com|shorturl\.at|goo\.gl)$/.test(h))flags.push('Short link hides destination')
 const official=roots.some(r=>h===r||h.endsWith('.'+r))
 if(!official){
 for(const word of h.split(/[.-]/)){
 const flat=word.replaceAll('0','o').replaceAll('1','l').replaceAll('3','e')
 const brand=brands.find(b=>flat.includes(b)||similar(flat,b))
 if(brand){flags.push('Possible '+brand+' impersonation');break}
 }
 }
 return {host:h,flags}
 }catch{return {host:'Invalid address',flags:['Cannot parse link']}}
}
function scan(t){
 const flags=[]
 if(isCode(t))flags.push('Possible code or credential. Never share an OTP, password or PIN.')
 if(/(?:urgent|immediately|suspended|limited time|act now|block(?:ed)? today|expire soon)/i.test(t))flags.push('Pressure to act quickly')
 if(/(?:pay.{0,15}(?:fee|delivery)|rede?livery fee|claim.{0,15}prize|update.{0,10}kyc|refund.{0,20}upi|remote access|screen shar)/i.test(t))flags.push('Possible payment or account scam')
 for(const u of t.match(/https?:\/\/[^\s<>"']+|(?:[\p{L}\d-]+\.)+[\p{L}]{2,}(?:\/[^\s<>]*)?/giu)||[]){
 const r=inspectURL(u.replace(/[.,;!?)]+$/,''))
 flags.push(...r.flags.map(f=>f+' • '+r.host))
 }
 return [...new Set(flags)]
}
function shipment(t){
 const states=[['Delivery problem',/failed delivery|delivery failed|not delivered|unable to deliver/i],['Cancelled',/cancelled|canceled/i],['Out for delivery',/out for delivery/i],['Delivered',/\b(?:has been delivered|was delivered|successfully delivered|delivered on)\b|^delivered\b/i],['In transit',/\b(?:shipped|dispatched|in transit)\b/i],['Ordered',/\border (confirmed|placed|received)|thanks for (your )?order/i]]
 return states.find(x=>x[1].test(t))?.[0]||''
}
function localList(name){
 try{return JSON.parse(localStorage.getItem(name+'-'+user.uid)||'[]')}catch{return []}
}
function storeList(name,value){localStorage.setItem(name+'-'+user.uid,JSON.stringify(value))}
function contactKey(){return $('to').value.trim().toLowerCase()}
function checkMessage(){
 const key=contactKey(),text=$('inbox').value
 const result=scan(text+' '+(key.includes('@')?key:''))
 $('warnings').textContent=(key?(localList('contacts').includes(key)?'Saved in Jerry. Identity still unverified. ':'Not in Jerry contacts. '):'Sender unknown. ')+(result.length?'Warning • '+result.join(' • '):'No obvious warning signs. This does not verify the sender.')+(shipment(text)?' Possible order update • '+shipment(text):'')
}
function safetyInit(){
 $('checkLink').onclick=()=>{
 const u=inspectURL($('url').value.trim())
 $('linkResult').textContent=u.host+' — '+(u.flags.join(' • ')||'No obvious warning signs. Verify independently before signing in.')
 }
 $('to').oninput=checkMessage
 $('contact').onclick=()=>{
 const key=contactKey(),list=localList('contacts'),remove=list.includes(key)
 if(!/^(\+?\d{7,15}|[^@\s]+@[^@\s]+\.[^@\s]+)$/.test(key))return $('to').focus()
 review(remove?'Remove from Jerry contacts?':'Save this contact on this browser?',key,()=>{
 storeList('contacts',remove?list.filter(x=>x!==key):[...list,key]);checkMessage()
 })
 }
 $('orderImport').onclick=()=>{
 const txt=$('inbox').value
 const state=shipment(txt)
 if(!state){$('warnings').textContent='Could not identify a delivery status. Set it manually in Deliveries.';return}
 $('stage').value=state
 $('orderNote').textContent='Suggested from the selected message. Check your order in the official app before saving.'
 go('orders')
 }
 $('orderSave').onclick=()=>{
 const name=$('orderName').value.trim(),stage=$('stage').value,when=$('eta').value
 if(!name)return $('orderName').focus()
 if(when&&!(+new Date(when)>Date.now()))return $('orderNote').textContent='Choose a future reminder time or clear it.'
 const order={name,stage,when}
 review('Save delivery update?',name+' • '+stage+(when?' • local reminder '+when:''),()=>{
 storeList('orders',[order,...localList('orders').filter(x=>x.name!==name)])
 const next=reminders.filter(x=>x.order!==name)
 if(when)next.push({order:name,at:+new Date(when),name:'Check delivery • '+name})
 save(next.sort((a,b)=>a.at-b.at));ordersUI()
 $('orderNote').textContent='Saved on this browser.'
 })
 }
 $('shareReply').onclick=()=>{
 const text=$('body').value.trim()
 if(!text||isCode(text))return $('warnings').textContent='Write a reply without codes or sensitive numbers.'
 if(!navigator.share)return $('warnings').textContent='Sharing unavailable. Copy the reply manually.'
 review('Open device share sheet?',text+'\nChoose the app and recipient yourself.',()=>navigator.share({text}))
 }
 ordersUI()
}
function ordersUI(){
 const box=$('orderList');box.replaceChildren()
 for(const item of localList('orders')){
 const el=document.createElement('article')
 el.textContent=item.name+' • '+item.stage+(item.when?' • '+item.when.replace('T',' '):'')
 function button(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;el.append(b)}
 button('Edit',()=>{$('orderName').value=item.name;$('stage').value=item.stage;$('eta').value=item.when})
 button('Calendar',()=>{$('what').value='Check delivery • '+item.name;$('when').value=item.when;go('agenda')})
 button('Remove',()=>review('Remove delivery and local reminder?',item.name,()=>{
 storeList('orders',localList('orders').filter(x=>x.name!==item.name))
 save(reminders.filter(x=>x.order!==item.name));ordersUI()
 }))
 box.append(el)
 }
}
