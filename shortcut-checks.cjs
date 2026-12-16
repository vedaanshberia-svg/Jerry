const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const html=decodeURIComponent(fs.readFileSync('Download.html','utf8').split('data:text/html;charset=utf-8,')[1].split('"')[0])
const code=html.split('<script>')[1].split('</script>')[0]
const state={},again={},requests=[],destinations=[],timeouts=[]
const context={Image:class{constructor(){requests.push(this)}},document:{getElementById:id=>id==='state'?state:again},location:{replace:url=>destinations.push(url)},setTimeout:f=>timeouts.push(f),clearTimeout(){}}
vm.runInNewContext(code,context)
requests[0].onerror()
assert.match(state.textContent,/didn’t respond/)
again.onclick()
timeouts[1]()
requests[1].onload()
assert.equal(destinations.length,0)
again.onclick()
requests[2].onload()
assert.deepEqual(destinations,['http://127.0.0.1:8765/start'])
console.log('Shortcut offline, timeout, retry and ready simulations passed.')
