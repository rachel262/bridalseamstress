import os, json, urllib.request
T=os.environ['CLOUDFLARE_API_TOKEN']; A=os.environ['CLOUDFLARE_ACCOUNT_ID']
API='https://api.cloudflare.com/client/v4'
DOMAIN='seamspossiblebyjane.com'; PROJECT='seams-possible-by-jane'; TARGET=PROJECT+'.pages.dev'
FWD_TO='seamspossiblebyjane@gmail.com'; FWD_FROM='jane@'+DOMAIN
def call(method,path,body=None):
    req=urllib.request.Request(API+path,method=method,data=json.dumps(body).encode() if body is not None else None,
        headers={'Authorization':'Bearer '+T,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(req) as r: d=json.load(r)
    except urllib.error.HTTPError as e:
        try: d=json.load(e)
        except Exception: d={'success':False,'errors':[str(e)]}
    return d
def show(label,d): print(label,'success=',d.get('success'),'errors=',d.get('errors'))
z=call('GET','/zones?name='+DOMAIN); zone=(z.get('result') or [{}])[0]; ZID=zone.get('id')
print('zone',ZID,zone.get('status'))
# custom domains on Pages
for name in [DOMAIN,'www.'+DOMAIN]:
    show('pages domain '+name, call('POST',f'/accounts/{A}/pages/projects/{PROJECT}/domains',{'name':name}))
# DNS: point root + www at Pages, drop old Spaceship hosting and Spacemail records
recs=call('GET',f'/zones/{ZID}/dns_records?per_page=100'); show('list dns',recs)
for r in recs.get('result') or []:
    print('REC',r['type'],r['name'],r['content'][:60])
    old_web = r['name'] in (DOMAIN,'www.'+DOMAIN) and r['type'] in ('A','AAAA','CNAME') and r['content']!=TARGET
    old_mail = r['type']=='MX' or (r['type']=='TXT' and 'spacemail' in r['content']) or (r['type']=='SRV' and 'spacemail' in r['content'])
    if old_web or old_mail:
        show('delete '+r['type']+' '+r['name'], call('DELETE',f"/zones/{ZID}/dns_records/{r['id']}"))
for name in [DOMAIN,'www.'+DOMAIN]:
    show('cname '+name, call('POST',f'/zones/{ZID}/dns_records',{'type':'CNAME','name':name,'content':TARGET,'proxied':True,'ttl':1}))
# Email routing: forward jane@ to her Gmail (she must click Cloudflare's verify email once)
show('add destination', call('POST',f'/accounts/{A}/email/routing/addresses',{'email':FWD_TO}))
show('enable routing', call('POST',f'/zones/{ZID}/email/routing/dns',{}))
show('enable routing (old)', call('POST',f'/zones/{ZID}/email/routing/enable',{}))
show('rule', call('POST',f'/zones/{ZID}/email/routing/rules',{'name':'jane to gmail','enabled':True,
    'matchers':[{'type':'literal','field':'to','value':FWD_FROM}],'actions':[{'type':'forward','value':[FWD_TO]}]}))
print('pages domains:',[ (d.get('name'),d.get('status')) for d in (call('GET',f'/accounts/{A}/pages/projects/{PROJECT}/domains').get('result') or [])])
