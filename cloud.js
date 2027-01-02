/* ICSE Pro cloud accounts: talks to Supabase over plain fetch (no library).
   Only the PUBLIC project URL and PUBLISHABLE key live here; both are meant to be public.
   Row-level security in the database makes sure each person can only read and write their own row. */
(function(){
const U="https://aidmlkowlusxudotheof.supabase.co",K="sb_publishable_2ElwhCukMJNHW_UXR1fUHQ_jALQFntg",SK="icse_sb";
const CL=window.CL={rec:null,conf:null,recErr:false};

/* ---- session storage (localStorage if "remember me", else sessionStorage) ---- */
CL.sess=function(){for(const st of[localStorage,sessionStorage]){try{const v=st.getItem(SK);if(v){const s=JSON.parse(v);if(s&&s.refresh_token&&s.user)return s}}catch(e){}}return null};
CL.save=function(s,remember){const t={access_token:s.access_token,refresh_token:s.refresh_token,expires_at:s.expires_at||Math.floor(Date.now()/1000)+(s.expires_in||3600),user:{id:s.user.id,email:s.user.email,user_metadata:{username:(s.user.user_metadata||{}).username}}};
 try{localStorage.removeItem(SK);sessionStorage.removeItem(SK)}catch(e){}
 try{(remember===false?sessionStorage:localStorage).setItem(SK,JSON.stringify(t))}catch(e){}return t};
CL.clear=function(){try{localStorage.removeItem(SK);sessionStorage.removeItem(SK)}catch(e){}};

/* ---- low-level request ---- */
async function req(path,o){o=o||{};const body=o.body===undefined?undefined:JSON.stringify(o.body);const h={apikey:K,"Content-Type":"application/json"};if(o.token)h.Authorization="Bearer "+o.token;if(o.prefer)h.Prefer=o.prefer;
 const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),20000);
 try{const r=await fetch(U+path,{method:o.method||"GET",headers:h,body,signal:ac.signal,keepalive:document.hidden&&!!body&&body.length<20000});
  let d=null;const t=await r.text();try{d=t?JSON.parse(t):null}catch(e){}
  return{ok:r.ok,status:r.status,data:d}}
 catch(e){return{ok:false,status:0,data:null}}
 finally{clearTimeout(tm)}}

/* ---- friendly error text (never shows raw codes) ---- */
CL.wait=0;
CL.err=function(r){CL.wait=0;const d=r.data||{},c=d.error_code||"",m=String(d.msg||d.message||d.error_description||d.error||"").toLowerCase();
 if(r.status===0)return"Couldn’t reach the server. Check your internet and try again";
 if(c=="invalid_credentials"||m.includes("invalid login"))return"Wrong email or password";
 if(c=="email_not_confirmed")return"Confirm your email first. Check your inbox and spam folder";
 if(c=="user_already_exists"||c=="email_exists"||m.includes("already registered"))return"An account with that email already exists. Sign in instead";
 if(c=="weak_password")return"That password is too easy to guess. Use 8 or more letters and numbers";
 if(c=="same_password")return"Choose a different password from the old one";
 if(c=="email_address_not_authorized"||m.includes("not authorized"))return"Sign-ups are not open yet. This is not your fault";
 /* The account server limits emails in two ways: one email per address per minute ("only request this after N seconds"),
    and a cap on all emails sent by the site per hour ("email rate limit exceeded"). A third limit is per network address. */
 if(c=="over_email_send_rate_limit"||c=="over_request_rate_limit"||r.status===429){
  const sm=m.match(/after (\d+) second/);
  if(sm){CL.wait=Math.min(120,Math.max(3,+sm[1]));return"An email was just sent to this address. Wait "+CL.wait+" seconds before asking for another one"}
  if(c=="over_email_send_rate_limit"||m.includes("email rate limit")){CL.wait=20;return"Our email service is busy right now, so the email couldn’t be sent. This isn’t your fault. Wait a few minutes and try again"}
  CL.wait=15;return"Too many people are signing in from your network right now. Shared Wi-Fi can do this. Wait a minute and try again"}
 if(c=="signup_disabled")return"Sign-ups are switched off right now";
 /* only a refused new account means a name that is taken. Any other database error is the server's own trouble */
 if(m.includes("database error saving"))return"That username is taken. Try another";
 if(r.status>=500)return"The account server had a short problem. Try again in a minute";
 return"Something went wrong. Try again"};

/* ---- token handling ---- */
let rp=null;
async function refresh(){if(rp)return rp;rp=(async()=>{const s=CL.sess();if(!s)return null;
 const r=await req("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:{refresh_token:s.refresh_token}});
 if(r.ok&&r.data&&r.data.access_token){const rem=!!localStorage.getItem(SK);return CL.save({...r.data,user:r.data.user||s.user},rem)}
 /* signed out only when the account server itself says no. A page from something in between (r.data is null then) is not an answer */
 const d=r.data;if(d&&(r.status===400||((r.status===401||r.status===403)&&(d.error_code||d.error||d.msg)))){CL.clear();return"expired"}return null})();
 try{return await rp}finally{rp=null}}
async function tok(){let s=CL.sess();if(!s)return null;
 if(s.expires_at-60<Date.now()/1000){const n=await refresh();if(n==="expired")return"expired";if(n)s=n}
 return s.access_token}
async function authed(path,o){o=o||{};let t=await tok();if(!t||t==="expired")return{ok:false,status:401,data:null,expired:true};
 let r=await req(path,{...o,token:t});
 if(r.status===401){const n=await refresh();if(n==="expired")return{...r,expired:true};if(n){r=await req(path,{...o,token:n.access_token})}}
 return r}

/* ---- accounts ---- */
CL.available=async function(u){const r=await req("/rest/v1/rpc/username_available",{method:"POST",body:{u}});return r.ok?r.data===true:null};
/* A new username. The server checks it, and changes both copies it keeps in one step. Signing in is by email, so nothing else changes. */
CL.rename=async function(u){const r=await authed("/rest/v1/rpc/change_username",{method:"POST",body:{u}});
 if(r.expired)return{error:"Your sign-in has run out. Sign out, then sign in again"};
 if(r.status===404)return{error:"Usernames can’t be changed just now. Try again later"};
 if(!r.ok)return{error:CL.err(r)};
 if(r.data==="taken")return{error:"That username is taken. Try another"};
 if(r.data!=="ok")return{error:"That username didn’t work. Try another"};
 const s=CL.sess();if(s){s.user.user_metadata={username:u};CL.save(s,!!localStorage.getItem(SK))}
 return{ok:true}};
CL.signUp=async function(username,email,password){
 const a=await CL.available(username);if(a===false)return{error:"That username is taken. Try another"};
 const r=await req("/auth/v1/signup?redirect_to="+encodeURIComponent(location.origin+"/"),{method:"POST",body:{email,password,data:{username}}});
 if(!r.ok)return{error:CL.err(r)};
 const d=r.data||{};if(d.access_token&&d.user)return{session:d};
 /* With email confirmation on, the server answers "success" even when the email is already registered.
    An empty identities list is how it tells us that a confirmed account already uses this email. */
 if(Array.isArray(d.identities)&&d.identities.length===0)return{error:"This email already has an account. Use “Sign in”, or “Forgot password?” if you don’t remember it"};
 const old=!!d.created_at&&Date.now()-Date.parse(d.created_at)>60000;
 return{pending:true,repeat:old,username:(d.user_metadata&&d.user_metadata.username)||username}};
CL.resend=async function(email){const r=await req("/auth/v1/resend?redirect_to="+encodeURIComponent(location.origin+"/"),{method:"POST",body:{type:"signup",email}});return r.ok?{ok:true}:{error:CL.err(r)}};
CL.signIn=async function(email,password){
 const r=await req("/auth/v1/token?grant_type=password",{method:"POST",body:{email,password}});
 if(!r.ok||!r.data||!r.data.access_token)return{error:CL.err(r),unconfirmed:!!(r.data&&r.data.error_code=="email_not_confirmed")};
 return{session:r.data}};
CL.recover=async function(email){
 const r=await req("/auth/v1/recover?redirect_to="+encodeURIComponent(location.origin+"/"),{method:"POST",body:{email}});
 return r.ok?{ok:true}:{error:CL.err(r)}};
CL.setPassword=async function(token,password){
 const r=await req("/auth/v1/user",{method:"PUT",token,body:{password}});
 return r.ok?{user:r.data}:{error:CL.err(r)}};
CL.userOf=async function(token){const r=await req("/auth/v1/user",{token});return r.ok?r.data:null};
CL.logout=async function(){const s=CL.sess();if(s)try{await req("/auth/v1/logout",{method:"POST",token:s.access_token})}catch(e){}CL.clear()};
CL.del=async function(){const r=await authed("/rest/v1/rpc/delete_my_account",{method:"POST",body:{}});if(r.ok){CL.clear();return{ok:true}}return{error:r.expired?"Your sign-in has run out. Sign in again first":CL.err(r)}};

/* ---- per-user data ---- */
CL.pull=async function(){const s=CL.sess();if(!s)return{error:"none"};
 const r=await authed("/rest/v1/user_data?select=json,ts&user_id=eq."+encodeURIComponent(s.user.id));
 if(r.expired)return{expired:true};if(!r.ok)return{error:CL.err(r)};
 return{row:r.data&&r.data[0]||null}};
/* Saves only if the copy online is still the one this device last read or wrote (seen = its ts, null = there was none).
   {clash:true} means another device saved in between, so nothing was overwritten: read, join and try again. */
CL.put=async function(obj,seen){const s=CL.sess();if(!s)return{error:"none"};const b={json:obj,ts:obj.ts,updated_at:new Date().toISOString()};
 const r=seen==null?await authed("/rest/v1/user_data",{method:"POST",prefer:"return=minimal",body:{user_id:s.user.id,...b}})
  :await authed("/rest/v1/user_data?select=ts&user_id=eq."+encodeURIComponent(s.user.id)+"&ts=eq."+(+seen),{method:"PATCH",prefer:"return=representation",body:b});
 if(r.expired)return{expired:true};if(r.status===409||(r.ok&&seen!=null&&!(r.data&&r.data.length)))return{clash:true};return r.ok?{ok:true}:{error:CL.err(r)}};

/* ---- joining two copies of one student's work ----
   b = the last copy both devices had, l = this device, r = online. What only one side changed is taken from that side.
   What both changed is joined piece by piece, and only a single value that both changed goes to the newer copy.
   Without b records of work are added together and settings come from the newer copy. A device that never had this account before (l.nw)
   counts as the older one, so an empty start here can never replace what is online. */
const isO=x=>!!x&&typeof x=="object"&&!Array.isArray(x);
const can=CL.can=x=>x===undefined?"":Array.isArray(x)?"["+x.map(can).join()+"]":isO(x)?"{"+Object.keys(x).filter(k=>x[k]!==undefined).sort().map(k=>JSON.stringify(k)+":"+can(x[k])).join()+"}":JSON.stringify(x);
const RECS=["done","leaks","mocks","log","dc","conf","hist","ev","rv","cd","tk","dy","nt","pq"];
const who=(x,p)=>p=="hist"?String(x.l||x.n+"|"+String(x.o||"").length):!isO(x)?can(x):x.id!==undefined?"#"+x.id:/^ia\./.test(p)?x.t:p=="leaks"?can({...x,f:undefined}):can(x);
function lists(b,l,r,p,ln){const map=a=>{const m=new Map(),n={};(Array.isArray(a)?a:[]).forEach(x=>{if(x==null)return;let k=who(x,p);n[k]=(n[k]||0)+1;if(n[k]>1)k+="~"+n[k];m.set(k,x)});return m};
 const B=map(b),L=map(l),R=map(r),one=[...(ln?L:R).keys()],two=[...(ln?R:L).keys()],has=new Set(one);
 two.forEach((k,i)=>{if(has.has(k))return;let j=i-1,n=i+1;while(j>=0&&!has.has(two[j]))j--;while(j<0&&n<two.length&&!has.has(two[n]))n++;one.splice(j>=0?one.indexOf(two[j])+1:n<two.length?one.indexOf(two[n]):one.length,0,k);has.add(k)});
 return one.map(k=>{const x=L.get(k),y=R.get(k);if(x!==undefined&&y!==undefined)return join(B.get(k),x,y,p+".",ln);
  const z=x===undefined?y:x;if(!B.has(k))return z;if(p=="hist")return x;return can(z)===can(B.get(k))?undefined:z}).filter(x=>x!==undefined)}
function join(b,l,r,p,ln){const cl=can(l),cr=can(r),cb=can(b);if(cl===cr||cr===cb)return l;if(cl===cb)return r;
 if(Array.isArray(l)&&Array.isArray(r))return lists(b,l,r,p,ln);
 if(isO(l)&&isO(r)){const o={};new Set([...Object.keys(l),...Object.keys(r)]).forEach(k=>{const v=join(isO(b)?b[k]===undefined&&p=="log"?0:b[k]:undefined,l[k],r[k],p?p+"."+k:k,ln);if(v!==undefined)o[k]=v});return o}
 if(/^log\./.test(p)&&typeof l=="number"&&typeof r=="number")return b===undefined?Math.max(l,r):Math.max(0,l+r-b);
 if(/^(rv|tk|nt\.p|nt\.b)\./.test(p)&&l&&r)return l>r?l:r;/* the later day a chapter was studied, or a common mistake was marked as known. In the notes: the further place */
 return l===undefined?r:r===undefined?l:ln?l:r}
CL.join=function(b,l,r){const nw=!!l.nw,ln=!nw&&(l.ts||0)>=(r.ts||0);let o;if(b)o=join(b,l,r,"",ln);else{const a=ln?l:r,z=ln?r:l;o={...z,...a};if(nw)o.ch={...l.ch,...r.ch};(nw?RECS.concat("tasks","marks","ia"):RECS).forEach(k=>{const v=join(undefined,l[k],r[k],k,ln);if(v!==undefined)o[k]=v})}
 o.ts=Math.max(l.ts||0,r.ts||0);return o};


/* ---- presence (when you were last active) and the owner-only dashboard ---- */
CL.ping=async function(){const r=await authed("/rest/v1/rpc/ping",{method:"POST",body:{}});return r.ok&&r.data===true};
CL.admin=async function(){const r=await authed("/rest/v1/rpc/admin_stats",{method:"POST",body:{}});return r.ok?r.data:null};

/* ---- daily challenge papers: read-only. The database gives them to signed-in students only, and only once their day has come. ---- */
const chE=r=>r.expired?"Your sign-in has run out. Sign out, then sign in again to open the challenge.":r.status===0?"Couldn’t reach the server. Check your internet and try again.":"The challenge couldn’t load. This is a problem on the server’s side, not yours. Try again in a minute.";
CL.chList=async function(){const r=await authed("/rest/v1/challenges?select=id,day,sub,chaps,mins,marks&order=day.desc,id.asc&limit=300");return r.ok&&Array.isArray(r.data)?{rows:r.data}:{error:chE(r)}};
CL.chNext=async function(){const r=await authed("/rest/v1/rpc/challenge_next",{method:"POST",body:{}});return r.ok&&r.data&&r.data[0]||null};
CL.chGet=async function(id,cols){const r=await authed("/rest/v1/challenges?select="+cols.join(",")+"&id=eq."+(+id));return r.ok&&r.data&&r.data[0]?{row:r.data[0]}:{error:chE(r)}};

/* ---- password-reset link: the email link brings the visitor back here with a token in the URL hash ---- */
try{const h=location.hash||"";if(/[#&]type=recovery/.test(h)&&/access_token=/.test(h)){const p=new URLSearchParams(h.slice(1));CL.rec={access_token:p.get("access_token"),refresh_token:p.get("refresh_token"),expires_in:+p.get("expires_in")||3600};history.replaceState(null,"",location.pathname+location.search)}
 else if(/[#&]type=signup/.test(h)&&/access_token=/.test(h)){const p=new URLSearchParams(h.slice(1));CL.conf={access_token:p.get("access_token"),refresh_token:p.get("refresh_token"),expires_in:+p.get("expires_in")||3600};history.replaceState(null,"",location.pathname+location.search)}
 else if(/[#&]error_code=/.test(h)){CL.recErr=true;history.replaceState(null,"",location.pathname+location.search)}}catch(e){}
})();
