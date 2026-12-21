/* DK Lectures Phase 4 | Supabase Auth + owner-only progress + admin content publishing. */
(function(){
"use strict";
const C=globalThis.DKCloudCore, P=globalThis.DKPracticeBridge, cfg=globalThis.DK_CLOUD_CONFIG||{};
const E=esc, tr=(en,ta)=>t(en,ta);
const baseline={lectures:[...DK.lectures],notes:[...DK.notes],live:DK.live};
const URL_BASE=location.origin+location.pathname.replace(/index\.html$/,"");
const enabled=!!(C&&C.configured(cfg)&&globalThis.supabase?.createClient);
let googleReady=false;
let client=null,user=null,isAdmin=false,initializing=enabled,recovery=false,authMode="signin",authBusy=false,authMessage="",authError=false;
let events=[],pending=[],syncState="guest",syncBusy=false,syncAgain=false,syncJob=null,syncTimer=null,storageFailed=false,epoch=0;
let contentRows=[],contentState=enabled?"loading":"guest",adminRows=[],adminStats=null,adminBusy=false,adminMessage="",adminError=false,editRow=null,editorKind="lecture",adminLoaded=false;
let importDone=false,importKey="";
const cloudPrefix="dk4:"+String(cfg.projectUrl||"local").replace(/[^a-z0-9-]/gi,"_")+":";
function get(k,f){try{let v=localStorage.getItem(k);return v?JSON.parse(v):f}catch{storageFailed=true;return f}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{storageFailed=true;return false}}
const cacheKey=id=>cloudPrefix+"study:"+id;
const contentKey=cloudPrefix+"public-content";
const msg=e=>C.clean(e?.message||"Request failed. Please try again.",250);
const userId=()=>user?.id||null;
function repaintAccount(){refreshStudio();if(routeName()==="account")paint();updateAccountLink()}
async function checkGoogle(){
 if(!client||cfg.googleLoginEnabled!==true)return;
 try{
  const response=await fetch(cfg.projectUrl.replace(/\/$/,"")+"/auth/v1/settings",{headers:{apikey:cfg.publishableKey},cache:"no-store",redirect:"error"});
  if(!response.ok)throw Error("Auth settings unavailable");
  const settings=await response.json();
  googleReady=settings?.external?.google===true&&settings?.disable_signup!==true;
 }catch{googleReady=false}
 const section=document.getElementById("dk-google-entry");
 if(section)section.hidden=!googleReady;
}

// Background refreshes must never detach a live file input or clear an unsaved form.
function repaintAdmin(preserveForms=false){
 if(routeName()!=="admin")return;
 if(!preserveForms||!isAdmin||!user||!document.getElementById("p4-content-form")){paint();return}
 const template=document.createElement("template");template.innerHTML=adminView();
 for(const selector of ["#dk-admin-feedback",".p4-admin-metrics","#dk-admin-library"]){
  const old=app.querySelector(selector),fresh=template.content.querySelector(selector);if(old&&fresh)old.replaceWith(fresh);
 }
 for(const button of app.querySelectorAll("#p4-content-form button[type=submit],#p4-pyq-form button[type=submit]"))button.disabled=adminBusy;
}
function updateAccountLink(){const a=document.getElementById("dk-account-link");if(a){a.textContent=user?tr("My account","என் கணக்கு"):tr("Sign in","உள்நுழை");a.setAttribute("aria-current",routeName()==="account"?"page":"false")}}
function updateStudyLabel(){const el=document.getElementById("p4-study-status");if(!el)return;if(user){el.textContent=tr("Signed in · "+syncText(),"உள்நுழைந்தது · "+syncText());const a=document.createElement("a");a.href="#account";a.textContent=tr("My account","என் கணக்கு");el.append(" · ",a)}}
function syncText(){if(!user)return tr("Guest mode","விருந்தினர் முறை");if(storageFailed&&pending.length)return tr("Storage unavailable · keep this tab open","சேமிப்பு இல்லை · இப்பக்கத்தை மூடாதீர்கள்");if(syncState==="syncing")return tr("Syncing…","ஒத்திசைக்கிறது…");if(pending.length)return pending.length+" "+tr("pending","நிலுவையில்");if(syncState==="error")return tr("Offline or unavailable","இணைப்பு இல்லை");if(syncState==="synced")return tr("Synced","ஒத்திசைக்கப்பட்டது");return tr("Waiting to sync","ஒத்திசைவு காத்திருக்கிறது")}
function persist(){
 if(!user)return;
 // Only this signed-in account's event cache and outbox are stored under its UID.
 put(cacheKey(user.id),{events,pending});
}
function setSync(s){syncState=s;updateStudyLabel();if(routeName()==="account"&&user)repaintAccount()}
function applyStudy(){if(user)P.applyState(C.reduceEvents(C.mergeEvents(events,pending)))}
function scheduleSync(delay=500){if(!client||!user)return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>sync().catch(()=>{}),delay)}
function record(kind,payload){
 if(!user||!client)return false;
 try{if(kind==="mock"&&new TextEncoder().encode(JSON.stringify(payload)).length>180000){payload={...payload,rows:payload.rows.map(r=>({...r,question:r.question?{...r.question,q:r.question.q.slice(0,500),solution:r.question.solution.slice(0,1000)}:undefined}))}}const e=C.event(kind,payload);events=C.mergeEvents(events,[e]);pending=C.mergeEvents(pending,[e]);persist();setSync("waiting");scheduleSync();return true}
 catch(e){storageFailed=true;setSync("error");return false}
}
async function fetchEvents(id){
 let out=[],cursor=0;
 // Append-only event stream. Pull all pages for correctness (including late concurrent inserts).
 for(let page=0;page<200;page++){
  const {data,error}=await client.from("dk_study_events").select("event_id,kind,occurred_at,payload,seq").eq("user_id",id).gt("seq",cursor).order("seq",{ascending:true}).limit(500);
  if(error)throw error;
  if(!data?.length)return out;
  out.push(...data);cursor=Number(data.at(-1).seq);
  if(data.length<500)return out;
 }
 throw Error("Progress history exceeds the current sync window. Contact DK Lectures.");
}
function sync(){
 if(!client||!user)return Promise.resolve(false);
 if(syncBusy){syncAgain=true;return syncJob||Promise.resolve(false)}
 const id=user.id,token=epoch;
 const current=()=>epoch===token&&user?.id===id;
 syncBusy=true;setSync("syncing");
 syncJob=(async()=>{
  try{
   const send=[...pending];
   for(let i=0;i<send.length;i+=30){
    const batch=send.slice(i,i+30).map(e=>({user_id:id,event_id:e.event_id,kind:e.kind,occurred_at:e.occurred_at,payload:e.payload}));
    const {error}=await client.from("dk_study_events").upsert(batch,{onConflict:"user_id,event_id",ignoreDuplicates:true});
    if(error)throw error;
    if(!current())return false;
    const done=new Set(batch.map(e=>e.event_id));pending=pending.filter(e=>!done.has(e.event_id));persist();
   }
   const remote=await fetchEvents(id);if(!current())return false;
   // Full server view plus queued offline events; duplicate UUIDs never double-count.
   events=C.mergeEvents(remote,pending);importDone=importDone||events.some(e=>e.kind==="guest_import"&&e.payload?.deviceId===get(cloudPrefix+"device",null));persist();applyStudy();setSync("synced");return true
  }catch(e){if(current()){persist();setSync("error")}return false}
  finally{if(current()){syncBusy=false;syncJob=null;if(syncAgain||pending.length&&syncState!=="error"){syncAgain=false;scheduleSync(800)}}}
 })();
 return syncJob
}
function resetAdmin(){isAdmin=false;adminRows=[];adminStats=null;adminLoaded=false;adminBusy=false;adminMessage="";editRow=null;editorKind="lecture"}
async function handleSession(session,event){
 const next=session?.user||null,old=user?.id,accountChanged=next?.id!==old;
 if(event==="PASSWORD_RECOVERY")recovery=true;
 if(!next&&recovery)recovery=false;
 if(accountChanged){closeDK();
   clearTimeout(syncTimer);epoch++;syncBusy=false;syncJob=null;syncAgain=false;resetAdmin();user=next;events=[];pending=[];syncState=next?"waiting":"guest";
   if(next){
    const cached=get(cacheKey(next.id),{})||{};events=C.mergeEvents(cached.events,cached.pending);pending=C.mergeEvents(cached.pending);
    importKey=cloudPrefix+"guest-import:"+next.id;importDone=!!get(importKey,false)||events.some(e=>e.kind==="guest_import"&&e.payload?.deviceId===get(cloudPrefix+"device",null));
    P.setAccount(next.id,C.reduceEvents(events));scheduleSync(50);
   }else{P.setAccount(null);importDone=false;importKey=""}
 }
 initializing=false;
 if(accountChanged)repaintAdmin();
 if(recovery&&next){location.hash="#account";authMode="password"}
 repaintAccount();
 if(next){
  const token=epoch;
  try{
   const {data,error}=await client.rpc("dk_is_admin");if(token!==epoch)return;
   const wasAdmin=isAdmin;isAdmin=!error&&data===true;
   if(!isAdmin&&wasAdmin){resetAdmin();repaintAdmin()}
   else if(routeName()==="admin"&&isAdmin&&!adminLoaded&&!adminBusy)loadAdmin();
   else if(accountChanged||wasAdmin!==isAdmin)repaintAdmin();
   repaintAccount();
  }catch{if(token===epoch){resetAdmin();repaintAdmin();refreshStudio()}}
 }else repaintAdmin()
}
async function allContent(publishedOnly){
 let out=[];
 for(let start=0;start<100000;start+=500){
   let q=client.from("dk_content").select("id,kind,payload,published,updated_at").order("id",{ascending:true}).range(start,start+499);
   if(publishedOnly)q=q.eq("published",true);
   const {data,error}=await q;if(error)throw error;
   out.push(...(data||[]));if(!data||data.length<500)break
 }
 return C.normalizeRows(out)
}
function applyContent(rows){
 const next=C.normalizeRows(rows).filter(r=>r.published);if(JSON.stringify(next)===JSON.stringify(contentRows))return;contentRows=next;
 DK.lectures=[...baseline.lectures,...contentRows.filter(r=>r.kind==="lecture").map(r=>r.payload)];
 DK.notes=[...baseline.notes,...contentRows.filter(r=>r.kind==="note").map(r=>r.payload)];
 let lives=contentRows.filter(r=>r.kind==="live").sort((a,b)=>b.updated_at.localeCompare(a.updated_at));
 DK.live=lives[0]?.payload||baseline.live;
 P.setQuestions(contentRows);
 if(["home","lectures","notes","live"].includes(routeName()))paint()
}
let checkingDK=false;
async function checkContent(){
 if(!client||checkingDK||document.hidden)return;
 checkingDK=true;
 try{
 if(!contentRows.length){await refreshContent();return}
 const {data,count,error}=await client.from("dk_content").select("id,updated_at",{count:"exact"}).eq("published",true).order("updated_at",{ascending:false}).order("id",{ascending:true}).limit(1);
 const latest=contentRows.reduce((a,b)=>!a||Date.parse(b.updated_at)>Date.parse(a.updated_at)?b:a,null);
 if(error||count!==contentRows.length||!latest||latest.id!==data?.[0]?.id||Date.parse(latest.updated_at)!==Date.parse(data[0].updated_at))await refreshContent();
 else contentState="ready";
 }catch{contentState="offline"}finally{checkingDK=false}
}
async function refreshContent(){
 if(!client)return false;
 try{let rows=await allContent(true);contentState="ready";put(contentKey,rows);applyContent(rows);return true}
 catch{contentState="offline";return false}
}
async function loadAdmin(preserveForms=true){
 if(!client||!user||!isAdmin||adminBusy)return;
 const id=user.id,token=epoch;adminBusy=true;adminMessage="";adminError=false;repaintAdmin(preserveForms);
 try{
   const [rows,summary]=await Promise.all([allContent(false),client.rpc("dk_admin_summary")]);if(summary.error)throw summary.error;
   if(epoch!==token||user?.id!==id||!isAdmin)return;
   adminRows=rows;adminStats=summary.data;adminLoaded=true
 }catch(e){if(epoch===token){adminError=true;adminMessage=msg(e)}}
 finally{if(epoch===token){adminBusy=false;repaintAdmin(preserveForms)}}
}
function importGuest(){
 if(!user||importDone)return;
 let g=P.guestState(),device=get(cloudPrefix+"device",null);if(!device){device=C.uuid();put(cloudPrefix+"device",device)}
 // No automatic import. The student explicitly chooses to copy device guest history.
 let payload={attempts:g.attempts||{},bookmarks:g.bookmarks||[],history:(g.history||[]).slice(0,100),deviceId:device};
 if(new TextEncoder().encode(JSON.stringify(payload)).length>190000){
   // Keep history summary and answer rows; old guest history is never erased.
   payload.history=payload.history.map(r=>({...r,rows:(r.rows||[]).map(({id,value,status})=>({id,value,status}))})).slice(0,100)
 }
 if(new TextEncoder().encode(JSON.stringify(payload)).length>190000){authMessage=tr("Guest history is too large for one import; it is still safe on this device.","விருந்தினர் வரலாறு மிகப் பெரியது; இந்தச் சாதனத்தில் பாதுகாக்கப்பட்டுள்ளது.");authError=true;repaintAccount();return}
 if(record("guest_import",payload)){importDone=true;put(importKey,true);applyStudy();authMessage=tr("Guest history copied to your account. It remains available in guest mode.","விருந்தினர் வரலாறு கணக்கில் நகலெடுக்கப்பட்டது.");authError=false;repaintAccount()}
}
const btn=(k,label,cls="btn",extra="")=>'<button type="button" class="'+cls+'" data-p4="'+k+'" '+extra+'>'+label+'</button>';
const opt=(v,label,cur)=>'<option value="'+E(v)+'" '+(String(v)===String(cur)?"selected":"")+'>'+E(label)+'</option>';
const input=(name,label,v="",type="text",extra="")=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+E(v)+'" '+extra+'></label>';
const area=(name,label,v="",extra="")=>'<label>'+label+'<textarea name="'+name+'" rows="3" '+extra+'>'+E(v)+'</textarea></label>';
const select=(name,label,list,cur)=>'<label>'+label+'<select name="'+name+'">'+list.map(x=>Array.isArray(x)?opt(x[0],x[1],cur):opt(x,x,cur)).join("")+'</select></label>';
const feedback=(message,error)=>message?'<div class="p4-feedback '+(error?"error":"ok")+'" role="status">'+E(message)+'</div>':'';
function accountHeading(){return '<div class="p4-hero"><div><span class="p3-kicker">DK LECTURES</span><h1>'+tr("Your learning account","உங்கள் கற்றல் கணக்கு")+'</h1><p>'+tr("Keep your progress with you, while guest learning stays free.","உங்கள் முன்னேற்றத்தைப் பாதுகாத்து தொடர்ந்து கற்றுக்கொள்ளுங்கள்.")+'</p></div><span class="p4-account-icon" aria-hidden="true">DK</span></div>'}
function accountView(){
 let html='<div class="p4-shell">'+accountHeading();
 if(!enabled)return html+'<div class="p4-panel"><h2>'+tr("Guest learning is available","விருந்தினர் கற்றல் கிடைக்கிறது")+'</h2><p class="sub">'+tr("Cloud accounts are not connected yet. Your lectures, notes, practice questions and tests still work. The website owner must configure the Supabase project first.","கிளவுட் கணக்குகள் இன்னும் இணைக்கப்படவில்லை. பாடங்கள், குறிப்புகள் மற்றும் பயிற்சிகள் இயங்கும்.")+'</p><a href="#tests" class="btn">'+tr("Continue studying","பயிற்சியைத் தொடர்")+'</a></div></div>';
 if(initializing)return html+'<div class="p4-panel"><p role="status">'+tr("Checking your session…","கணக்கைச் சரிபார்க்கிறது…")+'</p></div></div>';
 if(recovery&&user)return html+'<form class="p4-panel p4-form" id="p4-password"><h2>'+tr("Set a new password","புதிய கடவுச்சொல்")+'</h2>'+feedback(authMessage,authError)+input("password",tr("New password","புதிய கடவுச்சொல்"),"","password",'required minlength="8" autocomplete="new-password"')+'<button class="btn" type="submit" '+(authBusy?"disabled":"")+'>'+tr("Update password","கடவுச்சொல்லைப் புதுப்பி")+'</button></form></div>';
 if(user){
  let s=C.reduceEvents(C.mergeEvents(events,pending));let n=Object.keys(s.attempts).length,guest=P.guestState(),hasGuest=Object.keys(guest.attempts||{}).length||(guest.bookmarks||[]).length||(guest.history||[]).length;
  return html+'<div class="p4-split"><section class="p4-panel"><div class="p4-title-row"><div><h2>'+tr("Signed in","உள்நுழைந்தது")+'</h2><p class="sub p4-email">'+E(user.email||tr("Student account","மாணவர் கணக்கு"))+'</p></div><span class="p4-tag">'+(isAdmin?tr("Administrator","நிர்வாகி"):tr("Student","மாணவர்"))+'</span></div>'+feedback(authMessage,authError)+'<div class="p4-sync"><strong>'+syncText()+'</strong><p>'+tr("Completed attempts, saved questions and mock results sync to this account. A running mock stays on this browser.","முடிந்த பயிற்சிகள், சேமித்த வினாக்கள் மற்றும் மாதிரி தேர்வு முடிவுகள் ஒத்திசையும்.")+'</p></div><div class="row">'+btn("sync",tr("Sync now","இப்போது ஒத்திசை"),"btn alt",syncBusy?"disabled":"")+'<a class="btn" href="#tests">'+tr("Go to practice","பயிற்சி")+'</a>'+btn("logout",tr("Sign out","வெளியேறு"),"btn alt")+(pending.length?btn("offlineLogout",tr("Sign out offline","இணைப்பின்றி வெளியேறு"),"btn alt sm"):"")+'</div></section><section class="p4-panel"><h2>'+tr("Learning records","கற்றல் பதிவுகள்")+'</h2><div class="p4-metrics"><div><strong>'+n+'</strong><span>'+tr("Topics/questions attempted","முயன்ற வினாக்கள்")+'</span></div><div><strong>'+s.bookmarks.length+'</strong><span>'+tr("Saved","சேமிப்பு")+'</span></div><div><strong>'+s.history.length+'</strong><span>'+tr("Recent mocks","மாதிரி தேர்வுகள்")+'</span></div></div>'+(hasGuest&&!importDone?'<div class="p4-import"><p>'+tr("Guest records were found on this device. Copy them only if they are yours.","இந்தச் சாதனத்தில் விருந்தினர் பதிவுகள் உள்ளன. அவை உங்களுடையதாக இருந்தால் மட்டும் நகலெடுக்கவும்.")+'</p>'+btn("import",tr("Copy my guest progress","என் விருந்தினர் முன்னேற்றத்தை நகலெடு"),"btn alt sm")+'</div>':'')+(isAdmin?'<a class="btn" href="#admin">'+tr("Open admin dashboard","நிர்வாக பலகை")+' →</a>':'')+'</section></div><section class="p4-panel p4-privacy"><h3>'+tr("Privacy & device storage","தனியுரிமை மற்றும் சாதனச் சேமிப்பு")+'</h3><p>'+tr("Your email is used for authentication. Learning records are tied to your account. This browser stores a session and a device cache; sign out on shared devices. Admin summary metrics do not expose individual account emails. For access or deletion requests, contact DK Lectures.","கணக்கு உள்நுழைவுக்கு மின்னஞ்சல் பயன்படுத்தப்படுகிறது. பகிரப்பட்ட சாதனங்களில் வெளியேறுங்கள். தரவு தொடர்பான கோரிக்கைகளுக்கு DK Lectures-ஐ அணுகவும்.")+'</p><a href="#contact">'+tr("Contact DK Lectures","DK Lectures தொடர்பு")+'</a></section></div>'
 }
 let sign=authMode==="signin",register=authMode==="signup",reset=authMode==="reset";
 let canReg=cfg.emailSignupEnabled===true;
 return html+'<div class="p4-auth-layout"><form class="p4-panel p4-form" id="p4-auth"><h2>'+(register?tr("Create an account","கணக்கை உருவாக்கு"):reset?tr("Reset password","கடவுச்சொல்லை மீட்டமை"):tr("Student sign in","மாணவர் உள்நுழைவு"))+'</h2>'+feedback(authMessage,authError)+(register&&!canReg?'<p class="sub">'+tr("New email registration is not open yet. Use guest learning or an existing account.","புதிய மின்னஞ்சல் பதிவு இன்னும் திறக்கப்படவில்லை.")+'</p>':input("email",tr("Email address","மின்னஞ்சல் முகவரி"),"","email",'required autocomplete="email"')+(reset?"":input("password",tr("Password","கடவுச்சொல்"),"","password",'required '+(register?'minlength="8" autocomplete="new-password"':'autocomplete="current-password"')))+(register?'<label class="p4-check"><input name="consent" type="checkbox" required> '+tr("I am allowed to create this account. If I am under 18, I have parent/guardian permission.","இந்தக் கணக்கை உருவாக்க அனுமதி உள்ளது. 18 வயதுக்குக் குறைவானால் பெற்றோர் அனுமதி உள்ளது.")+'</label>':'')+'<button type="submit" class="btn" '+(authBusy?"disabled":"")+'>'+(register?tr("Create account","கணக்கை உருவாக்கு"):reset?tr("Send reset link","மீட்டமைப்பு இணைப்பு அனுப்பு"):tr("Sign in","உள்நுழை"))+'</button>')+(sign&&cfg.googleLoginEnabled?'<div id="dk-google-entry" '+(googleReady?"":"hidden")+'>'+btn("google",tr("Continue with Google","Google மூலம் தொடர்க"),"btn alt")+'<p class="p4-small">'+tr("An account will be created on first sign-in. If you are under 18, use guest mode or ask your parent/guardian to create and supervise your account.","முதல் உள்நுழைவில் கணக்கு உருவாகும். 18 வயதுக்குக் குறைவானவர்கள் பெற்றோரின் உதவியுடன் கணக்கை உருவாக்கவும் அல்லது விருந்தினர் முறையைப் பயன்படுத்தவும்.")+'</p></div>':'')+'<div class="p4-auth-links">'+(sign?btn("signup",tr("Create account","கணக்கை உருவாக்கு"),"p4-text-button")+btn("reset",tr("Forgot password?","கடவுச்சொல் மறந்துவிட்டதா?"),"p4-text-button"):btn("signin",tr("Back to sign in","உள்நுழைவுக்குத் திரும்பு"),"p4-text-button"))+'</div><a href="#tests" class="p4-guest-link">'+tr("Continue as guest →","விருந்தினராகத் தொடர்க →")+'</a></form><section class="p4-panel p4-benefits"><h2>'+tr("Learn on your own schedule","உங்கள் வேகத்தில் கற்றுக்கொள்ளுங்கள்")+'</h2><p>'+tr("Your completed practice and saved questions follow your account. You can still learn without registering.","உங்கள் பயிற்சி முன்னேற்றத்தை கணக்கில் சேமிக்கலாம். பதிவு செய்யாமலும் கற்கலாம்.")+'</p><ul><li>'+tr("Chapter-wise practice bank","பாடவாரி பயிற்சி")+'</li><li>'+tr("Timed mock tests and solutions","நேரமிட்ட மாதிரி தேர்வுகள்")+'</li><li>'+tr("Cross-device saved progress","சாதனங்களுக்கு இடையிலான முன்னேற்றம்")+'</li></ul><p class="p4-small">'+tr("Use a parent/guardian's email with their permission if appropriate. We do not ask for your age, address or school.","தேவைப்பட்டால் பெற்றோர்களின் அனுமதியுடன் அவர்கள் மின்னஞ்சலைப் பயன்படுத்துங்கள்.")+'</p><p class="p4-small"><a href="privacy.html">'+tr("Privacy & account information","தனியுரிமை மற்றும் கணக்கு") +'</a></p></section></div></div>'
}
function adminLabel(kind){return {lecture:"Lectures",note:"Notes / PDFs",question:"PYQs",live:"Live classes"}[kind]||kind}
function rowTitle(r){return r.kind==="question"?r.payload.q:r.payload.title}
function editor(){
 const row=editRow,kind=row?.kind||editorKind,p=row?.payload||{};let h='<form class="p4-panel p4-form" id="p4-content-form"><div class="p4-title-row"><h2>'+tr(row?"Edit cloud content":"Add content",row?"உள்ளடக்கத்தைத் திருத்து":"உள்ளடக்கம் சேர்க்க")+'</h2>'+(row?btn("newItem",tr("New item","புதியது"),"btn alt sm"):"")+'</div>';
 h+=select("kind",tr("Content type","உள்ளடக்க வகை"),Object.keys({lecture:1,note:1,question:1,live:1}).map(k=>[k,adminLabel(k)]),kind);
 if(kind==="question"){
  h+=select("chapter","Physics topic",DK_PRACTICE.groups.map(g=>[g.id,g.name]),p.chapter||"c0")+select("type","Answer type",[["mcq","Single correct"],["numeric","Numerical"],["multi","Multiple correct"]],p.type||"mcq")+select("level","Difficulty",["Foundation","Standard","Advanced"],p.level||"Standard")+area("question","Question",p.q||"",'required maxlength="2000"');
  for(let i=0;i<4;i++)h+=input("option"+i,"Option "+"ABCD"[i]+" (leave blank for numerical)",p.options?.[i]||"","text",'maxlength="500"');
  let ans=p.type==="numeric"?(p.answerRange?p.answerRange.join(".."):p.answer):p.type==="multi"?(p.answer||[]).map(i=>"ABCD"[i]).join(","):Number.isInteger(p.answer)?"ABCD"[p.answer]:"";
  h+=input("answer","Correct answer: A / B / C / D, A,C for multiple, number or range (e.g. 1.2..1.4)",ans??"","text","required")+area("solution","Worked explanation",p.solution||"",'required maxlength="4000"');
   const m=p.pyq||{};
   h+=select("pyqExam","PYQ exam",["NEET","JEE Main","JEE Advanced"],m.exam||"NEET")+input("pyqYear","Exam year",m.year||"","number",'required min="1978" max="2100"')+input("pyqSession","Session / shift",m.session||"","text",'required maxlength="80"')+input("pyqPaper","Paper / code",m.paper||"","text",'required maxlength="60"')+input("pyqNumber","Paper question number",m.number||"","number",'required min="1" max="300"')+input("pyqTopic","Specific chapter",m.topic||"","text",'required maxlength="100"')+input("pyqSource","Source name",m.sourceLabel||"","text",'required maxlength="180"')+input("pyqSourceUrl","Source link (optional)",m.sourceUrl||"","url")+input("pyqDiagram","Question diagram link (optional)",m.diagramUrl||"","url")+input("pyqSolutionDiagram","Solution diagram link (optional)",m.solutionDiagramUrl||"","url")+'<label class="p4-check"><input type="checkbox" name="pyqAuthorized" '+(m.authorized===true?"checked":"")+' required> I have permission to reproduce this exact question and have checked the answer and solution.</label>';

 }else if(kind==="live"){
  let dt=p.start?new Date(new Date(p.start).getTime()+19800000).toISOString().slice(0,16):"";
  h+=input("title","Class title",p.title||"","text",'required maxlength="180"')+input("start","Class start (IST)",dt,"datetime-local","required")+input("url","HTTPS live stream URL",p.url||"","url","required");
 }else{
  h+=input("title","English title",p.title||"","text",'required maxlength="180"')+input("ta","Tamil title (optional)",p.ta||"","text",'maxlength="180"')+select("exam","Exam",["NEET, JEE","NEET","JEE","JEE Main","JEE Advanced"],p.exam||"NEET, JEE")+select("grade","Class",[[0,"All classes"],[11,"Class 11"],[12,"Class 12"]],p.grade??11)+select("subject","Subject",["Physics","Mathematics","Chemistry","Biology"],p.subject||"Physics");
  if(kind==="lecture")h+=input("media","YouTube video or playlist URL",p.playlist?"https://www.youtube.com/playlist?list="+p.playlist:p.id?"https://www.youtube.com/watch?v="+p.id:"","url","required")+input("topic","Chapter / topic",p.topic||"","text",'required maxlength="100"')+input("count","Videos in playlist",p.count||1,"number",'required min="1" max="1000" step="1"');
  else h+=select("noteChapter","Physics chapter",[["","Select chapter / General notes"],...DK_PRACTICE.chapters.map(c=>[c.id,"Class "+c.grade+" · "+c.name])],p.chapter||"")+input("url","Public HTTPS PDF / notes URL (or upload below)",p.url||"","url")+'<label>Upload PDF (max 10 MB)<input type="file" name="pdf" accept="application/pdf,.pdf"></label><p id="dk-pdf-selection" class="p4-small" role="status">No PDF selected.</p><label class="p4-check"><input type="checkbox" name="publicPdf"> I understand uploaded PDFs are public even when a content entry is a draft.</label><p class="p4-small">Use material you have permission to share. Never upload student records. Unpublishing a note does not delete its public file.</p>';
 }
 return h+'<label class="p4-check"><input name="published" type="checkbox" '+(p&&row?.published?"checked":"")+'> '+tr("Publish for all learners","அனைவருக்கும் வெளியிடு")+'</label><button type="submit" class="btn" '+(adminBusy?"disabled":"")+'>'+tr(row?"Save changes":"Save item",row?"மாற்றங்களைச் சேமி":"சேமி")+'</button></form>'
}

 function bulkPyqUI(){return '<section class="p4-panel"><h2>NEET & JEE PYQ bulk upload</h2><p class="sub">Upload a CSV containing up to 500 reviewed questions. Only authorized exact questions are imported. Include an exam, answer type, answer and worked explanation.</p><details><summary>CSV columns and chapter codes</summary><p class="p4-small">'+E(C.pyqColumns.join(", "))+'</p><p class="p4-small">'+DK_PRACTICE.groups.map(g=>E(g.id+" = "+g.name)).join(" · ")+'</p><p class="p4-small">Use exact in source_type. exam = NEET, JEE Main or JEE Advanced. answer_type = mcq, multi or numeric; answer A–D, A,C, a number or 1.2..1.4. Leave options blank for numerical. Topic is the individual chapter name. Supply the exam year, session, paper and question number. You may leave source_url blank for an owner-supplied paper, but source_label is required. diagram_url and solution_diagram_url are optional permitted HTTPS images.</p></details><form id="p4-pyq-form" class="p4-form"><label>CSV file<input name="csv" type="file" accept=".csv,text/csv" required></label><label class="p4-check"><input type="checkbox" name="authorized"> I have permission to distribute any exact questions in this file.</label><label class="p4-check"><input type="checkbox" name="publish"> Publish immediately (leave unchecked to save drafts).</label><button class="btn" type="submit" '+(adminBusy?"disabled":"")+'>Validate and import</button></form><p class="p4-small">Already imported questions are skipped. Review drafts using Cloud content; publishing makes questions visible to all learners.</p></section>'}
 async function importPyqs(form){
  if(!client||!user||!isAdmin||adminBusy)return;
  const token=epoch,d=new FormData(form),file=d.get("csv"),published=d.get("publish")!==null;let added=0,skipped=0;
  adminBusy=true;adminMessage="";adminError=false;let submit=form.querySelector('button[type="submit"]');if(submit)submit.disabled=true;
  try{
   if(!file||!file.size||file.size>2000000)throw Error("Choose a CSV file under 2 MB.");
   const parsed=C.parsePyqCSV(await file.text(),d.get("authorized")!==null);
   if(epoch!==token||!isAdmin)throw Error("Your admin session changed.");
   const existing=await allContent(false),keys=new Set(existing.filter(r=>r.payload.pyq).map(r=>C.pyqKey(r.payload.pyq))),stems=new Set(existing.filter(r=>r.payload.pyq).map(r=>C.pyqTextKey(r.payload))),records=[];
   for(const payload of parsed){if(keys.has(C.pyqKey(payload.pyq))||stems.has(C.pyqTextKey(payload))){skipped++;continue}records.push({id:await C.pyqId(payload),kind:"question",payload,published})}
   if(!window.confirm("Import "+records.length+" "+(published?"PUBLIC":"draft")+" questions? "+skipped+" duplicates will be skipped. The file has been validated for structure, not answer correctness."))return;
   for(let j=0;j<records.length;j+=25){if(epoch!==token||!isAdmin)throw Error("Your admin session changed.");const batch=records.slice(j,j+25);const {data,error}=await client.from("dk_content").upsert(batch,{onConflict:"id",ignoreDuplicates:true}).select("id");if(error)throw error;added+=(data||[]).length;skipped+=batch.length-(data||[]).length}
   if(epoch===token){await refreshContent();adminBusy=false;await loadAdmin();adminMessage=added+" questions "+(published?"published":"saved as drafts")+"; "+skipped+" duplicates skipped.";adminError=false}
  }catch(e){if(epoch===token){adminError=true;adminMessage=(added?added+" questions were imported before the error. ":"")+msg(e);if(added){await refreshContent();adminBusy=false;await loadAdmin();adminMessage=added+" imported before error: "+msg(e);adminError=true}}}
  finally{if(epoch===token){adminBusy=false;repaintAdmin()}}
 }

function adminView(){
 if(!enabled||!user||!isAdmin)return '<div class="p4-panel"><h1>'+tr("Admin dashboard","நிர்வாக பலகை")+'</h1><p class="sub">'+tr(initializing?"Checking access…":"Admin access is required. The project owner must grant the verified account database permissions.",initializing?"அணுகலைச் சரிபார்க்கிறது…":"நிர்வாக அனுமதி தேவை.")+'</p><a href="#account" class="btn">'+tr("Back to account","கணக்கிற்குத் திரும்பு")+'</a></div>';
 const stats=adminStats||{};return '<div class="p4-shell"><div class="p4-hero"><div><span class="p3-kicker">DK LECTURES · ADMIN</span><h1>'+tr("Content studio","உள்ளடக்க நிர்வாகம்")+'</h1><p>'+tr("Publish new learning resources without changing code.","குறியீட்டை மாற்றாமல் புதிய பாடங்களை வெளியிடுங்கள்.")+'</p></div><a class="btn ghost" href="#account">'+tr("Account","கணக்கு")+'</a></div><div id="dk-admin-feedback">'+feedback(adminMessage,adminError)+'</div><div class="p4-metrics p4-admin-metrics">'+[["registered_accounts","Accounts"],["active_learners","Active learners"],["published_items","Published items"],["mock_events","Mock submissions"]].map(([key,label])=>'<div><strong>'+E(stats[key]??"—")+'</strong><span>'+label+'</span></div>').join("")+'</div>'+bulkPyqUI()+'<div class="p4-admin-grid">'+editor()+'<section id="dk-admin-library" class="p4-panel"><div class="p4-title-row"><h2>'+tr("Cloud content","கிளவுட் உள்ளடக்கம்")+'</h2>'+btn("refreshAdmin",tr("Refresh","புதுப்பி"),"btn alt sm",adminBusy?"disabled":"")+'</div><p class="p4-small">'+tr("Built-in Phase 3 content remains on the site. Manage additional cloud items here. Drafts are not listed for students; public PDFs remain accessible by URL.","Phase 3 உள்ளடக்கம் தொடர்ந்து கிடைக்கும். இங்கே புதிய கிளவுட் உள்ளடக்கத்தை நிர்வகிக்கலாம்.")+'</p>'+(adminBusy?'<p class="p4-small">Loading / saving…</p>':'')+'<div class="p4-library">'+(adminRows.length?adminRows.map(r=>'<article class="p4-resource"><div class="p4-title-row"><span class="p4-tag">'+E(adminLabel(r.kind))+'</span><span class="p4-state '+(r.published?"published":"draft")+'">'+(r.published?"Published":"Draft")+'</span></div><h3>'+E(rowTitle(r))+'</h3><div class="row">'+btn("edit",tr("Edit","திருத்து"),"btn alt sm",'data-id="'+E(r.id)+'"')+btn("publish",r.published?tr("Unpublish","வெளியீட்டை நீக்கு"):tr("Publish","வெளியிடு"),"btn sm",'data-id="'+E(r.id)+'" '+(adminBusy?"disabled":""))+'</div></article>').join(""):'<div class="empty">'+tr("No cloud resources added yet.","கிளவுட் வளங்கள் இன்னும் இல்லை.")+'</div>')+'</div></section></div></div>'
}
async function handleAuth(form){
 if(!client||authBusy)return;
 const d=new FormData(form),email=String(d.get("email")||"").trim(),password=String(d.get("password")||"");authBusy=true;authMessage="";authError=false;
 const mode=authMode;
 // Keep entered values while the request runs; never store password in app storage.
 const submit=form.querySelector('button[type="submit"]');if(submit)submit.disabled=true;
 try{
  let result;
  if(mode==="signup"){if(!cfg.emailSignupEnabled)throw Error("Registration is not enabled by the owner.");if(!d.get("consent"))throw Error("Permission is required.");result=await client.auth.signUp({email,password,options:{emailRedirectTo:URL_BASE}});if(result.error)throw result.error;authMessage=tr("Check your inbox for confirmation. Sign in after verification.","உறுதிப்படுத்த மின்னஞ்சலைப் பாருங்கள்.");authMode="signin"}
  else if(mode==="reset"){result=await client.auth.resetPasswordForEmail(email,{redirectTo:URL_BASE});if(result.error)throw result.error;authMessage=tr("If an account exists, check your inbox for a reset link.","கணக்கு இருந்தால் மின்னஞ்சலில் மீட்டமைப்பு இணைப்பைப் பாருங்கள்.");authMode="signin"}
  else{result=await client.auth.signInWithPassword({email,password});if(result.error)throw result.error;if(result.data?.session)await handleSession(result.data.session,"SIGNED_IN");authMessage=tr("Signed in successfully.","வெற்றிகரமாக உள்நுழைந்தது.")}
 }catch(e){authError=true;authMessage=msg(e)}
 finally{authBusy=false;repaintAccount()}
}
async function saveContent(form){
 if(!client||!user||!isAdmin||adminBusy)return;
 const token=epoch,d=new FormData(form),kind=editRow?.kind||String(d.get("kind")),published=d.get("published")!==null,id=editRow?.id||C.uuid();let raw={},newFile=null;
 const val=k=>String(d.get(k)||"").trim();
 adminMessage="";adminError=false;adminBusy=true;const submit=form.querySelector('button[type="submit"]');if(submit)submit.disabled=true;
 try{
  if(kind==="question"){const type=val("type"),a=val("answer").toUpperCase();let answer=type==="numeric"?(a===""?null:Number(a)):type==="multi"?a.split(",").map(v=>"ABCD".indexOf(v.trim())).filter((n,i,arr)=>arr[i]!==""&&n>=0):"ABCD".indexOf(a);
    if(type==="mcq"&&!/^[ABCD]$/.test(a)||type==="multi"&&!/^[ABCD](?:\s*,\s*[ABCD]){1,3}$/.test(a))throw Error("Enter a valid option or comma-separated set of options.");
    raw={chapter:val("chapter"),type,q:val("question"),solution:val("solution"),level:val("level"),options:[0,1,2,3].map(i=>val("option"+i)),answer};if(type==="numeric"&&a.includes("..")){const rng=a.split("..");if(rng.length!==2||rng.some(v=>!v.trim()||!Number.isFinite(Number(v))))throw Error("Enter a valid range.");raw.answerRange=rng.map(Number);raw.answer=raw.answerRange[0]}raw.pyq={exam:val("pyqExam"),year:val("pyqYear"),session:val("pyqSession"),paper:val("pyqPaper"),number:val("pyqNumber"),topic:val("pyqTopic"),sourceLabel:val("pyqSource"),sourceUrl:val("pyqSourceUrl"),diagramUrl:val("pyqDiagram"),solutionDiagramUrl:val("pyqSolutionDiagram"),classification:"exact",authorized:d.get("pyqAuthorized")!==null};
  }else if(kind==="live"){raw={title:val("title"),start:val("start")?val("start")+(val("start").length===16?":00":"")+"+05:30":"",url:val("url")}}
  else{raw={title:val("title"),ta:val("ta"),exam:val("exam"),grade:Number(val("grade")),subject:val("subject")};
    if(kind==="lecture"){const media=C.youtube(val("media"));if(!media)throw Error("Use a valid HTTPS YouTube video or playlist link.");Object.assign(raw,media,{topic:val("topic"),count:Number(val("count"))})}
    else{
      raw.chapter=val("noteChapter");const chapter=DK_PRACTICE.chapters.find(c=>c.id===raw.chapter);
      if(chapter){raw.grade=chapter.grade;raw.subject="Physics"}
      if(!chapter&&raw.subject==="Physics"&&!editRow)throw Error("Select a Physics chapter for this note.");
      raw.url=val("url");raw.storagePath=editRow?.payload?.url===raw.url?editRow?.payload?.storagePath:"";let file=form.elements.pdf.files[0];
      if(!file&&!raw.url)throw Error("Choose a PDF file or enter a public HTTPS notes URL.");
      if(file){if(!d.get("publicPdf"))throw Error("Confirm that this PDF may be public.");if(!file.size||file.size>10485760||!["","application/pdf","application/octet-stream"].includes(file.type.toLowerCase())||!String(file.name).toLowerCase().endsWith(".pdf"))throw Error("Choose a PDF up to 10 MB.");
        // Check file signature; still only share trusted PDFs that you own or may distribute.
        const header=new TextDecoder().decode(await file.slice(0,5).arrayBuffer());if(header!=="%PDF-")throw Error("The selected file is not a valid PDF.");
        if(!C.validateContent(kind,{...raw,url:"https://example.com/placeholder.pdf"}))throw Error("Fill the title, exam, class and subject before uploading.");
        if(epoch!==token||!isAdmin)throw Error("Your admin session has changed.");
        const path=C.uuid()+".pdf";const {error}=await client.storage.from("dk-notes").upload(path,file,{contentType:"application/pdf",upsert:false});if(error)throw error;newFile=path;raw.storagePath=path;raw.url=client.storage.from("dk-notes").getPublicUrl(path).data.publicUrl;
      }
    }
  }
  const payload=C.validateContent(kind,raw);if(!payload)throw Error("Please check all required fields and answers.");if(epoch!==token||!isAdmin)throw Error("Your admin session has changed.");
  let response=editRow?await client.from("dk_content").update({payload,published}).eq("id",id).select("id").single():await client.from("dk_content").insert({id,kind,payload,published}).select("id").single();
  if(response.error)throw response.error;newFile=null;editRow=null;editorKind=kind;adminMessage=published?"Content published.":"Draft saved.";adminError=false;
  if(epoch===token){await refreshContent();adminBusy=false;await loadAdmin(false);adminMessage=published?"Content published.":"Draft saved."}
 }catch(e){
   let cleanup="";
   if(newFile&&client){try{const {error}=await client.storage.from("dk-notes").remove([newFile]);if(error)cleanup=" Uploaded PDF may remain in Storage; remove it manually."}catch{cleanup=" Uploaded PDF may remain in Storage; remove it manually."}}
   if(epoch===token){adminError=true;adminMessage=msg(e)+cleanup;const box=form.querySelector(".p4-form-error");if(box)box.remove();const div=document.createElement("div");div.className="p4-feedback error p4-form-error";div.setAttribute("role","alert");div.textContent=adminMessage;form.prepend(div)}
 }finally{if(epoch===token){adminBusy=false;if(submit)submit.disabled=false;if(!adminError)repaintAdmin()}}
}
async function togglePublication(id){
 if(!isAdmin||!user||!client||adminBusy)return;let row=adminRows.find(r=>r.id===id);if(!row)return;
 const token=epoch;adminBusy=true;repaintAdmin();
 try{const {error}=await client.from("dk_content").update({published:!row.published}).eq("id",id).select("id").single();if(error)throw error;await refreshContent();if(token===epoch){adminBusy=false;await loadAdmin();adminMessage=row.published?"Content unpublished. Public PDFs remain accessible by URL.":"Content published.";adminError=false}}
 catch(e){if(token===epoch){adminError=true;adminMessage=msg(e)}}finally{if(token===epoch){adminBusy=false;repaintAdmin()}}
}
let fetchedStreams=[],lastStreamCheck=0;
async function loadStreams(){
 if(!client||routeName()!=="live"||document.hidden||Date.now()-lastStreamCheck<300000)return;
 lastStreamCheck=Date.now();
 try{
 const {data,error}=await client.functions.invoke("dk-streams",{body:{}});
 if(error||!Array.isArray(data?.sessions))throw Error();
 fetchedStreams=data.sessions.filter(x=>/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(x.url)).map(payload=>({kind:"live",payload}));
 }catch{fetchedStreams=[]}
 if(routeName()==="live")paint();
}
window.addEventListener('hashchange',loadStreams);
window.addEventListener('focus',loadStreams);
setInterval(loadStreams,300000);
function schedule(rows,now){
 const list=rows.filter(r=>r.kind==="live").map(r=>r.payload);
 if(baseline.live&&!list.some(x=>x.url===baseline.live.url))list.push(baseline.live);
 return list.filter((x,i)=>(!x.url||list.findIndex(y=>y.url===x.url&&(x.live||x.start===y.start))===i)&&(x.live||Date.parse(x.start)>now-3*3600000)).sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
}
views.live=()=>{
 const now=Date.now(),list=schedule([...fetchedStreams,...contentRows],now);
 const link=(url,label)=>'<div><a class="btn sm" target="_blank" rel="noopener" href="'+E(url)+'">'+label+'</a></div>';
 return pageHeading(tr("Live classes","நேரலை வகுப்புகள்"),tr("Class times are shown in IST.","இந்திய நேரப்படி வகுப்பு அட்டவணை."))+'<div class="split"><section class="feature live-box">'+
 (list.map(x=>'<article style="margin-bottom:22px"><span class="live-label">'+(x.live?tr("Live now","நேரலையில்"):Date.parse(x.start)<=now?tr("Recently scheduled","சமீபத்திய வகுப்பு"):tr("Upcoming","அடுத்த வகுப்பு"))+'</span><h3>'+E(x.title)+'</h3><p>'+new Date(x.start).toLocaleString(lang==="ta"?"ta-IN":"en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"})+' IST</p>'+link(x.url,tr("Open YouTube Live","நேரலையைத் திற"))+'</article>').join('')||'<h3>'+tr("No upcoming class listed","அடுத்த வகுப்பு இன்னும் அறிவிக்கப்படவில்லை")+'</h3><p>'+tr("Check YouTube for new announcements and replays.","புதிய அறிவிப்புகளையும் பதிவுகளையும் YouTube இல் காணலாம்.")+'</p>')+
 link(DK.youtube+"/streams",tr("All YouTube streams","அனைத்து நேரலைகளும்"))+'</section><section class="feature"><h3>'+tr("Ask about a live class","நேரலை பற்றி கேளுங்கள்")+'</h3><p>'+tr("Share your exam, chapter and question.","தேர்வு, பாடம் மற்றும் கேள்வியை அனுப்புங்கள்.")+'</p>'+link("https://wa.me/919600744408?text=Next%20DK%20Lectures%20live%20class%3F","WhatsApp")+'</section></div>'
};
setInterval(()=>{if(routeName()==="live"&&!document.hidden)paint()},60000);

const dkGroups=['Class 11','Class 12','Exam preparation','Other courses'];
const studioStyle=document.createElement('style');
studioStyle.textContent='#dkStudio{max-width:1050px;margin:auto;color:#14243f}#dkStudio .p4-panel{min-width:0;overflow-wrap:anywhere}#dkStudio .row{display:flex;gap:9px;flex-wrap:wrap}#dkStudio .btn{width:auto;min-height:42px}#dkStudio .p4-form{min-width:0;display:grid;grid-template-columns:minmax(0,1fr);gap:14px}#dkStudio .dkbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:12px 0}#dkStudio .dkgrid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,325px),1fr))}#dkStudio .dkgrid article{display:flex;flex-direction:column;align-items:flex-start;gap:10px;margin:0}#dkStudio article p{margin:0;color:#506078}#dkStudio article .row{margin-top:auto}#dkStudio article .btn:not(:first-child){background:#edf3fd;color:#19498d;border:1px solid #cfddf4}#dkStudio .dkform select,#dkStudio .dkform textarea,#dkStudio .dkform input:not([type=checkbox]){width:100%;padding:12px;border:1px solid #b9cae2;border-radius:10px;font:inherit;background:white;color:#14243f}#dkStudio textarea{line-height:1.7;resize:vertical}#dkStudio summary{cursor:pointer;font-weight:700;padding:10px 0}#dkStudio .dkform details{padding:12px 16px;border:1px solid #d3e0f4;border-radius:12px}#dkStudio button:disabled{opacity:.6}#dkStudio [hidden]{display:none!important}#dkStudio .dkform label{display:grid;gap:6px}#dkStudio .dkform input[type=checkbox]{width:20px;height:20px}#dkStudio .dkform .dklist{display:flex;align-items:center;gap:10px}#dkStudio .dkmsg{color:#96370b}#dkStudio .dkform .dksave{position:sticky;bottom:75px;background:white;padding:12px 0;z-index:2;border-top:1px solid #e0e7f1}@media(min-width:900px){#dkStudio .dkform .dksave{bottom:0}}';
document.head.append(studioStyle);
views.courses=()=>{
 if(!user||!isAdmin||recovery)return '<div class="p4-panel"><h2>Manage courses</h2><p>'+ (initializing?'Checking sign-in…':'Sign in with your administrator account to edit courses.')+'</p><a class="btn" href="#account">My account</a></div>';
 queueMicrotask(()=>{if(document.getElementById('dkStudio')&&!document.querySelector('#dkStudio [data-body]'))showMember('courses')});
 return '<section id="dkStudio"><div class="p4-hero"><div><small>DK LECTURES · ADMIN</small><h1>Manage courses</h1><p>Class 11, Class 12 and exam preparation</p></div><a href="#account" class="btn">My account</a></div><div data-work><button class="btn" data-member="courses">Load courses</button></div></section>';
};
function refreshStudio(){if(routeName()==='courses'&&(!isAdmin||!user||recovery||!document.getElementById('dkStudio')))paint()}

const memberButtons=()=>'<div class="row" style="margin:16px 0"><button class="btn sm" data-member="courses">'+tr("Premium courses","சிறப்பு வகுப்புகள்")+'</button><button class="btn sm" data-member="profile">'+tr("Student profile","மாணவர் விவரம்")+'</button></div>';
views.account=()=>user&&!recovery?(isAdmin?'<a class="btn" href="#courses">Manage courses</a>':'')+memberButtons()+accountView():accountView();
views.admin=()=>user&&isAdmin?'<div class="row" style="margin-bottom:16px"><button class="btn sm" data-member="roster">Students & progress</button><a class="btn sm" href="#courses">Manage courses</a></div>'+adminView():adminView();
let modalDK;
function closeDK(){modalDK?.remove();modalDK=null}
// Routing can mount the editor before the remaining hashchange listeners run.
window.addEventListener("hashchange",()=>{
 if(routeName()==='courses' && modalDK?.closest('#dkStudio [data-work]'))return;
 closeDK();
});
async function showMember(action,id,expectedFee){
 if(!user||!client||recovery)return;
 closeDK();
 if(action==='courses'&&isAdmin&&routeName()!=='courses'){location.hash='#courses';return}
 const target=isAdmin&&document.querySelector('#dkStudio [data-work]');
 const inline=target&&['courses','create','edit','videos','open','pdfs','series'].includes(action);
 const dialog=modalDK=document.createElement(inline?'section':'dialog');
 dialog.style.cssText='width:min(94vw,620px);max-height:86vh;border:1px solid #cdd9ed;border-radius:20px;padding:0;color:#122344;overflow:auto';
 dialog.innerHTML='<div class="p4-panel p4-form"><button type="button" class="btn sm" style="align-self:flex-end;justify-self:end" data-close>× '+tr("Close","மூடு")+'</button><div class="p4-form" data-body>…</div><p role="status"></p></div>';
 dialog.querySelector('[data-close]').onclick=closeDK;
 if(inline){
 dialog.removeAttribute('style');dialog.innerHTML='<div class="dkbar"><button class="btn sm" data-member="courses">← All courses</button><button class="btn sm" data-member="create">+ Add course</button></div><div class="p4-form" data-body>Loading…</div><p role="status"></p>';
 if(action==='courses')dialog.querySelector('.dkbar').remove();
 target.replaceChildren(dialog);window.scrollTo(0,0)
 }else{document.body.append(dialog);dialog.showModal();if(target)dialog.addEventListener('close',()=>{if(!dialog.open&&dialog===modalDK&&routeName()==='courses')showMember('courses')})}
 const box=dialog.querySelector('[data-body]'),status=dialog.querySelector('[role=status]'),who=user.id;
 const read=async q=>{const {data,error}=await q;if(error||who!==user?.id||dialog!==modalDK)throw Error();return data};
 const btn=(a,label,v='')=>'<button class="btn sm" type="button" data-member="'+a+'" data-course="'+E(v)+'">'+label+'</button>';

 const bucket=client.storage.from('dk-course-videos');

 const pdfBucket=client.storage.from('dk-course-pdfs');
 const prefix=id+'/notes';
 const listPdfs=async()=>{
 const all=[];
 for(let offset=0;;offset+=100){
 const batch=await read(pdfBucket.list(prefix,{limit:100,offset,sortBy:{column:'name',order:'asc'}}));
 for(const file of batch){
 const m=file.name.match(/^([CL]\d+|G)_([a-f0-9-]{36})_(.+)\.pdf$/);
 if(!m)continue;
 try{
 const title=new TextDecoder().decode(Uint8Array.from(atob(m[3].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
 all.push({section:m[1]==='G'?'':(m[1][0]==='C'?'Chapter ':'Lesson ')+m[1].slice(1),title,path:prefix+'/'+file.name});
 }catch{}
 }
 if(batch.length<100)return all.sort((a,b)=>a.title.localeCompare(b.title));
 }
 };
 function pdfLink(pdf,parent){
 const b=document.createElement('button');b.type='button';b.className='btn sm';b.style.cssText='white-space:normal;overflow-wrap:anywhere;margin:6px 0';b.textContent='PDF · '+pdf.title;
 b.onclick=async()=>{
 b.disabled=true;
 try{const {signedUrl}=await read(pdfBucket.createSignedUrl(pdf.path,300));const a=document.createElement('a');a.href=signedUrl;a.rel='noopener noreferrer';a.target='_blank';a.textContent=tr('Open PDF ↗','PDF திறக்க ↗');b.after(a);a.click();setTimeout(()=>a.remove(),290000)}
 catch{status.textContent='Could not open this file. Check your access.'}finally{b.disabled=false}
 };
 parent.append(b)
 }

 const recordings=()=>read(client.from('dk_course_videos').select('id,title,section,position,youtube,object_path').eq('course',id).order('position').order('created_at'));
 const chapterKey=s=>s.match(/^(Chapter|Lesson) \d+(?= • )/)?.[0]||'';
 function youtubeId(value){
 try{
 const u=new URL(value.trim()),host=u.hostname.replace(/^(www\.|m\.|music\.)/,'');
 if(u.protocol!=='https:'||!['youtube.com','youtu.be','youtube-nocookie.com'].includes(host))return '';
 const path=u.pathname.split('/');
 const v=host==='youtu.be'?path[1]:path[1]==='watch'?u.searchParams.get('v'):['shorts','embed','live'].includes(path[1])?path[2]:'';
 return /^[\w-]{11}$/.test(v||'')?v:'';
 }catch{return ''}
 }
 function player(v,parent){
 const card=document.createElement('div');card.style.cssText='padding:12px 0;border-bottom:1px solid #dce4f0;overflow-wrap:anywhere';
 card.innerHTML='<button type="button" class="btn sm" style="white-space:normal;max-width:100%;text-align:left">▶ '+E(v.title)+'</button><div></div>';
 const play=card.querySelector('button'),slot=card.querySelector('div');
 play.onclick=async()=>{
 if(slot.firstChild){slot.replaceChildren();return}
 play.disabled=true;
 try{
 const el=document.createElement(v.youtube?'iframe':'video');
 el.style.cssText='width:100%;display:block;aspect-ratio:16/9;border:0;border-radius:12px;background:#10182c;margin-top:10px';el.title=v.title;
 if(v.youtube){
 el.allowFullscreen=true;el.allow='encrypted-media; picture-in-picture; fullscreen';el.referrerPolicy='strict-origin-when-cross-origin';
 el.src='https://www.youtube-nocookie.com/embed/'+v.youtube;
 }else{
 const {signedUrl}=await read(bucket.createSignedUrl(v.object_path,3600));
 el.controls=true;el.playsInline=true;el.preload='metadata';el.src=signedUrl;
 el.onerror=()=>{slot.textContent=tr('Video unavailable. Close and reopen the player.','காணொளியை மீண்டும் திறக்கவும்.')};
 }
 slot.replaceChildren(el);
 if(v.youtube){const a=document.createElement('a');a.href='https://www.youtube.com/watch?v='+v.youtube;a.target='_blank';a.rel='noopener';a.textContent=tr('Watch on YouTube','YouTube இல் பார்க்க');slot.append(a)}
 }catch{slot.textContent=tr('Could not load video. Check access and retry.','காணொளியைத் திறக்க முடியவில்லை.')}
 finally{play.disabled=false}
 };
 parent.append(card);return card
 }

 const save=(fn)=>{box.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;if(f.dataset.busy)return;f.dataset.busy='1';try{await fn(new FormData(f));status.textContent=tr('Saved','சேமிக்கப்பட்டது')}catch{status.textContent=tr('Could not save. Please retry.','மீண்டும் முயலவும்.')}finally{delete f.dataset.busy}}};
 try{
 if(action==='profile'){
 const p=await read(client.from('dk_student_profiles').select('nickname,goal').maybeSingle());
 box.innerHTML='<h2>'+tr('Student profile','மாணவர் விவரம்')+'</h2><p>'+tr('Optional. Use a nickname. Your teacher will see this profile, past and future practice totals, mock count and course access status. Removing your profile stops sharing and keeps your own progress.','விருப்பத்தேர்வு. புனைப்பெயரைப் பயன்படுத்தவும். உங்கள் ஆசிரியர் இந்த விவரம், பழைய மற்றும் புதிய பயிற்சி முடிவுகள், தேர்வு எண்ணிக்கை மற்றும் வகுப்பு அணுகலைப் பார்ப்பார். விவரத்தை நீக்கினால் பகிர்வு நிற்கும். உங்கள் முன்னேற்றம் சேமிக்கப்படும்.')+'</p><form class="p4-form"><label>'+tr('Nickname','புனைப்பெயர்')+'<input name="nickname" required maxlength="50"></label><label>'+tr('Exam','தேர்வு')+'<select name="goal"><option>NEET</option><option>JEE</option><option>Both</option></select></label><label class="p4-check"><input type="checkbox" required>'+tr('Share with DK Lectures. If under 18, I have parent or guardian permission.','DK Lectures உடன் பகிர்கிறேன். 18 வயதுக்குக் கீழ் எனில் பெற்றோர் அனுமதி பெற்றுள்ளேன்.')+'</label><button class="btn">'+tr('Save and share','சேமித்துப் பகிரவும்')+'</button></form>'+(p?btn('remove',tr('Remove shared profile','பகிர்வை நிறுத்து')):'');
 const f=box.querySelector('form');f.elements.nickname.value=p?.nickname||'';f.elements.goal.value=p?.goal||'NEET';
 save(async d=>{const v={nickname:d.get('nickname').trim(),goal:d.get('goal')};await read(p?client.from('dk_student_profiles').update(v).eq('student',who).select().single():client.from('dk_student_profiles').insert(v));await showMember('profile');if(modalDK)modalDK.querySelector('[role=status]').textContent=tr('Shared','பகிரப்பட்டது')});
 }else if(action==='remove'){
 await read(client.from('dk_student_profiles').delete().eq('student',who));box.textContent=tr('Profile removed. Your progress is retained.','பகிர்வு நிறுத்தப்பட்டது.');
 }else if(action==='series'){
 const c=await read(client.from('dk_courses').select('title,published').eq('id',id).single());
 const row=await read(client.from('dk_course_material').select('test_series,test_revision').eq('course',id).single());
 const tests=row.test_series,letters=['A','B','C','D'];
 let revision=row.test_revision;
 const button=(key,label)=>'<button type="button" class="btn sm" data-'+key+'>'+label+'</button>';
 const root='<small>'+E(c.title)+'</small><h2>'+tr('Test series','தேர்வுத் தொடர்')+'</h2>';
 const at=sel=>box.querySelector(sel);
 function list(){
 box.innerHTML=root+(isAdmin?button('new','+ Add test'):'')+(tests.length?'':'<p>'+tr('No tests yet.','இன்னும் தேர்வுகள் இல்லை.')+'</p>')+tests.map((t,i)=>'<article class="p4-panel"><h3>'+E(t.title)+'</h3><p>'+t.q.length+' '+tr('questions','கேள்விகள்')+'</p><div class="row">'+button('run="'+i+'"',tr('Start test','தொடங்கு'))+(isAdmin?button('modify="'+i+'"','Edit test')+button('remove="'+i+'"','Remove test'):'')+'</div></article>').join('')+btn('open',tr('Back to course','வகுப்புக்குத் திரும்பு'),id);
 box.onclick=e=>{
 const d=e.target.closest('button')?.dataset;if(!d)return;
 if('run' in d)return run(tests[d.run]);
 if(!isAdmin)return;
 if('new' in d)edit(tests.length);
 if('modify' in d)edit(+d.modify);
 if('remove' in d&&confirm('Remove this test from '+c.title+'?'))save(tests.filter((_,i)=>i!==+d.remove));
 };
 }
 async function save(next){
 if(!isAdmin||who!==user?.id||dialog!==modalDK)return;
 const controls=[...box.querySelectorAll('button,input,textarea,select')];controls.forEach(b=>b.disabled=true);
 status.textContent='Saving…';
 try{
 revision=await read(client.rpc('dk_set_series',{cid:id,tests:next,revision}));
 tests.splice(0,tests.length,...next);list();status.textContent='Test series saved.';
 }catch{status.textContent='Save failed. Check your connection or reopen if edited elsewhere.';controls.forEach(b=>b.disabled=false)}
 }
 function edit(i){
 box.onclick=null;status.textContent='';
 const test=tests[i];
 box.innerHTML=root+'<form class="p4-form"><label>Test title<input required maxlength="160" name="testTitle" placeholder="e.g. Mechanics • Test 1"></label><div class="p4-form" data-questions></div><div class="row">'+button('plus','+ Add question')+'<button class="btn" type="submit">Save test</button>'+button('cancel','Cancel')+'</div></form>';
 const form=at('form'),host=at('[data-questions]');
 form.elements.testTitle.value=test?.title||'';
 function add(q){
 const el=document.createElement('section');el.className='p4-panel p4-form';
 el.innerHTML='<strong></strong><label>Question<textarea required rows="3" maxlength="4000"></textarea></label>'+letters.map(l=>'<label>Option '+l+'<input required maxlength="800"></label>').join('')+'<label>Correct answer<select required><option value="">Choose</option>'+letters.map((l,j)=>'<option value="'+j+'">'+l+'</option>').join('')+'</select></label><label>Step-by-step solution<textarea rows="3" maxlength="6000"></textarea></label>'+button('drop','Remove question');
 host.append(el);el.querySelector('strong').textContent='Question '+host.children.length;
 if(q){el.querySelectorAll('textarea,input,select').forEach((a,j)=>a.value=[q.text,...q.options,q.answer,q.solution][j])}
 el.querySelector('[data-drop]').onclick=()=>{if(host.children.length===1){status.textContent='Keep at least one question.';return}el.remove();host.querySelectorAll('strong').forEach((s,k)=>s.textContent='Question '+(k+1))};
 }
 if(test)test.q.forEach(add);else add();
 at('[data-plus]').onclick=()=>{add();host.lastElementChild.querySelector('textarea').focus()};
 at('[data-cancel]').onclick=list;
 form.onsubmit=e=>{
 e.preventDefault();
 for(const a of form.querySelectorAll('[required]'))if(!a.value.trim()){a.focus();return}
 const next=tests.slice();
 next[i]={title:form.elements.testTitle.value.trim(),q:Array.from(host.children,el=>{
 const [text,a,b,c,d,key,solution]=Array.from(el.querySelectorAll('textarea,input,select'),x=>x.value.trim());
 return {text,options:[a,b,c,d],answer:Number(key),solution};
 })};
 if(!c.published||confirm('Save this test for enrolled students now?'))save(next);
 };
 }
 function run(t){
 box.onclick=null;status.textContent='';
 box.innerHTML=root+'<h3>'+E(t.title)+'</h3><form class="p4-form">'+t.q.map((q,i)=>'<section class="p4-panel" style="white-space:pre-wrap;overflow-wrap:anywhere"><strong>'+(i+1)+'. '+E(q.text)+'</strong>'+q.options.map((opt,j)=>'<label style="display:flex;gap:10px;padding:10px"><input style="width:auto" type="radio" name="q'+i+'" value="'+j+'">'+letters[j]+'. '+E(opt)+'</label>').join('')+'<p></p></section>').join('')+'<button class="btn">'+tr('Submit test','சமர்ப்பிக்க')+'</button></form>'+button('back',tr('All tests','அனைத்து தேர்வுகள்'));
 at('[data-back]').onclick=list;
 at('form').onsubmit=e=>{
 e.preventDefault();let score=0;
 const form=e.target,answers=new FormData(form);
 form.querySelectorAll('section').forEach((el,i)=>{
 const q=t.q[i],a=answers.get('q'+i),ok=a===String(q.answer);if(ok)score++;
 el.querySelector('p').textContent=(ok?'✓ ':a===null?'Skipped · ':'✗ ')+letters[q.answer]+'. '+q.options[q.answer]+'\n'+q.solution;
 });
 form.querySelectorAll('input,button').forEach(x=>x.disabled=true);
 const h=at('h3');h.textContent=t.title+' · '+score+' / '+t.q.length;h.scrollIntoView({block:'center'});
 };
 }
 list();
 }else if(action==='roster'&&isAdmin){
 const rows=await read(client.rpc('dk_roster'));
 box.innerHTML='<h2>Students & progress</h2><p>Opted-in learners · synced activity only</p>'+ (rows.map(r=>'<article class="p4-panel"><h3>'+E(r.nickname)+' · '+E(r.goal)+'</h3><p>'+r.correct+' correct / '+r.practice+' practice attempts · '+r.mocks+' mocks</p><p>'+E(r.access_summary||'Free')+'</p></article>').join('')||'<p>No shared profiles yet.</p>');
 }else if((action==='create'||action==='edit')&&isAdmin){
 const course=id?await read(client.from('dk_courses').select('*').eq('id',id).single()):null;
 const material=id?await read(client.from('dk_course_material').select('lesson').eq('course',id).single()):null;
 const parts=('\n'+(material?.lesson||'')).replace(/\r\n/g,'\n').split(/(?=^((?:Chapter|Lesson) \d+ • ))/m);
 const intro=parts.shift().trim();
 const chapters=[];
 while(parts.length){parts.shift();const part=parts.shift();if(!part)break;const [head,...body]=part.split('\n');chapters.push({key:chapterKey(head),title:head.slice(head.indexOf(' • ')+3),text:body.join('\n').trim()})}
 box.innerHTML='<h2>'+(id?'Edit course':'Add course')+'</h2><form class="p4-form dkform"><label>Course title<input name="heading" maxlength="140" required placeholder="Course name"></label><div class="dkgrid"><label>Category<select name="category">'+dkGroups.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')+'</select></label><label>Display order<input type="number" min="1" max="9999" required name="sort"></label></div><label>Course amount (₹)<input type="number" name="fee" inputmode="numeric" required min="1" max="999999" step="1"></label><small>One-time payment per student</small><label>Course introduction or lesson text<textarea rows="5" name="intro" placeholder="Your introduction in Tamil or English"></textarea></label><h3>Chapters and lessons</h3><small>Use the arrows to change the order. Chapter numbers stay with their videos and PDFs.</small><div class="p4-form" data-lessons></div><div class="row"><button type="button" class="btn sm" data-new="Chapter">+ Add chapter</button><button type="button" class="btn sm" data-new="Lesson">+ Add lesson</button></div><label class="dklist"><input type="checkbox" name="listed">Publish for real purchases at the entered amount</label><small>Leave unchecked to keep this course private. Save before adding recordings or PDFs.</small><div class="dksave"><p class="dkmsg" role="status"></p><div class="row"><button class="btn" type="submit">Save course</button>'+btn('courses','Cancel')+'</div></div></form>';
 const form=box.querySelector('form'),f=form.elements,host=form.querySelector('[data-lessons]'),msg=form.querySelector('.dkmsg');
 f.heading.value=course?.title||'';f.category.value=course?.course_group??0;f.sort.value=course?.course_order||100;f.intro.value=intro;f.listed.checked=!!course?.published;f.fee.value=(course?.price_paise??49900)/100;
 const used=new Set(chapters.map(c=>c.key));
 function addPart(c,open=false){
 const el=document.createElement('details');el.dataset.key=c.key;el.open=open;
 el.innerHTML='<summary></summary><div class="p4-form"><label>Title<input required maxlength="180" data-part-title></label><label>Lesson content<textarea rows="8" data-part-body></textarea></label><div class="row"><button type="button" class="btn sm" data-up>↑ Move up</button><button type="button" class="btn sm" data-down>↓ Move down</button><button type="button" class="btn sm" data-remove>Remove</button></div></div>';
 const name=el.querySelector('input'),label=el.querySelector('summary');name.value=c.title;el.querySelector('textarea').value=c.text;
 name.oninput=()=>{label.textContent=c.key+' · '+(name.value||'Untitled')};name.oninput();
 name.oninvalid=()=>el.open=true;
 el.querySelector('[data-up]').onclick=()=>{if(el.previousElementSibling)host.insertBefore(el,el.previousElementSibling)};
 el.querySelector('[data-down]').onclick=()=>{if(el.nextElementSibling)host.insertBefore(el.nextElementSibling,el)};
 el.querySelector('[data-remove]').onclick=()=>{if(confirm('Remove '+c.key+' from this edit? Save to apply.'))el.remove()};
 host.append(el);if(open)name.focus();
 }
 chapters.forEach(c=>addPart(c));
 for(const button of form.querySelectorAll('[data-new]'))button.onclick=()=>{
 const kind=button.dataset.new;let n=1;for(const key of used)if(key.startsWith(kind+' '))n=Math.max(n,Number(key.split(' ')[1])+1);
 const key=kind+' '+n;used.add(key);addPart({key,title:'',text:''},true)
 };
 const submit=form.querySelector('[type=submit]');
 const update=()=>submit.textContent=f.listed.checked?(course?.published?'Save published course':'Publish course'):'Save private draft';f.listed.onchange=update;update();
 form.onsubmit=async e=>{
 e.preventDefault();if(submit.disabled)return;
 const arr=Array.from(host.children),keys=arr.map(el=>el.dataset.key);
 const title=f.heading.value.trim(),live=f.listed.checked;
 const chunks=[f.intro.value.trim()];
 for(const el of arr){
 const t=el.querySelector('input').value.trim(),b=el.querySelector('textarea').value.trim();
 if(!t){el.open=true;el.querySelector('input').focus();return}
 if(/^(Chapter|Lesson) \d+ • /m.test(b)){msg.textContent='Use Add chapter or Add lesson for a new numbered section.';return}
 chunks.push(el.dataset.key+' • '+t+'\n'+b)
 }
 const body=chunks.filter(Boolean).join('\n\n').trim();
 if(!title||!body||body.length>45000||/^(Chapter|Lesson) \d+ • /m.test(chunks[0])){msg.textContent='Enter a title and introduction or add a chapter. Use the chapter buttons for numbered sections. Maximum 45,000 characters.';return}
 if((live||course?.published)&&!confirm(live?'Publish these details and enable real ₹'+Number(f.fee.value)+' purchases?':'Unpublish this course? Existing students will lose access while it is private.'))return;
 submit.disabled=true;msg.textContent='Saving…';
 try{
 if(id&&chapters.some(c=>!keys.includes(c.key))){
 const linked=[...await recordings(),...await listPdfs()].find(v=>v.section&&!keys.includes(v.section)&&chapters.some(c=>c.key===v.section));
 if(linked){msg.textContent='Remove or reassign attachments before deleting '+linked.section+'.';return}
 }
 const result=await client.rpc('dk_edit_course_v3',{fee:Number(f.fee.value)*100,old_fee:course?.price_paise??null,cid:id||null,heading:title,body,listed:live,category:Number(f.category.value),sort_number:Number(f.sort.value),old_body:material?.lesson??null,old_title:course?.title??null,old_live:course?.published??null,old_category:course?.course_group??null,old_sort:course?.course_order??null});
 if(result.error){msg.textContent=result.error.message.includes('Changed since opening')?'This course changed in another tab. Copy your edits and reopen it.':'Could not save. Check your connection and permissions.';return}
 if(dialog!==modalDK||user?.id!==who)return;
 const cid=result.data;box.innerHTML='<h2>'+E(title)+'</h2><p>'+(live?'Published · ₹'+Number(f.fee.value):'Private draft saved')+'</p><div class="row">'+btn('edit','Edit course',cid)+btn('videos','Add videos',cid)+btn('pdfs','Add PDFs',cid)+btn('series','Test series',cid)+btn('open','Preview',cid)+btn('courses','All courses')+'</div>';window.scrollTo(0,0)
 }catch{msg.textContent='Could not confirm the save. Check your connection.'}finally{submit.disabled=false}
 };

 }else if(action==='pdfs'&&isAdmin){
 const course=await read(client.from('dk_courses').select('title,published').eq('id',id).single());
 const material=await read(client.from('dk_course_material').select('lesson').eq('course',id).single());
 const pdfs=await listPdfs();
 box.innerHTML='<h2>Course PDFs</h2><strong>'+E(course.title)+'</strong><small>'+(course.published?'Visible to enrolled students':'Private draft')+'</small><form class="p4-form dkform"><label>Chapter or lesson<select name="section"><option value="">Course overview</option>'+material.lesson.split(/\r?\n/).filter(chapterKey).map(c=>'<option value="'+E(chapterKey(c))+'">'+E(c)+'</option>').join('')+'</select></label><label>PDF title<input name="caption" maxlength="80" required></label><label>PDF file · up to 10 MB<input name="pdf" type="file" accept="application/pdf,.pdf" required></label><p role="status" class="dkmsg"></p><button class="btn" type="submit">Upload PDF</button></form><div class="row">'+btn('open','Preview course',id)+btn('edit','Edit course',id)+btn('courses','All courses')+'</div><h3>Notes ('+pdfs.length+')</h3>';
 const form=box.querySelector('form'),f=form.elements,msg=form.querySelector('.dkmsg'),submit=form.querySelector('button');
 form.onsubmit=async e=>{
 e.preventDefault();if(submit.disabled)return;
 const file=f.pdf.files[0],name=f.caption.value.trim();
 if(!name||!file||file.size>10000000||!file.size||!file.name.toLowerCase().endsWith('.pdf')){msg.textContent='Enter a title and select a PDF up to 10 MB.';return}
 if(course.published&&!confirm('Share this PDF with enrolled students?'))return;
 submit.disabled=true;msg.textContent='Uploading…';
 try{
 if(!(await file.slice(0,5).text()).startsWith('%PDF-')){msg.textContent='Choose a valid PDF file.';return}
 const section=f.section.value,part=section?section[0]+section.split(' ')[1]:'G';
 const encoded=btoa(String.fromCharCode(...new TextEncoder().encode(name))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 await read(pdfBucket.upload(prefix+'/'+part+'_'+crypto.randomUUID()+'_'+encoded+'.pdf',file,{contentType:'application/pdf',upsert:false}));
 await showMember('pdfs',id)
 }catch{msg.textContent='Could not confirm upload. Check Notes before retrying.'}finally{submit.disabled=false}
 };
 for(const pdf of pdfs){
 const line=document.createElement('div');line.className='row';line.append(pdf.section||'Course overview');pdfLink(pdf,line);
 const remove=document.createElement('button');remove.textContent='Remove PDF';remove.className='btn sm';remove.onclick=async()=>{
 if(!confirm('Permanently remove “'+pdf.title+'” from this course?'))return;
 try{await read(pdfBucket.remove([pdf.path]));await showMember('pdfs',id)}catch{status.textContent='Could not remove file.'}
 };line.append(remove);box.append(line)
 }
 }else if(action==='videos'&&isAdmin){
 const course=await read(client.from('dk_courses').select('title,published').eq('id',id).single());
 const material=await read(client.from('dk_course_material').select('lesson').eq('course',id).single());
 const chapters=material.lesson.split(/\r?\n/).filter(chapterKey);
 const vids=await recordings();
 box.innerHTML='<h2>Course videos</h2><strong>'+E(course.title)+'</strong><small>'+(course.published?'Published · Changes will be visible to enrolled students.':'Private draft · Only administrators can preview.')+'</small><form class="p4-form"><label>Chapter or lesson<select name="section" style="width:100%;padding:10px;border-radius:8px"><option value="">Course overview</option>'+chapters.map(c=>'<option value="'+E(chapterKey(c))+'">'+E(c)+'</option>').join('')+'</select></label><label>Video title<input name="caption" required maxlength="150" placeholder="Example · Friction, Part 1"></label><label>Play order<input type="number" min="1" max="9999" required name="position" value="'+Math.min(9999,1+Math.max(0,...vids.map(v=>v.position)))+'"></label><label>Source<select name="source" style="width:100%;padding:10px;border-radius:8px"><option value="yt">YouTube link</option><option value="mp4">Upload MP4</option></select></label><div data-yt><label>YouTube video link<input type="url" name="link" placeholder="https://youtu.be/…" required></label><small>Use an embeddable public or unlisted video. Anyone with an unlisted link can share it.</small></div><div data-file hidden><label>Private MP4 · up to 50 MB<input type="file" accept="video/mp4,.mp4" name="clip"></label><small>For longer recordings, use a YouTube link. Keep this window open until the upload finishes.</small></div><p role="status" style="color:#854200"></p><button class="btn" type="submit">Save video</button></form><div class="row">'+btn('open','Preview course',id)+btn('courses','All courses')+'</div><h3>Recordings ('+vids.length+')</h3>';
 const form=box.querySelector('form'),fields=form.elements,msg=form.querySelector('p'),submit=form.querySelector('button');
 const changeSource=()=>{const file=fields.source.value==='mp4';box.querySelector('[data-yt]').hidden=file;box.querySelector('[data-file]').hidden=!file;fields.link.required=!file;fields.link.disabled=file;fields.clip.required=file;fields.clip.disabled=!file};
 fields.source.onchange=changeSource;changeSource();
 form.onsubmit=async e=>{
 e.preventDefault();if(submit.disabled)return;
 const file=fields.source.value==='mp4'?fields.clip.files[0]:null;
 const yt=file?null:youtubeId(fields.link.value);
 if(!fields.caption.value.trim()){msg.textContent='Enter a video title.';return}
 if(!file&&!yt){msg.textContent='Paste a YouTube video link, including https://. Playlist links alone cannot be played.';return}
 if(file&&(!/\.mp4$/i.test(file.name)||file.size>50000000||!file.size)){msg.textContent='Choose an MP4 up to 50 MB or use a YouTube link.';return}
 const vid=crypto.randomUUID(),path=file?id+'/'+vid+'.mp4':null;
 const record={id:vid,course:id,title:fields.caption.value.trim(),section:fields.section.value,position:Number(fields.position.value),youtube:yt,object_path:path};
 if(course.published&&!confirm('Add this video to the published course?'))return;
 submit.disabled=true;msg.textContent=file?'Uploading… Please keep this page open.':'Saving…';
 let uploaded=false;
 try{
 if(file){const result=await bucket.upload(path,file,{contentType:'video/mp4',upsert:false,cacheControl:'60'});if(result.error)throw result.error;uploaded=true}
 const result=await client.from('dk_course_videos').insert(record);
 if(result.error){if(uploaded&&result.status>=400&&result.status<500)await bucket.remove([path]);throw result.error}
 if(dialog===modalDK&&user?.id===who){await showMember('videos',id);modalDK?.querySelector('form p')?.replaceChildren('Video saved. Use Preview course to check playback.')}
 }catch{msg.textContent='Could not confirm the save. Check Recordings before retrying. For uploads check storage and file size.';submit.disabled=false}
 };
 for(const v of vids){
 const group=document.createElement('div');group.className='p4-panel';
 const label=document.createElement('small');label.textContent=(v.section||'Course overview')+' · '+v.position+' · '+(v.youtube?'YouTube':'MP4');group.append(label);player(v,group);

 const edit=document.createElement('button');edit.className='btn sm';edit.textContent='Edit video';edit.style.marginRight='8px';group.append(edit);
 edit.onclick=()=>{
 if(group.querySelector('form'))return;
 const patch=document.createElement('form');patch.className='p4-form dkform';patch.innerHTML='<label>Video title<input name="caption" required maxlength="150"></label><label>Chapter or lesson<select name="section">'+fields.section.innerHTML+'</select></label><label>Play order<input name="position" type="number" min="1" max="9999" required></label>'+(v.youtube?'<label>YouTube link<input type="url" name="link" required></label>':'')+'<p role="status"></p><div class="row"><button class="btn" type="submit">Save changes</button><button class="btn sm" type="button">Cancel</button></div>';
 group.append(patch);const p=patch.elements;p.caption.value=v.title;p.section.value=v.section;p.position.value=v.position;if(v.youtube)p.link.value='https://youtu.be/'+v.youtube;
 patch.querySelector('[type=button]').onclick=()=>patch.remove();
 patch.onsubmit=async e=>{e.preventDefault();const data={title:p.caption.value.trim(),section:p.section.value,position:Number(p.position.value)};if(v.youtube)data.youtube=youtubeId(p.link.value);if(!data.title||v.youtube&&!data.youtube){patch.querySelector('p').textContent='Check the title and video link.';return}
 if(course.published&&!confirm('Update this recording for enrolled students?'))return;
 try{await read(client.from('dk_course_videos').update(data).eq('id',v.id).eq('course',id).select('id').single());await showMember('videos',id)}catch{patch.querySelector('p').textContent='Unable to save changes.'}
 };
 };
 const remove=document.createElement('button');remove.className='btn sm';remove.textContent='Remove video';remove.style.marginTop='8px';
 remove.onclick=async()=>{
 if(!confirm('Remove “'+v.title+'” from this course? '+(v.youtube?'The YouTube original stays on YouTube.':'The uploaded file will be deleted.')))return;
 remove.disabled=true;
 try{await read(client.from('dk_course_videos').delete().eq('id',v.id).eq('course',id).select('id').single());if(v.object_path)await read(bucket.remove([v.object_path]));await showMember('videos',id)}
 catch{remove.textContent='Check recordings and storage before retrying.'}
 };
 group.append(remove);box.append(group)
 }

 }else if(action==='courses'){
 let query=client.from('dk_courses').select('id,title,price_paise,published,course_group,course_order').order('course_order').order('title');
 const rows=await read(isAdmin?query:query.eq('published',true));
 const access=await read(client.from('dk_access').select('course,state,expires_at').eq('student',who));
 const owned=c=>access.some(x=>x.course===c&&['granted','paid'].includes(x.state)&&(!x.expires_at||Date.parse(x.expires_at)>Date.now()));
 const ready=!isAdmin&&rows.length>0&&(await read(client.functions.invoke('dk-checkout',{body:{action:'status'}})).catch(()=>null))?.ready===true;
 box.innerHTML='<h2>'+tr('Premium courses','சிறப்பு வகுப்புகள்')+'</h2><p>'+tr('Free lessons and practice stay open.','இலவச வகுப்புகளும் பயிற்சியும் தொடரும்.')+'</p>'+(isAdmin?btn('create','Add course'):'')+'';
 if(inline)box.insertAdjacentHTML('beforeend','<input type="search" aria-label="Find a course" placeholder="Find a course" style="padding:13px;border-radius:12px;border:1px solid #b9cae2">');
 const buckets=[[],[],[],[]];for(const row of rows)buckets[row.course_group??3].push(row);
 const labels=[tr('Class 11','வகுப்பு 11'),tr('Class 12','வகுப்பு 12'),tr('Exam preparation','தேர்வுப் பயிற்சி'),tr('Other courses','பிற வகுப்புகள்')];
 box.innerHTML+=buckets.map((items,i)=>items.length?'<h3 style="margin-top:22px;color:#2455a0">'+labels[i]+' · '+items.length+'</h3>'+'<div class="dkgrid">'+items.map(r=>'<article class="p4-panel"><h3>'+E(r.title)+'</h3><p>'+(r.published?'':'Private draft · ')+(owned(r.id)?tr('Enrolled','சேர்ந்துள்ளீர்கள்'):'₹'+(r.price_paise/100)+' · '+tr('One-time payment','ஒருமுறை கட்டணம்'))+'</p><div class="row">'+(isAdmin||owned(r.id)?btn('open',isAdmin?'Preview':tr('Open course','வகுப்பைத் திற'),r.id):ready&&r.price_paise>=100?btn('review',tr('Review purchase','விவரங்கள்'),r.id):tr('Enrolment closed','சேர்க்கை தற்போது இல்லை'))+(isAdmin?btn('edit','Edit course',r.id)+btn('videos','Add videos',r.id)+btn('pdfs','Add PDFs',r.id)+btn('test','Test checkout',r.id):'')+'</div>'+(isAdmin||owned(r.id)?'<div style="margin-top:12px">'+btn('series',isAdmin?'Test series':tr('Test series','தேர்வுத் தொடர்'),r.id)+'</div>':'')+'</article>').join('')+'</div>':'').join('')||'<p>'+tr('No premium courses listed yet.','இன்னும் சிறப்பு வகுப்புகள் சேர்க்கப்படவில்லை.')+'</p>';
 if(inline)box.querySelector('[type=search]').oninput=e=>{const term=e.target.value.trim().toLowerCase();for(const grid of box.querySelectorAll('.dkgrid')){for(const card of grid.children)card.hidden=!card.querySelector('h3').textContent.toLowerCase().includes(term);grid.previousElementSibling.hidden=!grid.querySelector('article:not([hidden])')}};
 }else if(action==='review'){
 const c=await read(client.from('dk_courses').select('title,price_paise').eq('id',id).eq('published',true).single());
 box.innerHTML='<h2>'+E(c.title)+'</h2><p>'+tr('₹'+(c.price_paise/100)+' once for this account. No renewal. Access starts after payment verification.','இந்தக் கணக்கிற்கு ஒருமுறை ₹'+(c.price_paise/100)+'. கட்டணம் உறுதியானதும் அணுகலாம்.')+'</p>'+(id==='93b4a821-4d5e-4165-9c61-312441151f99'?'<p>'+tr('Six written lessons with worked examples, Tamil explanations and four final problems.','ஆறு எழுத்துப் பாடங்கள், தமிழ் விளக்கங்கள், படிப்படியான தீர்வுகள் மற்றும் நான்கு பயிற்சிக் கணக்குகள்.')+'</p><p>'+tr('Request a full refund within 7 days of payment. Duplicate charges and unresolved access failures also qualify after 7 days. Email mdkonlight@gmail.com.','7 நாட்களுக்குள் முழுக் கட்டணத்தைத் திரும்பக் கோரலாம். இரட்டைக் கட்டணம் அல்லது தீர்க்கப்படாத அணுகல் பிரச்சினைக்கு அதன் பிறகும் கோரலாம். தொடர்புக்கு mdkonlight@gmail.com.')+'</p>':'')+'<a target="_blank" rel="noopener" href="privacy.html#courses">'+tr('Payment and refund support','கட்டண உதவி')+'</a>'+btn('buy',tr('Pay ₹'+(c.price_paise/100)+' with Razorpay','₹'+(c.price_paise/100)+' செலுத்தவும்'),id);box.querySelector('[data-member="buy"]').dataset.fee=c.price_paise;
 }else if((action==='test'&&isAdmin)||action==='buy'){
 const test=action==='test',pending=tr('Payment unconfirmed. If debited, do not pay again. Check Courses or email mdkonlight@gmail.com.','பணம் பிடித்திருந்தால் மீண்டும் செலுத்த வேண்டாம். உதவிக்கு mdkonlight@gmail.com');
 box.textContent=test?'Preparing test checkout…':tr('Preparing checkout…','காத்திருக்கவும்…');
 const call=async fields=>{const result=await read(client.functions.invoke(test?'dk-checkout-test':'dk-checkout',{body:{course:id,...fields}}));if(result.error)throw Error();return result};
 const order=await call(test?{}:{action:'create'});
 if(order.pending){box.textContent=pending;return}
 if(!order.id?.startsWith(test?'rzp_test_':'rzp_live_')||!Number.isSafeInteger(order.amount)||order.amount<100)throw Error();
 if(!test&&order.amount!==Number(expectedFee)){box.textContent='The pending order amount differs from the displayed fee. No payment started. Contact support before retrying.';return}
 if(!window.Razorpay)await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://checkout.razorpay.com/v1/checkout.js';script.onload=resolve;script.onerror=reject;document.head.append(script)});
 if(modalDK!==dialog||who!==user?.id)return;
 const checkout=new window.Razorpay({key:order.id,amount:order.amount,currency:'INR',order_id:order.order,name:test?'DK Lectures · TEST':'DK Lectures',handler:async r=>{
 try{const res=await call({action:"verify",order:order.order,payment:r.razorpay_payment_id,signature:r.razorpay_signature});if(!test){if(res.state==='paid')return showMember('open',id);box.textContent=res.state==='refunded'?'Refunded':pending;return}box.textContent=res.verified?'Test verified. No real access granted.':'Unverified'}catch{box.textContent=test?'Test payment could not be verified.':pending}
 },modal:{ondismiss:()=>{box.textContent=test?'Test cancelled.':pending}}});
 box.textContent=test?'Test only. No real payment or course access.':pending;
 dialog.close();dialog.show();checkout.open();
 }else if(action==='open'){
 const row=await read(client.from('dk_course_material').select('lesson').eq('course',id).maybeSingle());
 const notes=row?.lesson?await listPdfs().catch(()=>{status.textContent='Could not load PDF notes.';return []}):[];
 const vids=row?.lesson?await recordings().catch(()=>{status.textContent=tr('Could not load recordings. Reopen the course.','காணொளிகள் ஏற்றப்படவில்லை.');return []}):[];
 const sections=('\n'+(row?.lesson||'')).split(/\n+(?=(?:Chapter|Lesson) \d+ • )/);
 if(row?.lesson||sections.length>1||notes.length||vids.length||isAdmin&&row?.lesson){
 const info=document.createElement('p');info.style.whiteSpace='pre-line';info.textContent=sections.shift();box.replaceChildren(info);
 if(isAdmin)box.insertAdjacentHTML('beforeend',btn('edit','Edit course',id)+btn('videos','Add videos',id)+btn('pdfs','Add PDFs',id));
 for(const pdf of notes.filter(p=>!p.section||!sections.some(s=>chapterKey(s)===p.section)))pdfLink(pdf,box);
 for(const v of vids.filter(v=>!v.section||!sections.some(s=>chapterKey(s)===v.section)))player(v,box);
 for(const section of sections){
 const [title,...body]=section.split('\n'),item=document.createElement('details'),heading=document.createElement('summary'),content=document.createElement('div');
 item.className='p4-panel';heading.style.cssText='font-weight:700;cursor:pointer;line-height:1.5;padding:8px 0';heading.textContent=title;content.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7;padding-block:10px';content.textContent=body.join('\n').trim();item.append(heading);const clips=vids.filter(v=>v.section&&v.section===chapterKey(section));if(clips.length)heading.textContent+=' · ▶ '+clips.length;for(const v of clips)player(v,item);for(const pdf of notes.filter(p=>p.section&&p.section===chapterKey(section)))pdfLink(pdf,item);item.append(content);item.ontoggle=()=>{if(!item.open)item.querySelectorAll('video').forEach(el=>el.pause());if(!item.open)item.querySelectorAll('iframe').forEach(el=>el.parentElement.replaceChildren())};box.append(item);
 }
 if(row?.lesson)box.insertAdjacentHTML('beforeend',btn('series',tr('Test series','தேர்வுத் தொடர்'),id)); const back=document.createElement('button');back.className='btn sm';back.dataset.member='courses';back.textContent=tr('All courses','அனைத்து வகுப்புகள்');box.append(back);return;
 }
 box.style.whiteSpace='pre-wrap';box.textContent=row?.lesson||tr('Locked. This account has no active access.','இந்தக் கணக்கிற்கு அணுகல் இல்லை.');
 }
 }catch{box.textContent=action==='test'?'Test checkout unavailable. Check the Razorpay test credentials and course price.':tr('Could not load. Check your connection and retry.','மீண்டும் முயலவும்.')}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-member]');if(b)showMember(b.dataset.member,b.dataset.course,b.dataset.fee)});

globalThis.DKCloud={userId,record,sync,refreshContent};
app.addEventListener("click",async e=>{
 const b=e.target.closest("[data-p4]");if(!b)return;const k=b.dataset.p4,id=b.dataset.id;
 if(["signin","signup","reset"].includes(k)){authMode=k;authError=false;authMessage="";repaintAccount();return}
 if(k==="sync"){await sync();return}
 if(k==="import"){importGuest();return}
 if((k==="logout"||k==="offlineLogout")&&client){
  if(k==="offlineLogout"&&!window.confirm("Pending records will stay on this browser until you sign in again. If browser data is cleared, those records may be lost. Continue?"))return;
  if(k==="logout"&&pending.length){const success=await sync();if(!success||pending.length){authError=true;authMessage="Some records have not synced. Reconnect and tap Sync now, or use Sign out offline. Pending records remain on this browser.";repaintAccount();return}}
  const {error}=await client.auth.signOut({scope:"local"});if(error){authMessage=msg(error);authError=true}else{authMessage="";authError=false;await handleSession(null,"SIGNED_OUT")}repaintAccount();return
 }
 if(k==="google"&&client&&googleReady){try{const {error}=await client.auth.signInWithOAuth({provider:"google",options:{redirectTo:URL_BASE}});if(error)throw error}catch(e){authError=true;authMessage=msg(e);repaintAccount()}return}
 if(routeName()!=="admin"||!isAdmin||!user)return;
 if(k==="refreshAdmin"){loadAdmin();return}
 if(k==="newItem"){editRow=null;editorKind="lecture";repaintAdmin();return}
 if(k==="edit"){editRow=adminRows.find(r=>r.id===id)||null;editorKind=editRow?.kind||"lecture";adminMessage="";repaintAdmin();return}
 if(k==="publish"){togglePublication(id);return}
});
app.addEventListener("change",e=>{
 if(routeName()!=="admin"||!isAdmin)return;
 if(e.target.name==="kind"){if(editRow){e.target.value=editRow.kind;return}editorKind=e.target.value;repaintAdmin()}
 if(e.target.name==="pdf"){const file=e.target.files?.[0],status=document.getElementById("dk-pdf-selection");if(status)status.textContent=file?"Selected: "+file.name+" ("+(file.size/1048576).toFixed(2)+" MB)":"No PDF selected."}
 if(e.target.name==="noteChapter"){const c=DK_PRACTICE.chapters.find(c=>c.id===e.target.value);if(c){e.target.form.elements.grade.value=String(c.grade);e.target.form.elements.subject.value="Physics"}}
});
app.addEventListener("submit",async e=>{
 if(e.target.id==="p4-auth"){e.preventDefault();handleAuth(e.target)}
 if(e.target.id==="p4-content-form"){e.preventDefault();saveContent(e.target)}
 if(e.target.id==="p4-pyq-form"){e.preventDefault();importPyqs(e.target)}
 if(e.target.id==="p4-password"&&client&&recovery&&user){e.preventDefault();const d=new FormData(e.target);try{const {error}=await client.auth.updateUser({password:String(d.get("password")||"")});if(error)throw error;recovery=false;authMode="signin";authError=false;authMessage="Password updated."}catch(err){authError=true;authMessage=msg(err)}repaintAccount()}
});
document.getElementById("language")?.addEventListener("click",updateAccountLink);
window.addEventListener("hashchange",()=>{updateAccountLink();if(routeName()==="tests")updateStudyLabel();if(routeName()==="admin"&&isAdmin&&!adminLoaded)loadAdmin()});
window.addEventListener("online",()=>{if(user)scheduleSync(50);refreshContent();checkGoogle()});
window.addEventListener("focus",()=>{if(user)scheduleSync(500)});
if(enabled){
 try{
  client=globalThis.supabase.createClient(cfg.projectUrl,cfg.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"implicit"}});
  const cached=get(contentKey,[]);if(Array.isArray(cached)&&cached.length)applyContent(cached);
  client.auth.onAuthStateChange((event,session)=>{setTimeout(()=>handleSession(session,event),0)});
  // INITIAL_SESSION is emitted by the SDK. A fallback makes blocked sessions readable.
  setTimeout(()=>{if(initializing){initializing=false;repaintAccount()}},12000);
  checkContent();setInterval(()=>{if(routeName()==="live")checkContent()},180000);checkGoogle();setInterval(()=>{if(user)scheduleSync(0)},60000)
 }catch(e){initializing=false;authMessage=msg(e);authError=true}
}
route();loadStreams();if(routeName()==="live")paint();updateAccountLink();
if(globalThis.DK_TEST_MODE)globalThis.DK_PHASE4_TEST={checkGoogle,get googleReady(){return googleReady},get user(){return user},get isAdmin(){return isAdmin},get events(){return events},get pending(){return pending},handleSession,accountView,adminView,record,sync,applyContent};
})();
