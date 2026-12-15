const regions=["AD", "AE", "AF", "AG", "AI", "AL", "AM", "AO", "AQ", "AR", "AS", "AT", "AU", "AW", "AX", "AZ", "BA", "BB", "BD", "BE", "BF", "BG", "BH", "BI", "BJ", "BL", "BM", "BN", "BO", "BQ", "BR", "BS", "BT", "BV", "BW", "BY", "BZ", "CA", "CC", "CD", "CF", "CG", "CH", "CI", "CK", "CL", "CM", "CN", "CO", "CR", "CU", "CV", "CW", "CX", "CY", "CZ", "DE", "DJ", "DK", "DM", "DO", "DZ", "EC", "EE", "EG", "EH", "ER", "ES", "ET", "FI", "FJ", "FK", "FM", "FO", "FR", "GA", "GB", "GD", "GE", "GF", "GG", "GH", "GI", "GL", "GM", "GN", "GP", "GQ", "GR", "GS", "GT", "GU", "GW", "GY", "HK", "HM", "HN", "HR", "HT", "HU", "ID", "IE", "IL", "IM", "IN", "IO", "IQ", "IR", "IS", "IT", "JE", "JM", "JO", "JP", "KE", "KG", "KH", "KI", "KM", "KN", "KP", "KR", "KW", "KY", "KZ", "LA", "LB", "LC", "LI", "LK", "LR", "LS", "LT", "LU", "LV", "LY", "MA", "MC", "MD", "ME", "MF", "MG", "MH", "MK", "ML", "MM", "MN", "MO", "MP", "MQ", "MR", "MS", "MT", "MU", "MV", "MW", "MX", "MY", "MZ", "NA", "NC", "NE", "NF", "NG", "NI", "NL", "NO", "NP", "NR", "NU", "NZ", "OM", "PA", "PE", "PF", "PG", "PH", "PK", "PL", "PM", "PN", "PR", "PS", "PT", "PW", "PY", "QA", "RE", "RO", "RS", "RU", "RW", "SA", "SB", "SC", "SD", "SE", "SG", "SH", "SI", "SJ", "SK", "SL", "SM", "SN", "SO", "SR", "SS", "ST", "SV", "SX", "SY", "SZ", "TC", "TD", "TF", "TG", "TH", "TJ", "TK", "TL", "TM", "TN", "TO", "TR", "TT", "TV", "TW", "TZ", "UA", "UG", "UM", "US", "UY", "UZ", "VA", "VC", "VE", "VG", "VI", "VN", "VU", "WF", "WS", "YE", "YT", "ZA", "ZM", "ZW"]
const emergency={}
Object.assign(emergency,{"AD":["110","116","118"],"AE":["999","998","997"],"AL":["112","127","128"],"AO":["110","112","118"],"AZ":["102","103","101"],"BA":["122","124","123"],"BB":["211","511","311"],"BD":["999","999","999"],"BH":["999","999","999"],"BN":["993","991","995"],"BO":["110","118","119"],"BT":["113","112","110"],"BW":["999","997","998"],"BY":["102","103","101"],"CA":["911","911","911"],"CH":["117","144","118"],"CL":["133","131","132"],"CM":["117","112","119"],"CO":["123","123","119"],"CR":["911","911","911"],"CU":["106","104","105"],"CV":["132","130","131"],"DM":["999","999","999"],"EC":["911","911","911"],"EG":["122","123","180"],"EH":["150","150","150"],"FK":["999","999","999"],"FM":["911","911","911"],"GE":["112","112","112"],"GF":["17","15","18"],"GI":["999","999","999"],"GW":["117","1313","1313"],"GY":["911","913","912"],"HK":["999","999","999"],"HN":["911","911","911"],"ID":["110","118","112"],"IL":["100","101","102"],"IQ":["911","122","115"],"IR":["110","115","125"],"IS":["112","112","112"],"JM":["119","110","110"],"JO":["911","911","911"],"JP":["110","119","119"],"KE":["999","999","999"],"KG":["102","103","101"],"KH":["117","119","118"],"KN":["911","911","333"],"KR":["112","119","119"],"KW":["112","112","112"],"LB":["112","140","175"],"LC":["911","911","911"],"LI":["117","144","118"],"LS":["112","112","112"],"LY":["1415","1415","1415"],"MA":["190","150","150"],"MD":["112","112","112"],"MM":["199","192","191"],"MO":["999","999","999"],"MQ":["17","15","18"],"MV":["119","102","118"],"MX":["911","911","911"],"NC":["17","15","18"],"NI":["911","911","911"],"NO":["112","113","110"],"NR":["110","111","112"],"OM":["9999","9999","9999"],"PE":["105","106","116"],"PG":["112","111","110"],"PY":["911","141","132"],"QA":["999","999","999"],"RE":["17","15","18"],"RS":["192","194","193"],"RU":["112","112","112"],"SB":["999","111","988"],"SC":["999","999","999"],"SL":["117","117","117"],"SV":["911","911","911"],"SX":["911","911","919"],"SZ":["999","977","933"],"TC":["911","911","911"],"TO":["922","933","999"],"TR":["112","112","112"],"TT":["999","811","990"],"TV":["911","999","000"],"TZ":["112","112","112"],"UA":["102","103","101"],"UG":["999","999","999"],"UY":["911","911","911"],"VE":["911","911","911"],"WS":["911","911","911"],"YT":["17","15","18"],"ZM":["991","992","993"],"AG":["999","999","999"],"AI":["911","911","911"],"AR":["911","107","100"],"AW":["100","911","911"],"BI":["112","112","112"],"BM":["911","911","911"],"BR":["190","192","193"],"BS":["911","911","911"],"BZ":["911","911","911"],"CI":["110","185","180"],"CN":["110","120","119"],"DZ":["17","1021","14"],"ER":["113","122244","116"],"FJ":["911","911","910"],"GP":["112","112","112"],"GT":["110","122","122"],"KI":["999","999","999"],"KY":["911","911","911"],"KZ":["102","103","101"],"MN":["102","103","101"],"MS":["911","911","911"],"MU":["999","999","999"],"NA":["112","112","112"],"NE":["17","15","18"],"NP":["100","102","101"],"PA":["911","911","911"],"PH":["911","911","911"],"PK":["15","1122","1122"],"PW":["911","911","911"],"RW":["112","112","111"],"SM":["112","118","115"],"SN":["17","15","18"],"SR":["115","115","115"],"TG":["117","8200","118"],"TH":["191","1669","199"],"TW":["110","119","119"],"UZ":["102","103","101"],"VG":["911","911","911"],"VN":["113","115","114"],"VU":["111","115","113"],"ZA":["10111","10177","10177"]})
for(const code of 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IN'.split(' '))emergency[code]=['112','112','112']
Object.assign(emergency,{US:['911','911','911'],GB:['999','999','999'],AU:['000','000','000'],NZ:['111','111','111'],SG:['999','995','995']})
const services=['Police','Ambulance','Fire']
Object.assign(emergency,{"BF":["17","18","18"],"BJ":["117","118","118"],"CF":["117","117","117"],"CW":["911","912","911"],"DJ":["17","21350962","18"],"DO":["911","911","911"],"GH":["112","112","112"],"SO":["888","999","555"],"ST":["113","2222222","112"],"TD":["2020","112","112"],"TL":["112","110","115"],"VC":["999","911","911"],"ZW":["112","112","112"]})
Object.assign(emergency,{"MY":["999","999","994"],"NG":["112","112","112"],"LA":["1191","1195","1190"],"MZ":["112","112","112"],"MR":["117","101","118"],"MW":["990","998","999"],"SD":["999","999","999"],"HT":["122","116","115"],"PF":["17","15","18"],"PM":["112","112","112"]})
function countryName(code){
 return new Intl.DisplayNames(['en'],{type:'region'}).of(code)
}
function resolveHelp(country,area){
 const national=emergency[country]
 if(!Array.isArray(national))return null
 const local=area?.startsWith(country+'-')?localHelp[area]:null
 return national.map((n,i)=>local?.[i]||n)
}
function initRegion(){
 const pick=document.getElementById('region'),area=document.getElementById('area')
 if(!pick||!area)return
 const names=regions.map(c=>[c,countryName(c)]).sort((a,b)=>a[1].localeCompare(b[1],'en'))
 for(const [code,name] of names)pick.append(new Option(name,code))
 let saved=''
 try{
 const old=localStorage.getItem('jerry-country')
 pick.value=old==='IN-TG'?'IN':old||''
 saved=old==='IN-TG'?'IN-TS':localStorage.getItem('jerry-area')||''
 }catch{}
 function update(){
 const c=pick.value,a=area.value,nums=resolveHelp(c,a)
 const refs=document.getElementById('references')
 refs.replaceChildren()
 const addLink=(title,url)=>{
 if(!url)return
 const link=document.createElement('a')
 link.href=url;link.textContent=title+' ↗ ';link.target='_blank';link.rel='noopener noreferrer'
 refs.append(link)
 }
 const local=a.startsWith(c+'-')&&localHelp[a]
 const lines=nums?services.map((s,i)=>s+' '+nums[i]+(local?.[i]?' (regional)':' (national)')):['No verified listing selected.']
 if(c==='IN')lines.push('National emergency 112','Women 181 · Children 1098 · Cybercrime 1930')
 lines.push('Coverage can vary. In an emergency, use your phone directly.')
 document.getElementById('directory').textContent=lines.join('\n')
 addLink('National source',nationalSources[c])
 if(local)addLink('Regional source',local[3])
 if(c==='IN')addLink('Other helplines','https://www.india.gov.in/directory/helpline')
 try{localStorage.setItem('jerry-country',c);localStorage.setItem('jerry-area',a)}catch{}
 }
 function populate(selected){
 const list=subdivisions[pick.value]||[]
 area.replaceChildren()
 area.append(new Option(list.length?'National directory':'No separate regions listed',''))
 for(const [id,name] of list)area.append(new Option(name,id))
 area.value=list.some(([id])=>id===selected)?selected:''
 area.disabled=!list.length
 update()
 }
 pick.onchange=()=>populate('')
 area.onchange=update
 populate(saved)
}
initRegion()
let expectingNumber=0
function promptNumber(){
 expectingNumber=Date.now()+30000
 const question='Who should I call? Say a saved name or phone number.'
 tell(question);$('q').value='';$('q').focus()
 if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
 const speech=new window.SpeechSynthesisUtterance(question)
 speech.lang='en-IN';window.speechSynthesis.speak(speech)
 }
}
function callCommand(input){
 let s=input.trim().replace(/[.?!]$/,'').trim()
 if(/^cancel$/i.test(s)){expectingNumber=0;tell('Cancelled.');return true}
 if(/^call$/i.test(s)){promptNumber();return true}
 if(/^call\s+/i.test(s))s=s.slice(4).trim()
 else if(Date.now()>=expectingNumber)return false
 expectingNumber=0
 const region=$('region').value
 const service=/^(?:the )?police$/i.test(s)?0:/^(?:(?:an?|the) )?(?:ambulance|hospital|medical emergency)$/i.test(s)?1:/^(?:the )?fire(?: brigade| department| fighters|fighters| fighting| service)?$/i.test(s)?2:-1
 if(service>=0){
 const area=$('area').value,nums=resolveHelp(region,area)
 if(!nums){go('calls');$('directory').textContent='No verified local number. Use your phone’s emergency dialler now.';return true}
 const number=nums[service],state=subdivisions[region]?.find(([id])=>id===area)?.[1]
 review('Open emergency dialler?',countryName(region)+(state?' · '+state:'')+' · '+services[service]+' · '+number+'\nOnly continue if this is your current location. Finish the call on your phone.',()=>location.assign('tel:'+number),'Open dialler')
 return true
 }
 const aliases=localList('aliases').filter(a=>a.name===s.toLowerCase())
 const number=(aliases.length===1?aliases[0].to:s).replace(/[ ()-]/g,'')
 if(!/^\+?[0-9]{7,15}$/.test(number)){
 tell('No exact phone match. Enter the full number or save a voice name in Replies.');return true
 }
 review('Call '+(aliases.length?s:number)+'?',number+'\nCheck every digit. Confirm in your phone app.',()=>location.assign('tel:'+number),'Allow & open dialler')
 return true
}
function socialCommand(s){
 const m=s.match(/^connect with (.{1,70}?) on (instagram|facebook)(?: and(?: write| ask)?)?(?: asking about| about| saying| asking)? (.+)$/i)
 if(!m)return false
 $('socialTo').value=m[1];$('socialApp').value=m[2].toLowerCase()
 $('socialText').value=/ saying /i.test(s)?m[3]:'Hey! Could you tell me a bit more about '+m[3].replace(/[?.]+$/,'')+'?'
 go('social');return true
}
function socialInit(){
 $('socialGo').onclick=()=>{
 const who=$('socialTo').value.trim(),app=$('socialApp').value,msg=$('socialText').value.trim()
 if(!who||!msg||isCode(msg))return $('socialNote').textContent='Check the recipient and remove any sensitive codes.'
 review('Open '+app+'?',who+'\n'+msg+'\nCopy this text and open your inbox. Select the correct conversation and press Send yourself.',async()=>{
 const w=window.open('about:blank','_blank')
 if(w)w.opener=null
 try{await navigator.clipboard.writeText(msg);$('socialNote').textContent='Copied. Check the recipient before pasting.'}catch{$('socialNote').textContent='Copy the draft manually.'}
 if(w)w.location.replace(app==='instagram'?'https://www.instagram.com/direct/inbox/':'https://www.facebook.com/messages/')
 else $('socialNote').textContent+=' Pop-up blocked. Open your inbox manually.'
 },'Allow & copy')
 }
}
