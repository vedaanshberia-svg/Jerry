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
 return {ok:true,json:async()=>url==='/devices'?{entries:[],incoming:[]}:url==='/me'?{uid:'test',email:'me@example.org',alternate:'second@example.org',apps:[],permissions:[],ai:true}:url==='/prepare'?{id:'t',action:data}:{message:'OK',draft:'Draft for review'}}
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
 storage.set('aliases-test',JSON.stringify([{name:'sam',to:'friend@example.org'}]))
 await speak('Send an invitation to Sam')
 assert.match(ids.trail.textContent,/about/)
 assert.ok(!dial.open)
 await speak('A school reunion')
 assert.equal(ids.to.value,'friend@example.org')
 assert.match(ids.subject.value,/school reunion/i)
 assert.equal(requests.at(-1)[1].kind,'compose')
 await ids.allow.click();await flush()
 assert.equal(ids.body.value,'Draft for review')
 ids.body.value='Changed by me'
 ids.sender.value='second@example.org'
 await ids.send.click()
 assert.equal(requests.at(-1)[1].kind,'othermail')
 assert.equal(requests.at(-1)[1].text,'Changed by me')
 assert.match(ids.detail.textContent,/second@example.org/)
 ids.deny.click();await flush()
 assert.equal(requests.at(-1)[1].choice,'decline')
 await speak('send an email to Sam from unconnected@example.org about tickets')
 assert.ok(!dial.open)
 assert.match(ids.trail.textContent,/not connected/)
 ids.policy.value='Business';ids.topic.value='hours';ids.template.value='Open daily'
 ids.applyRule.click();await flush()
 assert.match(ids.detail.textContent,/all eligible senders/)
 assert.match(ids.detail.textContent,/Open daily/)
 ids.deny.click();await flush()
 console.log('Follow-up, editing, sender selection, refusal and business preview passed')
}
run(390,844)
