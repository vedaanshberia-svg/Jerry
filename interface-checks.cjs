// Run Jerry's scripts with a minimal DOM and simulated service.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
function element(){
 return {value:'',dataset:{},style:{},children:[],append(x){this.children.push(x)},replaceChildren(){this.children=[]},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false;setImmediate(()=>{this.listener?.();this.listener=null})},addEventListener(_,f){this.listener=f},getContext(){return {beginPath(){},lineTo(){},stroke(){},fillRect(){}}},click(){return this.onclick()}}
}
async function run(w,h){
 const ids=Object.fromEntries([...read('Jerry.html').matchAll(/\sid=([\w-]+)/g)].map(m=>[m[1],element()]))
 const dial=element(),form=element(),requests=[]
 const storage=new Map();const ctx=vm.createContext({Option:class{},document:{getElementById:id=>ids[id],querySelectorAll:()=>[],querySelector:q=>q==='dialog'?dial:q==='form'?form:element(),createElement:element},
 navigator:{userAgent:w===412?'Android':'iPhone'},location:{hostname:'example.org'},innerWidth:w,innerHeight:h,scrollY:0,matchMedia:()=>({matches:false}),addEventListener(){},setInterval(){},localStorage:{getItem(k){return storage.get(k)},setItem(k,v){storage.set(k,v)}},URL,fetch:async(url,opt)=>{
 const data=JSON.parse(opt?.body||'{}')
 requests.push([url,data])
 return {ok:true,json:async()=>url==='/devices'?{entries:[],incoming:[]}:url==='/me'?{uid:'test',apps:[],permissions:[],ai:true}:url==='/prepare'?{id:'t',action:data}:{message:'OK'}}
 }})
 for(const file of ['safety.js','regions.js','phone.js','media.js','commands.js','ui.js','devices.js','studio.js','cloud.js'])vm.runInContext(read(file),ctx)
 const flush=()=>new Promise(resolve=>setImmediate(resolve))
 await flush()
 assert.equal(ids.connect.children.length,6)
 for(let i=0;i<2000;i++){
 const x=(i*131)%3000-250,y=(i*71)%2000-100
 ctx.place(x,y)
 assert.equal(ids.bubble.style.left,Math.min(w-58,Math.max(0,x))+'px')
 assert.equal(ids.bubble.style.top,Math.min(h-58,Math.max(0,y))+'px')
 }
 for(const cmd of ['open gmail','play piano','search history','directions to Delhi','note hello']){
 ctx.command(cmd);assert.ok(dial.open);ids.deny.click();await flush()
 }
 ctx.command('open javascript:alert(1)');assert.ok(!dial.open)
 ctx.command('remind me to study in 10 minutes')
 assert.ok(dial.open);await ids.allow.click();await flush()
 assert.equal(ids.list.children.length,1)
 ids.inbox.value='Dear students, school notice';ids.analyse.click()
 assert.match(ids.hint.textContent,/notice/)
 ids.yes.click();ids.skip.click();assert.equal(ids.body.value,'')
 ids.no.click();ids.via.value='Gmail';ids.to.value='test@example.org';ids.subject.value='Hello'
 await ids.send.click();ids.deny.click();await flush()
 assert.equal(requests.at(-1)[1].choice,'decline')
 await ids.send.click();await ids.allow.click();await flush()
 assert.equal(requests.at(-1)[1].choice,'allow')
 ctx.command('open go0gle.com')
 assert.equal(ids.title.textContent,'Suspicious link blocked')
 ids.deny.click();await flush()
 ids.orderName.value='Parcel';ids.stage.value='In transit'
 ids.orderSave.click();ids.deny.click();await flush()
 assert.equal(ids.orderList.children.length,0)
 ids.orderSave.click();await ids.allow.click();await flush()
 assert.equal(ids.orderList.children.length,1)
 ids.stage.value='Delivered';ids.orderSave.click();await ids.allow.click();await flush()
 assert.equal(ids.orderList.children.length,1)
 assert.match(ids.orderList.children[0].textContent,/Delivered/)
 ids.contact.click();await ids.allow.click();await flush()
 assert.match(ids.warnings.textContent,/Saved in Jerry/)
 ids.contact.click();await ids.allow.click();await flush()
 assert.match(ids.warnings.textContent,/Not in Jerry/)
 console.log(w,h,'interface logic and 2000 drag positions passed')
}
;(async()=>{for(const [w,h] of [[320,640],[390,844],[412,915],[768,1024],[1440,900]])await run(w,h)})()
