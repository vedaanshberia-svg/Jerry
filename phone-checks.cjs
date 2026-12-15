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
 await speak('Call')
 assert.match(ids.status.textContent,/Who should I call/)
 storage.set('aliases-test',JSON.stringify([{name:'sam',to:'+12025550123'}]))
 await speak('Sam')
 assert.match(ids.detail.textContent,/12025550123/)
 ids.deny.click();await flush()
 assert.equal(links.length,0)
 await speak('Call unknown person');assert.ok(!dial.open)
 for(let i=0;i<1000;i++){
 const number='+1202555'+String(1000+i)
 await speak('Call '+number)
 assert.ok(dial.open)
 assert.ok(ids.detail.textContent.startsWith(number))
 const count=links.length
 if(i%2===0){await ids.allow.click();assert.equal(links.at(-1),'tel:'+number)}
 else {ids.deny.click();assert.equal(links.length,count)}
 await flush()
 }
 for(const [code,nums] of [['IN',['112','112','112']],['IN-TG',['100','108','101']],['AU',['000','000','000']],['SG',['999','995','995']],['GB',['999','999','999']],['US',['911','911','911']],['DE',['112','112','112']]]){
 ids.region.value=code.slice(0,2);ids.area.value=code==='IN-TG'?'IN-TS':''
 for(const [i,name] of ['police','ambulance','fire brigade'].entries()){
 await speak('Call '+name)
 assert.ok(dial.open);assert.ok(ids.detail.textContent.includes(nums[i]))
 ids.deny.click();await flush()
 }
 }
 ids.region.value='';await speak('Call police');assert.ok(!dial.open)
 await speak('Connect with Sam on Instagram and write asking about the assignment')
 assert.equal(ids.socialTo.value,'Sam')
 assert.equal(ids.socialText.value,'Hey! Could you tell me a bit more about the assignment?')
 assert.equal(links.length,500)
 console.log('1000 simulated number commands, contact, emergency previews and social draft passed. No real calls.')
}
run(390,844)
