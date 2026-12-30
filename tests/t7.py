import os as _os
HERE=_os.path.dirname(_os.path.abspath(__file__)); ROOT=_os.path.dirname(HERE)
import json, time, io, base64
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
BASE='http://127.0.0.1:8766/index.html'
res=[]
def check(n,ok,info=''):
    res.append((n,ok)); print(('PASS ' if ok else 'FAIL ')+n+((' | '+str(info)[:260]) if info else ''),flush=True)

rng=np.random.default_rng(1)
from PIL import ImageDraw, ImageFilter
def noisy(w,h):
    """a photo-like page: paper gradient, ruled lines, handwriting-like scribbles, light sensor noise"""
    yy,xx=np.mgrid[0:h,0:w]
    base=(225+20*np.sin(xx/900.0)+15*np.cos(yy/700.0)).clip(0,255)
    a=np.stack([base,base*0.98,base*0.94],axis=-1).astype(np.uint8)
    im=Image.fromarray(a); d=ImageDraw.Draw(im)
    for y in range(120,h,110): d.line([(80,y),(w-80,y)],fill=(150,170,210),width=3)
    for y in range(160,h-100,110):
        x=120
        while x<w-200:
            seg=int(rng.integers(30,160)); d.line([(x,y),(x+seg//2,y-int(rng.integers(20,60))),(x+seg,y)],fill=(20,20,70),width=int(rng.integers(4,8)))
            x+=seg+int(rng.integers(15,50))
    im=im.filter(ImageFilter.GaussianBlur(1.2))
    n=rng.normal(0,4,(h,w,3))
    return Image.fromarray((np.asarray(im).astype(np.float32)+n).clip(0,255).astype(np.uint8))
# 1: big landscape phone-style photo with EXIF orientation 6 (needs a 90-degree turn)
im=noisy(4000,3000); ex=im.getexif(); ex[0x0112]=6
im.save(HERE+'/big_rot.jpg',quality=95,exif=ex)
# 2: big plain photo
noisy(4000,3000).save(HERE+'/big.jpg',quality=95)
# 3: small image (kept as is)
Image.new('RGB',(600,400),(250,250,250)).save(HERE+'/small.png')
import os
print('sizes MB:',{f:round(os.path.getsize(HERE+'/'+f)/1e6,2) for f in ['big_rot.jpg','big.jpg','small.png']})

def patch(r):
    body=open(ROOT+'/index.html',encoding='utf-8').read()
    body=body.replace('https://generativelanguage.googleapis.com/v1beta/models/','https://fakegem.test/v1beta/models/')
    r.fulfill(status=200,body=body,headers={'content-type':'text/html; charset=utf-8'})

with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_context(viewport={'width':390,'height':844}).new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    reqs=[]
    def gem(route,req):
        m=req.method
        h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
        if m=='OPTIONS': return route.fulfill(status=204,headers=h)
        reqs.append({'url':req.url,'body':req.post_data,'m':m})
        if 'streamGenerateContent' in req.url:
            sse=''.join('data: '+json.dumps({'candidates':[{'content':{'parts':[{'text':t}]}}]})+'\r\n\r\n' for t in ['**Marks: 2/3**\n','✅ Good key points\n','💡 Add the unit'])
            return route.fulfill(status=200,headers={**h,'content-type':'text/event-stream'},body=sse)
        return route.fulfill(status=200,headers={**h,'content-type':'application/json'},body='{"models":[]}')
    pg.route('**/fakegem.test/**',gem)
    pg.route('**/aidmlkowlusxudotheof.supabase.co/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'application/json'},body='{}') if r.request.method!='OPTIONS' else r.fulfill(status=204,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}))
    pg.route('**/_vercel/**',lambda r:r.fulfill(status=200,body='',headers={'content-type':'application/javascript'}))
    pg.route('**/index.html',patch)
    pg.goto(BASE); pg.wait_for_timeout(500)
    pg.evaluate('''()=>{sessionStorage.setItem("booted",1);localStorage.setItem("icse_acc",JSON.stringify({tester:{s:"x",h:"y"}}));localStorage.setItem("icse_cur","tester")}''')
    pg.goto(BASE); pg.wait_for_timeout(900)
    pg.evaluate('localStorage.setItem(kk(),"AQ.test")')
    pg.evaluate('go("ck")'); pg.wait_for_timeout(300)
    check('page loads without errors',not errs,errs)
    check('connection hint for Google is in the page',pg.evaluate('!!document.querySelector("link[rel=preconnect][href*=generativelanguage]")'))

    # warm-up: focusing the boxes opens the connection once
    pg.focus('#ckq'); pg.wait_for_timeout(300); pg.focus('#cka'); pg.wait_for_timeout(300)
    warm=[r for r in reqs if 'pageSize=1' in r['url']]
    check('warm-up call goes out once for two focuses',len(warm)==1,len(warm))

    # ---- big rotated photo
    pg.set_input_files('#ckf',HERE+'/big_rot.jpg'); pg.wait_for_timeout(2500)
    info=pg.evaluate('''async()=>{const f=ckF[0];const t0=performance.now();const o=await imgPrep(f);const ms=performance.now()-t0;
      const im=new Image();im.src="data:"+o.type+";base64,"+o.data;await im.decode();return{type:o.type,len:o.data.length,orig:f.size,w:im.naturalWidth,h:im.naturalHeight,ms:Math.round(ms)}}''')
    print('   prepared:',info)
    check('big photo is shrunk to JPEG, at least 8x smaller',info['type']=='image/jpeg' and info['len']*0.75*8<info['orig'],info)
    check('longest side is 2000 px or less',max(info['w'],info['h'])<=2000,info)
    check('phone rotation is applied (portrait after turn), shape kept',info['h']>info['w'] and abs(info['w']/info['h']-0.75)<0.02,info)
    check('already prepared when the button is pressed (instant)',info['ms']<200,info)

    # ---- press the button with a question and the photo
    pg.fill('#ckq','State Newton\u2019s second law.'); pg.fill('#ckm','3')
    n0=len(reqs); pg.click('#p-ck button[onclick^=ckGo]'); pg.wait_for_timeout(1800)
    stream=[r for r in reqs[n0:] if 'streamGenerateContent' in r['url']]
    check('one streamed request is sent',len(stream)==1,len(stream))
    if stream:
        j=json.loads(stream[0]['body']); parts=j['contents'][0]['parts']; img=[x for x in parts if 'inline_data' in x]
        check('request carries the small JPEG, not the original',len(img)==1 and img[0]['inline_data']['mime_type']=='image/jpeg' and len(img[0]['inline_data']['data'])==info['len'],(len(img),len(stream[0]['body'])))
        check('request is well under 1 MB',len(stream[0]['body'])<1_000_000,len(stream[0]['body']))
        gc=j['generationConfig']
        check('quick settings kept: minimal thinking and short output cap',gc.get('maxOutputTokens')==2000 and gc.get('thinkingConfig',{}).get('thinkingLevel')=='minimal',gc)
    out=pg.evaluate('document.getElementById("cko").textContent')
    check('feedback is shown',('Marks: 2/3' in out) and ('Add the unit' in out),out[:120])

    # ---- plain big photo, no rotation
    pg.evaluate('ckRm()'); pg.set_input_files('#ckf',HERE+'/big.jpg'); pg.wait_for_timeout(2500)
    i2=pg.evaluate('''async()=>{const f=ckF[0];const o=await imgPrep(f);const im=new Image();im.src="data:"+o.type+";base64,"+o.data;await im.decode();return{type:o.type,len:o.data.length,orig:f.size,w:im.naturalWidth,h:im.naturalHeight}}''')
    check('plain big photo: 2000 x 1500 JPEG',i2['type']=='image/jpeg' and i2['w']==2000 and i2['h']==1500,i2)

    # ---- small image is sent as it is
    pg.evaluate('ckRm()'); pg.set_input_files('#ckf',HERE+'/small.png'); pg.wait_for_timeout(700)
    i3=pg.evaluate('''async()=>{const f=ckF[0];const o=await imgPrep(f);const raw=await b64(f);return{type:o.type,same:o.data===raw,orig:f.size}}''')
    check('small image is left untouched',i3['type']=='image/png' and i3['same'],i3)

    # ---- an unsupported type falls back to the original bytes
    i4=pg.evaluate('''async()=>{const f=new File([new Uint8Array([1,2,3,4,5])],"x.heic",{type:"image/heic"});const o=await imgPrep(f);const raw=await b64(f);return{type:o.type,same:o.data===raw}}''')
    check('unsupported photo type is sent as it was',i4['type']=='image/heic' and i4['same'],i4)
    i5=pg.evaluate('''async()=>{const f=new File([new Uint8Array([1,2,3,4,5])],"broken.jpg",{type:"image/jpeg"});const o=await imgPrep(f);const raw=await b64(f);return{type:o.type,same:o.data===raw}}''')
    check('a file that cannot be decoded falls back instead of failing',i5['type']=='image/jpeg' and i5['same'],i5)

    # ---- text-only answer still works
    pg.evaluate('ckRm()'); pg.fill('#cka','Force equals mass times acceleration, F = ma.')
    n0=len(reqs); pg.click('#p-ck button[onclick^=ckGo]'); pg.wait_for_timeout(1500)
    st=[r for r in reqs[n0:] if 'streamGenerateContent' in r['url']]
    ok=len(st)==1 and 'inline_data' not in st[0]['body']
    check('typed answer without a photo: one request, no image',ok,len(st))
    check('no page errors',not errs,errs)
    b.close()
bad=[n for n,ok in res if not ok]
print('\nTOTAL',len(res),'FAILED',bad)
