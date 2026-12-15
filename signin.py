"""Supabase Auth server-side PKCE flow. Provider secrets stay at Supabase."""
import os,base64,hashlib,re,time
from urllib.parse import urlencode
import httpx
from fastapi import HTTPException

base=os.getenv('SUPABASE_URL','').rstrip('/')
public=os.getenv('SUPABASE_PUBLISHABLE_KEY','')
def configured():
    return bool(re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co',base) and public.startswith('sb_publishable_'))

def authorize(origin,verifier):
    challenge=base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip('=')
    return base+'/auth/v1/authorize?'+urlencode(dict(provider='google',redirect_to=origin+'/auth/finish',
        code_challenge=challenge,code_challenge_method='s256',prompt='select_account'))

async def exchange(code,verifier):
    try:
        async with httpx.AsyncClient(headers={'apikey':public},timeout=20) as c:
            res=await c.post(base+'/auth/v1/token?grant_type=pkce',json={'auth_code':code,'code_verifier':verifier})
            res.raise_for_status()
            data=res.json()
            profile=await c.get(base+'/auth/v1/user',headers={'Authorization':'Bearer '+data['access_token']})
            profile.raise_for_status()
            user=profile.json()
            if not user.get('email_confirmed_at') or user.get('app_metadata',{}).get('provider')!='google':
                raise HTTPException(403,'Use a confirmed Google account.')
            if not user.get('id') or not user.get('email') or data['user']['id']!=user['id']:
                raise HTTPException(403,'Account mismatch.')
            expires=min(time.time()+3600,float(data['expires_at']))-20
            if expires<=time.time():raise HTTPException(401,'Expired session.')
            return user['id'],user['email'].lower(),expires
    except (httpx.HTTPError,ValueError,KeyError,TypeError):
        raise HTTPException(401,'Sign-in could not be verified. Start again.')
