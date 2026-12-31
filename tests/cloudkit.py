"""a pretend account server that really keeps the row, so two devices can share it (same rules as the real one)"""
import json,re
import kit
def jsonb(x):
    """Postgres gives keys back in its own order"""
    if isinstance(x,dict): return {k:jsonb(x[k]) for k in sorted(x,key=lambda k:(len(k),k))}
    return [jsonb(y) for y in x] if isinstance(x,list) else x
class Cloud:
    def __init__(s,row=None): s.row=row; s.puts=0; s.clash=0; s.down=False; s.before=None; s.taken={'taken_name'}; s.asked=[]; s.rename=200
    def attach(s,g):
        def h(route,req):
            if req.method=='OPTIONS': return route.fulfill(status=204,headers=kit.CORS)
            u=req.url; H={**kit.CORS,'content-type':'application/json'}; b='{}'
            if s.down: return route.abort()
            if '/rest/v1/user_data' in u:
                if req.method=='GET': b=json.dumps([s.row] if s.row else [])
                else:
                    if s.before: f,s.before=s.before,None; f()
                    j=json.loads(req.post_data); new={'json':jsonb(j['json']),'ts':j['ts']}
                    if req.method=='PATCH':
                        m=re.search(r'[?&]ts=eq\.(\d+)',u)
                        if not s.row or str(s.row['ts'])!=m.group(1): s.clash+=1; return route.fulfill(status=200,headers=H,body='[]')
                        s.row=new; s.puts+=1; return route.fulfill(status=200,headers=H,body=json.dumps([{'ts':j['ts']}]))
                    if s.row and 'on_conflict' not in u: s.clash+=1; return route.fulfill(status=409,headers=H,body='{"code":"23505"}')
                    s.row=new; s.puts+=1; return route.fulfill(status=201,headers=H,body='')
            elif '/auth/v1/token' in u or '/auth/v1/signup' in u: b=json.dumps(kit.SESS)
            elif 'user' in u and '/auth/' in u: b=json.dumps(kit.USER)
            elif 'change_username' in u: # the answers of the function in docs/change_username.sql
                n=json.loads(req.post_data)['u']; s.asked.append([n,req.headers.get('authorization')])
                if s.rename!=200: return route.fulfill(status=s.rename,headers=H,body='{"code":"PGRST202"}' if s.rename==404 else '{}')
                b=json.dumps('bad' if not re.fullmatch('[a-z0-9_]{3,20}',n) else 'taken' if n in s.taken else 'ok')
            elif 'username_available' in u: b='true'
            elif '/challenges' in u or 'challenge_next' in u: b='[]'
            elif 'ping' in u: b='false'
            return route.fulfill(status=200,headers=H,body=b)
        g.route('**/*supabase.co/**',h)
SIGNED='''()=>{localStorage.setItem("icse_sb",JSON.stringify({access_token:"AAA",refresh_token:"RRR",expires_at:9999999999,user:{id:"11111111-1111-1111-1111-111111111111",email:"kid@example.com",user_metadata:{username:"student1234"}}}));sessionStorage.setItem("booted",1)}'''
