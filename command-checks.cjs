// Run Jerry's scripts with a minimal DOM and simulated service.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
function element(){
 return {value:'',dataset:{},style:{},children:[],append(x){this.children.push(x)},replaceChildren(){this.children=[]},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false;setImmediate(()=>{this.listener?.();this.listener=null})},addEventListener(_,f){this.listener=f},getContext(){return {beginPath(){},lineTo(){},stroke(){},fillRect(){}}},click(){return this.onclick()}}
}
async function run(w,h){
 const ids=Object.fromEntries([...read('Jerry.html').matchAll(/\sid=([\w-]+)/g)].map(m=>[m[1],element()]))
 const dial=element(),form=element(),requests=[]
 const links=[];const storage=new Map();const ctx=vm.createContext({Option:class{},document:{getElementById:id=>ids[id],querySelectorAll:()=>[],querySelector:q=>q==='dialog'?dial:q==='form'?form:element(),createElement:element},
 navigator:{userAgent:w===412?'Android':'iPhone'},location:{hostname:'example.org',assign:url=>links.push(url)},innerWidth:w,innerHeight:h,scrollY:0,matchMedia:()=>({matches:false}),addEventListener(){},setInterval(){},localStorage:{getItem(k){return storage.get(k)},setItem(k,v){storage.set(k,v)}},URL,fetch:async(url,opt)=>{
 const data=JSON.parse(opt?.body||'{}')
 requests.push([url,data])
 return {ok:true,json:async()=>url==='/devices'?{entries:[],incoming:[]}:url==='/me'?{uid:'test',apps:[],permissions:[],ai:true}:url==='/prepare'?{id:'t',action:data}:{message:'OK'}}
 }})
 ctx.window={open:()=>({location:{replace:url=>links.push(url)}})}
 ctx.window.SpeechRecognition=class{start(){this.onresult({results:[[{transcript:ctx.spoken}]]})}}
 for(const file of ['safety.js','regions.js','phone.js','media.js','commands.js','ui.js','devices.js','studio.js','cloud.js'])vm.runInContext(read(file),ctx)
 const flush=()=>new Promise(resolve=>setImmediate(resolve))
 await flush()
 assert.equal(ids.connect.children.length,6)
 const report={}
 const alpha=i=>String.fromCharCode(65+Math.floor(i/26))+String.fromCharCode(65+i%26)
 const speak=async t=>{
 ctx.spoken=t;ids.mic.click()
 assert.equal(ids.title.textContent,'Use the microphone once?')
 await ids.allow.click();await flush()
 }
 for(let i=0;i<100;i++){
 const label='Task '+alpha(i), minute=String(i%60).padStart(2,'0'),hour=i%12+1
 const phone='+91800000'+String(1000+i)
 const email='contact'+i+'@example.org'
 const clock=hour+':'+minute+' pm'
 const cases=[
 ['local','Remind me to '+label+' in '+(i+1)+' minutes'],
 ['alert','Set a Google reminder for '+label+' tomorrow at '+clock],
 ['busy','Am I free tomorrow at '+clock+'?'],
 ['event','Schedule '+label+' tomorrow at '+clock],
 ['sms','Text '+phone+' saying '+label],
 ['whatsapp','WhatsApp '+phone+' saying '+label],
 ['send','Email '+email+' saying '+label],
 ['reply','Reply with '+label],
 ['invalid','Schedule '+label+' tomorrow at 25:'+minute],
 ['secret','Text '+phone+' saying OTP '+(100000+i)]]
 for(const [kind,command] of cases){
 const before=requests.length,opened=links.length
 const start=Date.now()
 const count=ids.list.children.length
 if(kind==='reply'){ids.via.value='Gmail';ids.to.value=email;ids.subject.value='Selected'}
 await speak(command)
 assert.equal(links.length,opened)
 if(kind==='invalid'||kind==='secret'){
 assert.ok(!dial.open,command);assert.equal(requests.length,before)
 if(kind==='secret')assert.match(ids.warnings.textContent,/sensitive/)
 else assert.equal(ids.when.value,'')
 }else{
 assert.ok(dial.open,command)
 const approve=i%2===0
 const k=kind==='reply'?'send':kind
 if(['send','busy','event','alert'].includes(k)){
 const [path,a]=requests.at(-1)
 assert.equal(path,'/prepare');assert.equal(a.kind,k)
 if(k==='send'){assert.equal(a.to,email);assert.equal(a.text,label)}
 else{
 const expected=new Date(start);expected.setDate(expected.getDate()+1);expected.setHours(hour%12+12,+minute,0,0)
 assert.equal(a.start,expected.toISOString())
 if(k!=='busy')assert.equal(a.name,label)
 }
 }else if(kind==='local'){
 assert.equal(ids.what.value,label)
 assert.ok(Math.abs(+new Date(ids.when.value)-start-(i+1)*60000)<2000)
 }else {assert.ok(ids.detail.textContent.includes(phone));assert.ok(ids.detail.textContent.includes(label))}
 if(approve)await ids.allow.click();else ids.deny.click()
 await flush()
 if(['sms','whatsapp'].includes(kind)){
 assert.equal(links.length,opened+Number(approve))
 if(approve)assert.ok(links.at(-1).startsWith(kind==='sms'?'sms:'+phone:'https://wa.me/'+phone.slice(1)))
 }else if(kind==='local')assert.equal(ids.list.children.length,count+Number(approve))
 else{assert.equal(requests.at(-1)[0],'/decide');assert.equal(requests.at(-1)[1].choice,approve?'allow':'decline')}
 }
 report[kind]=(report[kind]||0)+1
 }
 }
 console.log('Simulated speech command cases passed',report)
}
run(390,844)
