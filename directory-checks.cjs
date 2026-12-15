const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const ctx=vm.createContext({document:{getElementById(){return null}}})
for(const f of ['regions.js','phone.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx)
const {regions,subdivisions,emergency,resolveHelp,localHelp,nationalSources}=vm.runInContext('({regions,subdivisions,emergency,resolveHelp,localHelp,nationalSources})',ctx)
assert.equal(new Set(regions).size,249)
let count=0
for(const c of regions){
 const base=emergency[c]||null
 if(base)assert.match(nationalSources[c],/^https:\/\//)
 for(const [id,name] of subdivisions[c]||[]){
   assert.ok(name&&id.startsWith(c+'-'))
   const r=resolveHelp(c,id)
   if(!localHelp[id])assert.deepEqual(r,base)
   else {
    assert.match(localHelp[id][3],/^https:\/\//)
    for(let i=0;i<3;i++)assert.equal(r[i],localHelp[id][i]||base[i])
   }
   if(r)for(const number of r)assert.match(number,/^\d{2,15}$/)
   count++
 }
 assert.deepEqual(resolveHelp(c,c==='IN'?'US-CA':'IN-TS'),base)
}
for(const line of fs.readFileSync('emergency-sources.md','utf8').split('\n').filter(l=>/^[A-Z]{2} \|/.test(l))){
 const [c,p,a,f,url]=line.split(' | ')
 assert.deepEqual([...resolveHelp(c,'')],[p,a,f],c)
 assert.equal(nationalSources[c],url)
}
assert.equal(subdivisions.IN.length,36)
assert.equal(resolveHelp('IN','IN-AS').join(','),'112,108,112')
assert.equal(resolveHelp('IN','IN-TS').join(','),'100,108,101')
assert.equal(resolveHelp('IN','IN-PB').join(','),'112,112,112')
assert.equal(resolveHelp('XX','IN-TS'),null)
console.log(regions.length,'locations,',Object.keys(emergency).length,'national entries,',count,'subdivisions,',Object.keys(localHelp).length,'regional records. Lookup and source consistency passed.')
