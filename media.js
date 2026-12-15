function mediaCommand(s){
 const t=s.trim().replace(/[.?!]$/,'')
 let m
 if(/^create (?:a )?(?:new )?youtube channel/i.test(t)){$('channel').click();return true}
 if((m=t.match(/^create (?:an? )?(?:new )?album(?: (?:called |named )?(.+))?$/i))){
 go('media');$('albumName').value=m[1]||''
 if(m[1])$('newAlbum').click();else $('albumName').focus()
 return true
 }
 if((m=t.match(/^upload (?:this |a )?(video|photo|picture)(?: (?:to|in|on) (?:the )?(?:album )?(.+))?$/i))){
 go('media')
 const dest=m[2]||''
 if(!dest){$('mediaStatus').textContent='Choose an album or YouTube and select the file first.';return true}
 const yt=/^youtube$/i.test(dest)
 if(!yt)$('albumName').value=dest
 const f=$('pickMedia').files?.[0]
 if(!f||f.type.startsWith('video')!==(m[1].toLowerCase()==='video')){
 $('mediaStatus').textContent='Select the correct file and review the destination.';return true
 }
 $(yt?'ytUpload':'photosUpload').click();return true
 }
 return false
}
function mediaInit(){
 $('channel').onclick=()=>link('Open YouTube channel setup?','https://www.youtube.com/channel_switcher','Check the signed-in Google account and complete creation on YouTube.')
 $('newAlbum').onclick=()=>authorise({kind:'album',title:$('albumName').value.trim()},r=>{$('mediaStatus').textContent=r.message})
 $('photosUpload').onclick=()=>uploadMedia('photos')
 $('ytUpload').onclick=()=>uploadMedia('youtube')
}
async function uploadMedia(kind){
 const status=$('mediaStatus')
 const file=$('pickMedia').files[0],title=$(kind==='photos'?'albumName':'videoTitle').value.trim()
 if(!file||!title||file.size>25000000||!file.size||!['image/jpeg','image/png','video/mp4'].includes(file.type)||kind==='youtube'&&file.type!=='video/mp4'){
 status.textContent='Check the title or album name, file type and 25 MB limit.';return
 }
 try{
 const bytes=await file.arrayBuffer()
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')
 const p=await api('prepare',{kind,title,hash,size:String(file.size),mime:file.type})
 const cancel=()=>api('decide',{id:p.id,choice:'decline'}).catch(()=>{})
 if(dialog.open)return cancel()
 review(kind==='youtube'?'Upload privately to YouTube?':'Upload to Google Photos?',user.email+'\n'+file.name+' • '+file.size+' bytes\n'+title+'\nThis sends your file through Jerry to Google. Check the account and sharing settings.',async()=>{
 status.textContent='Uploading…'
 try{
 const response=await fetch('/upload',{method:'POST',headers:{'Content-Type':'application/octet-stream','X-Jerry-Approval':p.id},body:bytes})
 const data=await response.json()
 status.textContent=response.ok?data.message:data.detail
 if(response.ok&&$('pickMedia').files[0]===file)$('pickMedia').value=''
 }catch{status.textContent='Delivery unknown. Check the destination before retrying.'}
 },'Allow & upload',cancel)
 }catch(e){status.textContent=e.message}
}
