"""Opt-in Gmail rules. No incoming text becomes a command."""
import base64, re, time
from email.message import EmailMessage
from email import policy
from email.utils import getaddresses

TOPICS={
 'hours': ('What are your opening hours?', 'What time do you open?', 'When are you open?'),
 'prices': ('What are your prices?', 'Can you send your price list?', 'How much does it cost?'),
 'availability': ('Are you available?', 'Are you free?', 'Can you talk?')
}
def normal(text):
    return ' '.join(text.casefold().split()).rstrip('?.!')
def eligible(m,owner,rule):
    flags=set(m.get('labelIds',[]))
    if not {'INBOX','UNREAD'}<=flags or flags & {'CATEGORY_PROMOTIONS','CATEGORY_SOCIAL','CATEGORY_UPDATES','CATEGORY_FORUMS','SPAM','TRASH','SENT','DRAFT'}:
        return
    payload=m.get('payload',{})
    if payload.get('mimeType')!='text/plain' or payload.get('parts') or payload.get('filename'):return
    h={}
    for record in payload.get('headers',[]):
        k=record['name'].lower()
        if k in h and k in ('from','to','subject','message-id','authentication-results'):return
        h.setdefault(k,record['value'])
    if any(k in h for k in ('reply-to','auto-submitted','precedence','list-id','list-unsubscribe','cc','bcc','return-receipt-to','resent-from','references','in-reply-to','x-auto-response-suppress')):return
    sender=getaddresses([h.get('from','')])
    recipient=getaddresses([h.get('to','')])
    if len(sender)!=1 or len(recipient)!=1 or recipient[0][1].lower()!=owner.lower():return
    addr=sender[0][1].lower()
    if not re.fullmatch(r'[a-z0-9_+.-]{1,64}@[a-z0-9.-]+\.[a-z]{2,}',addr) or addr==owner.lower():return
    if re.search(r'no.?reply|automated|mailer.daemon|notification|bounce|newsletter',addr):return
    if rule['mode']=='Trusted' and addr!=rule['sender']:return
    auth=' '.join(h.get('authentication-results','').lower().split())
    domain=re.escape(addr.rsplit('@',1)[1])
    if not auth.startswith('mx.google.com;') or not re.search(r'\bdmarc=pass\b[^;]*\bheader\.from='+domain+r'(?:\s|;|$)',auth):return
    message_id=h.get('message-id','')
    if not re.fullmatch(r'<[^\s<>]{1,190}>',message_id):return
    subject=h.get('subject','')
    if not re.fullmatch(r'[\w ?!.-]{0,90}',subject) or re.search(r'refund|credit|password|otp|payment|urgent|invoice|complaint|bank|pin\b|code|verification|legal|emergency|unsubscribe|order|\d{4}',subject,re.I):return
    try:
        raw=payload['body']['data']
        if len(raw)>500:return
        text=base64.urlsafe_b64decode(raw+'===').decode()
    except (KeyError,TypeError,ValueError):return
    if normal(text) not in {normal(t) for t in TOPICS[rule['topic']]}:return
    return addr,message_id,subject

def compose(match,reply,thread):
    address,mid,subject=match
    msg=EmailMessage(policy=policy.SMTP)
    msg['To']=address
    msg['Subject']='Re: '+subject
    msg['In-Reply-To']=mid
    msg['References']=mid
    msg['Auto-Submitted']='auto-replied'
    msg.set_content('Automated reply from Jerry\n\n'+reply)
    return {'threadId':thread,'raw':base64.urlsafe_b64encode(msg.as_bytes()).decode()}
