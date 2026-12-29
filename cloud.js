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
async function req(path,o){o=o||{};const h={apikey:K,"Content-Type":"application/json"};if(o.token)h.Authorization="Bearer "+o.token;if(o.prefer)h.Prefer=o.prefer;
 const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),20000);
 try{const r=await fetch(U+path,{method:o.method||"GET",headers:h,body:o.body===undefined?undefined:JSON.stringify(o.body),signal:ac.signal});
  let d=null;const t=await r.text();try{d=t?JSON.parse(t):null}catch(e){}
  return{ok:r.ok,status:r.status,data:d}}
 catch(e){return{ok:false,status:0,data:null}}
 finally{clearTimeout(tm)}}

/* ---- friendly error text (never shows raw codes) ---- */
CL.wait=0;
CL.err=function(r){CL.wait=0;const d=r.data||{},c=d.error_code||"",m=String(d.msg||d.message||d.error_description||d.error||"").toLowerCase();
 if(r.status===0)return"COULDN’T REACH THE SERVER. CHECK YOUR INTERNET AND TRY AGAIN";
 if(c=="invalid_credentials"||m.includes("invalid login"))return"WRONG EMAIL OR PASSWORD";
 if(c=="email_not_confirmed")return"CONFIRM YOUR EMAIL FIRST (CHECK YOUR INBOX AND SPAM FOLDER)";
 if(c=="user_already_exists"||c=="email_exists"||m.includes("already registered"))return"AN ACCOUNT WITH THAT EMAIL ALREADY EXISTS. SIGN IN INSTEAD";
 if(c=="weak_password")return"PASSWORD TOO WEAK. USE 8+ CHARACTERS WITH LETTERS AND NUMBERS";
 if(c=="same_password")return"CHOOSE A DIFFERENT PASSWORD FROM THE OLD ONE";
 if(c=="email_address_not_authorized"||m.includes("not authorized"))return"SIGN-UPS ARE NOT OPEN YET. THE SITE OWNER STILL NEEDS TO FINISH EMAIL SETUP. THIS IS NOT YOUR FAULT";
 /* The account server limits emails in two ways: one email per address per minute ("only request this after N seconds"),
    and a cap on all emails sent by the site per hour ("email rate limit exceeded"). A third limit is per network address. */
 if(c=="over_email_send_rate_limit"||c=="over_request_rate_limit"||r.status===429){
  const sm=m.match(/after (\d+) second/);
  if(sm){CL.wait=Math.min(120,Math.max(3,+sm[1]));return"AN EMAIL WAS JUST SENT TO THIS ADDRESS. WAIT "+CL.wait+" SECONDS BEFORE ASKING FOR ANOTHER ONE"}
  if(c=="over_email_send_rate_limit"||m.includes("email rate limit")){CL.wait=20;return"OUR EMAIL SERVICE IS BUSY RIGHT NOW, SO THE EMAIL COULDN’T BE SENT. THIS ISN’T YOUR FAULT. WAIT A FEW MINUTES AND PRESS ENTER AGAIN"}
  CL.wait=15;return"A LOT OF REQUESTS ARE COMING FROM YOUR NETWORK RIGHT NOW (SHARED WI-FI CAN DO THIS). WAIT A MINUTE AND TRY AGAIN"}
 if(c=="signup_disabled")return"SIGN-UPS ARE SWITCHED OFF RIGHT NOW";
 if(m.includes("database error"))return"THAT USERNAME IS TAKEN. TRY ANOTHER";
 if(r.status>=500)return"THE ACCOUNT SERVER HAD A TEMPORARY PROBLEM. TRY AGAIN IN A MINUTE";
 return"SOMETHING WENT WRONG. TRY AGAIN"};

/* ---- token handling ---- */
let rp=null;
async function refresh(){if(rp)return rp;rp=(async()=>{const s=CL.sess();if(!s)return null;
 const r=await req("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:{refresh_token:s.refresh_token}});
 if(r.ok&&r.data&&r.data.access_token){const rem=!!localStorage.getItem(SK);return CL.save({...r.data,user:r.data.user||s.user},rem)}
 if(r.status===400||r.status===401||r.status===403){CL.clear();return"expired"}return null})();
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
CL.signUp=async function(username,email,password){
 const a=await CL.available(username);if(a===false)return{error:"THAT USERNAME IS TAKEN. TRY ANOTHER"};
 const r=await req("/auth/v1/signup?redirect_to="+encodeURIComponent(location.origin+"/"),{method:"POST",body:{email,password,data:{username}}});
 if(!r.ok)return{error:CL.err(r)};
 const d=r.data||{};if(d.access_token&&d.user)return{session:d};
 /* With email confirmation on, the server answers "success" even when the email is already registered.
    An empty identities list is how it tells us that a confirmed account already uses this email. */
 if(Array.isArray(d.identities)&&d.identities.length===0)return{error:"THIS EMAIL ALREADY HAS AN ACCOUNT. USE “SIGN IN”, OR “FORGOT PASSWORD?” IF YOU DON’T REMEMBER IT"};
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
CL.del=async function(){const r=await authed("/rest/v1/rpc/delete_my_account",{method:"POST",body:{}});if(r.ok){CL.clear();return{ok:true}}return{error:r.expired?"SESSION EXPIRED. SIGN IN AGAIN FIRST":CL.err(r)}};

/* ---- per-user data ---- */
CL.pull=async function(){const s=CL.sess();if(!s)return{error:"none"};
 const r=await authed("/rest/v1/user_data?select=json,ts&user_id=eq."+encodeURIComponent(s.user.id));
 if(r.expired)return{expired:true};if(!r.ok)return{error:CL.err(r)};
 return{row:r.data&&r.data[0]||null}};
CL.put=async function(obj){const s=CL.sess();if(!s)return{error:"none"};
 const r=await authed("/rest/v1/user_data?on_conflict=user_id",{method:"POST",prefer:"resolution=merge-duplicates,return=minimal",body:{user_id:s.user.id,json:obj,ts:obj.ts||Date.now(),updated_at:new Date().toISOString()}});
 if(r.expired)return{expired:true};return r.ok?{ok:true}:{error:CL.err(r)}};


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
