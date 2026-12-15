function deviceNotice(message){$('deviceStatus').textContent=message}
function deviceButton(parent,label,handler){
 const b=document.createElement('button')
 b.textContent=label;b.onclick=handler;parent.append(b)
}
async function refreshDevices(mode='beat',name=''){
 try{
 const info=await api('devices',{mode,name})
 const list=$('profiles'),pending=$('incoming')
 list.replaceChildren();pending.replaceChildren()
 $('count').textContent=info.entries.length+' / 3 registered · '+info.entries.filter(d=>!d.here&&d.online).length+' others online'
 for(const d of info.entries){
 const row=document.createElement('article')
 row.textContent=d.name+' · '+d.id.slice(-5)+' — '+(d.here?'This device':d.online?'Jerry recently online':'Off or unreachable')+' · '+new Date(d.seen*1000).toLocaleString()
 if(d.online&&!d.here)deviceButton(row,'Offer note',()=>{
 const text=$('noteText').value.trim()
 if(!text||isCode(text))return deviceNotice('Use plain text without verification codes or sensitive numbers.')
 review('Offer Jerry-note.txt?',d.name+' · '+d.id.slice(-5)+'\n'+text,async()=>{
 const response=await api('offer',{target:d.id,name:'Jerry-note.txt',content:text})
 deviceNotice(response.message)
 })
 })
 if(d.online&&!d.here)deviceButton(row,'Open website',()=>{
 const site=$('handoffSite').value
 review('Request '+site+' on '+d.name+'?', 'Confirm on the other device within two minutes.',async()=>{
 deviceNotice((await api('handoff',{target:d.id,site})).message)
 })
 })
 deviceButton(row,'Remove',()=>review('Remove this registration?',d.name+' · '+d.id.slice(-5)+'\nSigns this profile out and frees its slot.',async()=>{
 await api('devices',{mode:'forget',target:d.id})
 if(d.here)location.replace('/')
 else await refreshDevices()
 }))
 list.append(row)
 }
 for(const item of info.incoming){
 const row=document.createElement('article')
 row.textContent=item.source+' • '+item.name+' • '+item.size+' bytes'
 deviceButton(row,'Review',()=>{
 const respond=choice=>api('receive',{id:item.id,choice})
 if(item.site&&Object.hasOwn(sites,item.site)){
 review('Open '+item.site+' here?',item.source+' requests https://'+sites[item.site],async()=>{
 const w=window.open('about:blank','_blank')
 if(!w)throw Error('Allow pop-ups first.')
 w.opener=null
 try{
 const data=await respond('allow')
 if(data.site!==item.site)throw Error('Request changed.')
 w.location.replace('https://'+sites[item.site]);await refreshDevices()
 }catch(e){w.close();throw e}
 },'Allow & open',()=>respond('decline').then(()=>refreshDevices()).catch(e=>deviceNotice(e.message)))
 return
 }
 review('Save this text file?',row.firstChild.textContent+'\nOnly accept files you recognise.',async()=>{
 const data=await respond('allow')
 const a=document.createElement('a')
 a.download=data.name;a.href=URL.createObjectURL(new Blob([data.content],{type:'text/plain'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 await refreshDevices()
 },'Allow & save',()=>respond('decline').then(()=>refreshDevices()).catch(e=>deviceNotice(e.message)))
 })
 pending.append(row)
 }
 }catch(e){deviceNotice(e.message);$('profiles').replaceChildren();$('incoming').replaceChildren()}
}
function devicesInit(){
 $('refresh').onclick=()=>refreshDevices()
 $('rename').onclick=()=>{
 const name=$('deviceName').value.trim()
 if(name)review('Rename this device?',name,()=>refreshDevices('rename',name))
 }
 $('emailNote').onclick=()=>authorise({kind:'send',to:user.email,subject:'Note from Jerry',text:$('noteText').value})
 refreshDevices()
 setInterval(()=>{if(!dialog.open)refreshDevices()},25000)
}
function messageType(m){
 if(/^(?:do[-_.]?not[-_.]?reply|no[-_.]?reply)@/i.test(m.sender))return 'Likely unmonitored address. Check the original message for a contact.'
 if(m.bulk||/\b(unsubscribe|newsletter|special offer|limited offer|save \d+%|promotional|product update|new features|weekly digest|sale ends|announcement)\b/i.test(m.subject+' '+m.snippet))return 'Likely promotion or announcement. No reply recommended.'
 return ''
}
