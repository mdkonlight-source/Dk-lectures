/* DK Lectures Phase 3: practice, mock tests and device-local progress. */
(function(){
"use strict";
DK.tests={};
 const B=DK_PRACTICE.bank,G=DK_PRACTICE.groups,byId=new Map(B.map(q=>[q.id,q])),byGroup=new Map(G.map(g=>[g.id,g]));
const key="dk-phase3-study-v1",mockKey="dk-phase3-active-mock-v1";
const baseBank=[...B];let accountScope=null;const activeKey=()=>accountScope?mockKey+":"+accountScope:mockKey;
let storageOK=true;
function read(k,f){try{const raw=localStorage.getItem(k);return raw?JSON.parse(raw):f}catch{storageOK=false;return f}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{storageOK=false}}
let saved=read(key,null)||{attempts:{},bookmarks:[],history:[]};saved.attempts=saved.attempts||{};saved.bookmarks=(saved.bookmarks||[]).filter(id=>byId.has(id)||/^cloud-[0-9a-f-]{36}$/i.test(id));saved.history=saved.history||[];
let active=read(mockKey,null);if(active&&(!Array.isArray(active.ids)||!active.ids.length||active.ids.some(id=>!active.questions?.[id]&&!byId.has(id))||!Number.isFinite(active.deadline)||active.ids.some(id=>active.questions?.[id]?.pyq?.classification!=="exact")))active=null;
let tab=active?"mock":"papers",group="all",difficulty="all",kind="all",query="",pointer=0,chosen=null,checked=false,onlyBook=false,mode="NEET",mgroup="all",size=45,minutes=60,manualTime=false,lastResult=null,confirmSubmit=false;
const examNames=["NEET","JEE Main","JEE Advanced"];let figuresOnly=false,pyqStatus="all",guestResumeKey="dk-phase3-guest-resume-v1",lastQuestionId=read(guestResumeKey,null);
let pyqExam="NEET",pyqReviewId=null,pyqYear="all",pyqTopic="all",pyqSession="all",pyqType="all",pyqSort="newest";
 const tr=(en,ta)=>t(en,ta), E=esc;
const groupName=id=>byGroup.get(id)?.name||id;
// NCERT is a display taxonomy. Do not rewrite legacy cloud chapter IDs or question IDs.
const NC=DK_PRACTICE.chapters,NCById=new Map(NC.map(c=>[c.id,c]));
const normalizeChapter=v=>String(v||"").toLowerCase().normalize("NFKD").replace(/&/g," and ").replace(/[^a-z0-9]+/g," ").trim();
const chapterAliases=new Map(NC.flatMap(c=>[c.name,...c.aliases].map(n=>[normalizeChapter(n),c.id])));
function ncertId(q){const found=chapterAliases.get(normalizeChapter(q.pyq?.topic));if(found)return found;const legacy=NC.filter(c=>c.legacy===q.chapter);return legacy.length===1?legacy[0].id:"other"}
function chapterMatches(q,id){return id==="all"||ncertId(q)===id||q.chapter===id}
function questionChapterName(q){const n=NCById.get(ncertId(q));return n?n.name+" ("+(n.grade===11?"XI":"XII")+")":q.pyq?.topic||groupName(q.chapter)}
function displayChapters(){return B.some(q=>ncertId(q)==="other")?[...NC,{id:"other",name:"Other / uncategorized",grade:0}]:NC}
function chapterOptions(current){
 const groups=[11,12].map(grade=>'<optgroup label="'+E(tr("Class "+grade,"வகுப்பு "+grade))+'">'+selectOptions(NC.filter(c=>c.grade===grade).map(c=>[c.id,c.number+". "+c.name]),current)+'</optgroup>').join("");
 return selectOptions([["all",tr("All chapters","அனைத்து அத்தியாயங்கள்")]],current)+groups+(B.some(q=>ncertId(q)==="other")?selectOptions([["other",tr("Other / uncategorized","பிற அத்தியாயங்கள்")]],current):"");
}
const letters="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function typeName(q){return q.type==="numeric"?tr("Numerical","எண்ணியல்"):q.type==="multi"?tr("Multiple correct","பல சரியான விடைகள்"):tr("Single correct","ஒரு சரியான விடை")}
function levelName(l){return tr(l,{"Foundation":"அடிப்படை","Standard":"நடுத்தரம்","Advanced":"மேம்பட்டது"}[l]||l)}
function fmt(n){return String(Math.round(n*100)/100)}
function attempted(q,value){if(q.type==="numeric"){return value!==null&&value!==undefined&&String(value).trim()!==""&&Number.isFinite(Number(value))}if(q.type==="multi")return Array.isArray(value)&&value.length>0;return Number.isInteger(value)&&value>=0&&value<q.options.length}
function correct(q,value){if(!attempted(q,value))return false;if(q.type==="numeric")return q.answerRange?Number(value)>=q.answerRange[0]&&Number(value)<=q.answerRange[1]:Math.abs(Number(value)-q.answer)<=Math.max(1e-9,Math.abs(q.answer)*1e-8);if(q.type==="multi"){const a=[...value].sort((a,b)=>a-b),b=[...q.answer].sort((a,b)=>a-b);return a.length===b.length&&a.every((x,i)=>x===b[i])}return value===q.answer}
function displayAnswer(q,v){if(!attempted(q,v))return tr("Unanswered","விடையளிக்கவில்லை");if(q.type==="numeric")return E(v);if(q.type==="multi")return v.map(i=>letters[i]+". "+notation(q.options[i])).join(" · ");return letters[v]+". "+notation(q.options[v])}
function displayCorrect(q){return q.type==="numeric"&&q.answerRange?E(q.answerRange[0])+" to "+E(q.answerRange[1]):displayAnswer(q,q.answer)}
 function save(){
 if(accountScope)return;
 // Keep older attempts available by ID without duplicating whole chapters.
 let state=saved;
 if(saved.history.length>5&&JSON.stringify(saved.history).length>1400000) state={...saved,history:saved.history.map((r,i)=>i<5||!Array.isArray(r.rows)||!r.rows.every(x=>byId.has(x.id))?r:compactMock(r))};
 write(key,state)
}
function cloudRecord(kind,payload){if(accountScope&&globalThis.DKCloud?.userId()===accountScope)globalThis.DKCloud.record(kind,payload)}
function log(q,isCorrect,source){const a=saved.attempts[q.id]||{total:0,correct:0,lastCorrect:false};a.total++;if(isCorrect)a.correct++;a.lastCorrect=isCorrect;a.lastAt=Date.now();a.source=source;saved.attempts[q.id]=a}
function toggleBookmark(id){const i=saved.bookmarks.indexOf(id);if(i>=0)saved.bookmarks.splice(i,1);else saved.bookmarks.push(id);save();cloudRecord("bookmark",{questionId:id,on:saved.bookmarks.includes(id)})}
function stats(){let done=Object.entries(saved.attempts).filter(([id])=>byId.has(id)).map(([,v])=>v),n=done.reduce((s,x)=>s+x.total,0),c=done.reduce((s,x)=>s+x.correct,0);return {unique:Object.keys(saved.attempts).filter(id=>byId.has(id)).length,attempts:n,correct:c,accuracy:n?Math.round(c/n*100):0}}
const action=(id,label,cls="btn alt sm",extra="")=>'<button class="'+cls+'" type="button" data-p3="'+E(id)+'" '+extra+'>'+label+'</button>';
function repaint(){if(routeName()==="tests")paint()}
function resetQuestion(){pyqReviewId=null;pointer=0;chosen=null;checked=false}
function navBtn(value,label){return '<button type="button" class="p3-tab '+(tab===value?"selected":"")+'" data-p3="tab" data-value="'+value+'" aria-pressed="'+(tab===value)+'">'+label+'</button>'}
function options(q,answer,disabled=false,show=false){
 let sel=(i)=>q.type==="multi"?Array.isArray(answer)&&answer.includes(i):answer===i;
 if(q.type==="numeric")return '<label class="p3-num">'+tr("Enter numerical answer (no units)","எண்ணியல் விடை (அலகுகள் இன்றி)")+'<input type="number" step="any" inputmode="decimal" id="p3-number" placeholder="'+tr("e.g. -2.5","எ.கா. -2.5")+'" value="'+E(answer??"")+'" '+(disabled?"disabled":"")+'></label>';
 return '<div class="p3-options">'+q.options.map((o,i)=>{let activeSel=sel(i),good=show&&(q.type==="multi"?q.answer.includes(i):q.answer===i),bad=show&&activeSel&&!good;return '<button type="button" class="p3-option '+(activeSel?'chosen ':'')+(good?'right ':'')+(bad?'wrong ':'')+'" data-p3="option" data-value="'+i+'" aria-pressed="'+activeSel+'" '+(disabled?"disabled":"")+'><span class="p3-letter">'+letters[i]+'</span><span>'+notation(o)+'</span>'+(activeSel?'<span class="p3-selected-icon" aria-hidden="true">✓</span>':'')+'</button>'}).join("")+'</div>'
}
// Keep mathematical text escaped. Only typographic spans come from the renderer.
function notation(value) {
 return E(String(value)).replace(/([A-Za-zΑ-Ωα-ω])_([A-Za-z0-9Α-Ωα-ω]+)/gu,'$1<sub>$2</sub>')
  .replace(/\^\(([-+−0-9./]+)\)|\^([−+-]?\d+)/g,(_,a,b)=>'<sup>'+(a||b)+'</sup>');
}
function workingLine(raw) {
 const text=raw.trim();
 if(!text)return '';
 const relation=/[=≈∝⇒→≤≥]/.test(text);
 const isMath=relation && !/\b[A-Za-z]{5,}\b/.test(text.replace(/(energy|power|force|work|speed|area|angle|total|current|distance|voltage|mass|resistance|density|height|length|radius|pressure|charge|ratio|flux|frequency|period|momentum|final|initial|change|average|field|wavelength|time|volume|load)\b/gi,'')) && !/\b(so|and|at|for|to|from|the|then|when|use|we|by|if|is|of|as)\b/i.test(text);
 if(isMath)return '<div class="dk-equation">'+notation(text)+'</div>';
 // Retain the original sentence and mark short embedded equalities.
 const pieces=text.split(/(,\s+|;\s+|\.\s+(?=[A-Z]))/);
 return '<p>'+pieces.map(part=>{
  if(!/[=≈∝]/.test(part))return notation(part);
  let at=part.search(/[=≈∝]/);
  let lhs=part.slice(0,at).match(/[^\s]+\s*$/);
  if(!lhs)return notation(part);
  let end=part.slice(at).search(/\s+(?:and|so|as|when|where|for|from|with|is|which|in|at|to|by|or|gives|because|then|hence|while)\b/i);
  let stop=end<0?part.length:at+end;
  return notation(part.slice(0,lhs.index))+'<span class="dk-inline">'+notation(part.slice(lhs.index,stop))+'</span>'+notation(part.slice(stop));
 }).join('')+'</p>';
}
function worked(q){
 const raw=String(q.solution||'').replace(/\r/g,'').trim();
 const body=raw.replace(/\n\nAnswer\s*·\s*[^\n]+$/,'');
 const steps=body.split(/(?:^|\n)Step[ \t]+\d+(?:[ \t]*[:.]\s*|[ \t]*\n)/i).map(t=>t.trim()).filter(Boolean);
 return '<section class="p3-solution dk-work"><div class="dk-work-title"><h3>'+tr('Worked solution','தீர்வின் விளக்கம்')+'</h3>'+
 (steps.length>1?'<span>'+steps.length+tr(' steps',' படிகள்')+'</span>':'')+'</div>'+solutionDiagram(q)+
 '<ol class="dk-steps">'+steps.map((step,i)=>'<li><div class="dk-step-title">'+tr('Step ','படி ')+(i+1)+'</div><div class="dk-work-body">'+step.split(/\n/).map(workingLine).join('')+'</div></li>').join('')+'</ol>'+
 '<div class="dk-final"><span>'+tr('Final answer','இறுதி விடை')+'</span><strong>'+displayCorrect(q)+'</strong></div></section>';
}
function solution(q,v){
 const ok=correct(q,v);
 return '<div class="p3-feedback '+(ok?'good':'bad')+'" role="status"><strong>'+ (ok?tr('Correct!','சரியான விடை!'):tr('Review the solution','விளக்கத்தைப் பாருங்கள்'))+'</strong>'+(!ok?'<div>'+tr('Correct answer','சரியான விடை')+' <b>'+displayCorrect(q)+'</b></div>':'')+'</div>'+worked(q);
}
function mockStrip(n){
 const count=Math.min(size,n);
 return '<div class="dk-mock-stats" aria-live="polite">'+[[count,tr('Questions','வினாக்கள்')],[minutes,tr('Minutes','நிமிடங்கள்')],[4*count,tr('Max marks','மொத்த மதிப்பெண்')]].map(([v,k])=>'<div><strong>'+v+'</strong><span>'+k+'</span></div>').join('')+'</div>'+
 (n<size?'<p class="dk-limit">'+(n?tr('Only '+n+' questions match. The test will use all '+n+' once. Choose All chapters for a larger set.','பொருந்தும் '+n+' வினாக்கள் மட்டும் இடம்பெறும். மேலும் வினாக்களுக்கு அனைத்து அத்தியாயங்களையும் தேர்ந்தெடுக்கவும்.'):tr('No questions match. Choose another chapter or exam.','வேறு அத்தியாயம் அல்லது தேர்வைத் தேர்ந்தெடுக்கவும்.'))+'</p>':'');
}
// Keep the full working on the current result. For very long histories the
// stable question ID resolves to the published question in the review screen.
function compactMock(r) {
 return {...r,rows:r.rows.map(({id,value,status})=>({id,value,status}))};
}
function syncMock(r){
 return typeof TextEncoder!=="undefined" && new TextEncoder().encode(JSON.stringify(r)).length>165000 ? compactMock(r):r;
}

function selectOptions(values,current){return values.map(([value,label])=>'<option value="'+E(value)+'" '+(current===value?"selected":"")+'>'+E(label)+'</option>').join("")}
function filters(){return '<div class="p3-filters"><label>'+tr("Chapter","அத்தியாயம்")+'<select id="p3-group">'+chapterOptions(group)+'</select></label><label>'+tr("Difficulty","கடின நிலை")+'<select id="p3-level">'+selectOptions([["all",tr("Any level","அனைத்து நிலைகள்")],...["Foundation","Standard","Advanced"].map(l=>[l,levelName(l)])],difficulty)+'</select></label><label>'+tr("Question type","வினா வகை")+'<select id="p3-kind">'+selectOptions([["all",tr("All types","அனைத்து வகைகள்")],["mcq",tr("Single correct","ஒரு சரியான விடை")],["numeric",tr("Numerical","எண்ணியல்")],["multi",tr("Multiple correct","பல சரியான விடைகள்")]],kind)+'</select></label><label>'+tr("Search","தேடல்")+'<input type="search" id="p3-query" value="'+E(query)+'" placeholder="'+tr("e.g. momentum","எ.கா. momentum")+'"></label></div>'}
function matching(){let list=B.filter(q=>(!onlyBook||saved.bookmarks.includes(q.id))&&chapterMatches(q,group)&&(difficulty==="all"||q.level===difficulty)&&(kind==="all"||q.type===kind)&&(!query||(q.q+" "+q.solution+" "+questionChapterName(q)+(q.pyq?" "+q.pyq.year+" "+q.pyq.topic+" "+q.pyq.session:"")).toLowerCase().includes(query.trim().toLowerCase())));if(tab!=="papers")return list;return list.filter(q=>q.pyq&&q.pyq.exam===pyqExam&&(!figuresOnly||q.pyq.diagramUrl||q.pyq.solutionDiagramUrl)&&(pyqYear==="all"||String(q.pyq.year)===pyqYear)&&chapterMatches(q,pyqTopic)&&(pyqSession==="all"||q.pyq.session===pyqSession)&&(pyqType==="all"||q.type===pyqType)&&(pyqStatus==="all"||q.id===pyqReviewId||(pyqStatus==="new"&&!saved.attempts[q.id])||(pyqStatus==="missed"&&saved.attempts[q.id]?.lastCorrect===false))).sort((a,b)=>(pyqSort==="oldest"?a.pyq.year-b.pyq.year:b.pyq.year-a.pyq.year)||String(a.pyq.session??"").localeCompare(String(b.pyq.session??""))||a.pyq.number-b.pyq.number)}
function bankView(){const found=matching();pointer=Math.max(0,Math.min(pointer,found.length-1));const q=found[pointer];return '<section class="p3-bankhead"><h2>'+tr(onlyBook?"Saved questions":"Question bank",onlyBook?"சேமித்த வினாக்கள்":"வினா வங்கி")+'</h2><p class="sub">'+tr("Filter by topic, solve at your own pace and check a worked explanation. Questions and solutions are in English.","தலைப்பைத் தேர்ந்து பயிற்சி செய்யுங்கள். வினாக்களும் விளக்கங்களும் ஆங்கிலத்தில் உள்ளன.")+'</p>'+filters()+'</section><div id="p3-bank-results">'+bankQuestion(found,q)+'</div>'}
function publicMeta(value){
 const label=String(value??"").trim();
 return !label||/^(?:(?:session|shift|paper)\s+)?(?:unspecified|unknown|not provided|not specified|n\/?a|none|[-–—]+)$/i.test(label)?"":label;
}
function examMeta(q){
 const p=q.pyq;
 if(!p)return "";
 const exam=examNames.includes(p.exam)?p.exam:"";
 const year=String(p.year??"");
 return [exam,/^(?:19|20)\d{2}$/.test(year)?year:"",p.classification==="exact"?tr("PYQ","PYQ"):tr("Adapted practice","தழுவிய பயிற்சி"),Number.isInteger(p.number)?"Q"+p.number:""].filter(Boolean).join(" · ");
}
function webSource(raw){
 try{const url=new URL(raw);return url.protocol==="https:"&&!url.username&&!url.password?url.href:""}catch{return ""}
}
function pyqDetails(q){
 const p=q.pyq;if(!p)return "";
 const label=publicMeta(p.sourceLabel);
 const publicLabel=/^supplied question bank/i.test(label)?label.replace(/^.*?printed Q\d+\.\s*/i,"").replace(/Exam attribution as printed\.?/i,"").trim():/^(?:exact question|authorized import|imported question)\b/i.test(label)?"":label;
 const source=webSource(p.sourceUrl), session=publicMeta(p.session), paper=publicMeta(p.paper);
 const cite=[publicLabel,p.attribution,session,paper]
  .map(publicMeta).filter((v,i,a)=>v&&a.indexOf(v)===i&&!/chapter numbering/i.test(v)&&v.toLowerCase()!==String(p.topic??"").trim().toLowerCase());
 if(!source&&!cite.length)return "";
 return '<details class="p3-source"><summary>'+tr("Question source","வினாவின் மூலம்")+'</summary>'+
 (cite.length?'<p>'+cite.map(E).join(" · ")+'</p>':"")+
 (source?'<a target="_blank" rel="noopener noreferrer" href="'+E(source)+'">'+tr("Open source ↗","மூலத்தைத் திற ↗")+'</a>':"")+'</details>';
}
function rememberQuestion(q){
 if(!q?.pyq||!examNames.includes(q.pyq.exam))return;
 lastQuestionId=q.id;
 if(!accountScope)write(guestResumeKey,q.id);
}
function resumeOption(){
 const latest=byId.get(lastQuestionId);
 return latest?.pyq&&examNames.includes(latest.pyq.exam)?action("resume",tr("Resume practice","பயிற்சியைத் தொடர்க"),"btn alt sm"):"";
}
 function pyqDiagram(q){return q.pyq?.diagramUrl?'<figure style="margin:12px 0"><img style="max-width:100%;max-height:400px;object-fit:contain" loading="lazy" referrerpolicy="no-referrer" src="'+E(q.pyq.diagramUrl)+'" alt="Diagram for this Physics question"><figcaption class="p3-help">'+tr("Question diagram","வினா விளக்கப்படம்")+'</figcaption></figure>':""}
 function solutionDiagram(q){return q.pyq?.solutionDiagramUrl?'<figure style="margin:12px 0"><img style="max-width:100%;max-height:400px;object-fit:contain" loading="lazy" referrerpolicy="no-referrer" src="'+E(q.pyq.solutionDiagramUrl)+'" alt="Worked solution diagram"></figure>':""}
 function bankQuestion(found,q){if(!q)return '<div class="empty">'+tr("No questions match your filters.","இந்த வடிகட்டலுக்கு வினாக்கள் இல்லை.")+'<div class="row" style="justify-content:center;margin-top:12px">'+action("reset",tr("Clear filters","வடிகட்டலை நீக்கு"))+'</div></div>';let bookmarked=saved.bookmarks.includes(q.id);return '<div class="p3-study-layout"><div class="p3-panel p3-question"><div class="p3-qtop"><div><div class="p3-kicker">'+E(questionChapterName(q))+'</div>'+(q.type==="mcq"?"":'<span class="p3-chip">'+typeName(q)+'</span>')+'</div>'+action("bookmark",bookmarked?tr("★ Saved","★ சேமித்தது"):tr("☆ Save","☆ சேமி"),"btn alt sm",'data-id="'+q.id+'" aria-pressed="'+bookmarked+'"')+'</div><div class="p3-progress"><i style="width:'+((pointer+1)/found.length*100)+'%"></i></div><div class="p3-qcount">'+(pointer+1)+' / '+found.length+(examMeta(q)?' · '+E(examMeta(q)):'')+'</div><h3 class="p3-stem" style="white-space:pre-wrap">'+notation(q.q)+'</h3>'+pyqDiagram(q)+(q.type==="multi"?'<p class="p3-help">'+tr("Choose every correct option.","சரியான அனைத்து விடைகளையும் தேர்ந்தெடு.")+'</p>':'')+options(q,chosen,checked,checked)+(checked?solution(q,chosen):'')+'<div class="p3-controls">'+action("prev",tr("← Previous","← முந்தையது"),"btn alt sm",pointer===0?"disabled":"")+(q.type!=="mcq"?action("check",checked?tr("Checked","சரிபார்க்கப்பட்டது"):tr("Submit answer","விடையைச் சரிபார்"),"btn",checked?"disabled":""):"")+(checked?action("retry",tr("Try again","மீண்டும் முயற்சி")):"")+action("next",tr("Next →","அடுத்து →"),"btn alt sm",pointer===found.length-1?"disabled":"")+'</div><p class="p3-help" id="p3-error" role="status"></p>'+pyqDetails(q)+'</div><aside class="p3-panel p3-aside"><h3>'+tr("Question navigator","வினா வழிகாட்டி")+'</h3><p class="p3-help">'+tr("Choose a question. Green = last attempt correct; amber = review.","வினாவைத் தேர்வு செய். பச்சை = சரி; மஞ்சள் = திருப்புதல்.")+'</p><div class="p3-palette">'+found.map((v,i)=>({v,i})).filter(({i})=>found.length<=80||i===0||i===found.length-1||Math.abs(i-pointer)<=18).map(({v,i})=>'<button type="button" data-p3="jump" data-value="'+i+'" class="p3-square '+(i===pointer?"current ":"")+(saved.attempts[v.id]?(saved.attempts[v.id].lastCorrect?"complete":"review"):"")+'" aria-label="'+tr("Question","வினா")+' '+(i+1)+'" '+(i===pointer?'aria-current="step"':'')+'>'+(i+1)+'</button>').join("")+'</div></aside></div>'}
function checkPYQ(q){if(checked)return;if(!attempted(q,chosen)){const el=document.getElementById("p3-error");if(el)el.textContent=tr("Select or enter an answer first.","முதலில் விடையை அளிக்கவும்.");return}checked=true;rememberQuestion(q);const ok=correct(q,chosen);pyqReviewId=q.id;log(q,ok,"pyq");save();cloudRecord("attempt",{questionId:q.id,correct:ok});refreshBankOnly()}
function focusQuestion(){
 const panel=document.querySelector?.('.p3-question');
 if(panel&&panel.getBoundingClientRect().top<65)panel.scrollIntoView({block:'start'});
}
function refreshBankOnly(){let found=matching();const count=document.getElementById("dk-found");if(count&&tab==="papers")count.textContent=found.length+" / "+B.filter(q=>q.pyq?.exam===pyqExam).length+" "+tr("PYQs","PYQ வினாக்கள்");pointer=Math.max(0,Math.min(pointer,found.length-1));const el=document.getElementById("p3-bank-results");if(el)el.innerHTML=bankQuestion(found,found[pointer])}
function mockPool(){return B.filter(q=>q.pyq?.exam===mode&&chapterMatches(q,mgroup))}
function shuffle(a){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function makeMock(){let pool=mockPool();if(!pool.length)return null;let n=Math.min(size,pool.length);const selected=shuffle(pool).slice(0,n);if(mode==="JEE Main"||mode==="JEE Advanced"){let want=mode==="JEE Main"?["numeric"]:["numeric","multi"];for(let w of want){if(n>=want.length+1&&!selected.some(q=>q.type===w)){let x=pool.find(q=>q.type===w&&!selected.includes(q));if(x){let i=selected.findIndex(q=>q.type==="mcq");if(i>=0)selected[i]=x}}}}return shuffle(selected).map(q=>q.id)}
function storeActive(){write(activeKey(),active)}
function activeQuestion(id){return active?.questions?.[id]||byId.get(id)}
function validActive(a){return a&&Array.isArray(a.ids)&&a.ids.length>0&&a.ids.every(id=>a.questions?.[id]?.pyq?.classification==="exact"||byId.get(id)?.pyq?.classification==="exact")&&Number.isFinite(a.deadline)}
function startMock(){let ids=makeMock();if(!ids)return;active={id:"mock-"+(globalThis.DKCloudCore?.uuid?.()||Date.now()),mode,ids,questions:Object.fromEntries(ids.map(id=>[id,JSON.parse(JSON.stringify(byId.get(id)))])),answers:{},review:[],index:0,started:Date.now(),deadline:Date.now()+minutes*60000,duration:minutes};storeActive();confirmSubmit=false;lastResult=null;repaint()}
function remaining(){return active?Math.max(0,Math.ceil((active.deadline-Date.now())/1000)):0}
function timerStr(){let seconds=remaining(),h=Math.floor(seconds/3600);return (h?h+":":"")+String(Math.floor((seconds%3600)/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0")}
function anyAnswer(q){return attempted(q,active?.answers[q.id])}
function mockView(){if(lastResult&&!active)return resultView(lastResult);if(active)return mockActive();let available=mockPool().length;return '<div class="p3-panel p3-setup"><h2>'+tr("Timed Physics mock test","நேரமிட்ட இயற்பியல் மாதிரி தேர்வு")+'</h2><p class="sub">'+tr("Choose an exam, chapter and time limit. All practice modes use the scoring below.","தனிப்பயன் மாதிரி தேர்வை உருவாக்குங்கள். இவை முழு அதிகாரப்பூர்வத் தேர்வுகள் அல்ல.")+'</p><div class="p3-setup-grid"><label>'+tr("Exam-style mode","தேர்வு முறை")+'<select id="p3-mode">'+selectOptions(["NEET","JEE Main","JEE Advanced"].map(x=>[x,x]),mode)+'</select></label><label>'+tr("Chapter","அத்தியாயம்")+'<select id="p3-mgroup">'+chapterOptions(mgroup)+'</select></label><label>'+tr("Questions","வினாக்கள்")+'<select id="p3-size">'+selectOptions([5,10,15,20,25,30,35,40,45,50,60,75,90].map(x=>[String(x),String(x)]),String(size))+'</select></label><label>'+tr("Minutes","நிமிடங்கள்")+'<select id="p3-minutes">'+selectOptions([5,10,15,20,30,45,60,75,90,120,150,180].map(x=>[String(x),String(x)]),String(minutes))+'</select></label></div>' + mockStrip(available) + '<div class="p3-scoring"><span><b>+4</b> '+tr("Correct","சரி")+'</span><span><b>−1</b> '+tr("Wrong","தவறு")+'</span><span><b>0</b> '+tr("Skipped","தவிர்த்தது")+'</span></div><p class="p3-help">'+tr("Multiple-answer items require the exact correct set; no partial credit. Numerical entries require the stated value (small floating-point tolerance only).","பல விடை வினாவுக்கு அனைத்து சரியான விடைகளும் வேண்டும். பகுதி மதிப்பெண் இல்லை.")+'</p><p class="p3-help">'+available+' '+tr("eligible questions. This test will use","தகுதியான வினாக்கள். இந்தத் தேர்வில்")+' '+Math.min(size,available)+'.</p>'+action("start",tr("Start timed test","தேர்வைத் தொடங்கு"),"btn",available?"":"disabled")+'</div>'}
function mockActive(){const a=active,q=activeQuestion(a.ids[a.index]),n=a.ids.filter(id=>anyAnswer(activeQuestion(id))).length;return '<div class="p3-study-layout"><div class="p3-panel p3-question"><div class="p3-qtop"><div><div class="p3-kicker">'+E(a.mode)+' · '+tr("Custom Physics mock","தனிப்பயன் மாதிரி தேர்வு")+'</div><span class="p3-chip">'+typeName(q)+'</span> <span class="p3-chip">'+E(questionChapterName(q))+'</span></div><span class="p3-timer" id="p3-timer" aria-label="'+tr("Time remaining","மீதமுள்ள நேரம்")+'">'+timerStr()+'</span></div><div class="p3-progress"><i style="width:'+((a.index+1)/a.ids.length*100)+'%"></i></div><div class="p3-qcount">'+(a.index+1)+' / '+a.ids.length+' · '+tr("Answered","விடையளித்தது")+' '+n+'</div><h3 class="p3-stem">'+notation(q.q)+'</h3>'+pyqDiagram(q)+(q.type==="multi"?'<p class="p3-help">'+tr("Select all correct options.","சரியான அனைத்து விடைகளையும் தேர்ந்தெடு.")+'</p>':'')+options(q,a.answers[q.id])+'<div class="p3-controls">'+action("mprev",tr("← Previous","← முந்தையது"),"btn alt sm",a.index===0?"disabled":"")+action("clear",tr("Clear answer","விடையை நீக்கு"))+action("flag",a.review.includes(q.id)?tr("★ Marked","★ குறித்தது"):tr("☆ Review","☆ மறுபார்வை"),"btn alt sm") +action("mnext",tr("Next →","அடுத்து →"),"btn",a.index===a.ids.length-1?"disabled":"")+'</div></div><aside class="p3-panel p3-aside"><h3>'+tr("Test navigator","தேர்வு வழிகாட்டி")+'</h3><p class="p3-help">'+tr("Green = answered. Amber outline = marked for review.","பச்சை = விடையளித்தது. மஞ்சள் = மறுபார்வை.")+'</p><div class="p3-palette">'+a.ids.map((id,i)=>'<button type="button" data-p3="mjump" data-value="'+i+'" class="p3-square '+(i===a.index?"current ":"")+(anyAnswer(activeQuestion(id))?"complete ":"")+(a.review.includes(id)?"flagged":"")+'" aria-label="'+tr("Question","வினா")+' '+(i+1)+'">'+(i+1)+'</button>').join("")+'</div><div class="p3-submit">'+(confirmSubmit?'<p>'+tr("Submit now? All answers will be locked.","இப்போது சமர்ப்பிக்கவா? விடைகள் பூட்டப்படும்.")+'</p><div class="row">'+action("submit",tr("Confirm submit","சமர்ப்பி"),"btn")+action("cancelSubmit",tr("Continue","தொடர்க"))+'</div>':action("askSubmit",tr("Submit test","தேர்வைச் சமர்ப்பி"),"btn"))+'</div><p class="p3-help">'+tr("Your timer continues if you leave this page. The test is saved on this device.","இந்தப் பக்கத்திலிருந்து சென்றாலும் நேரம் தொடரும். இந்தச் சாதனத்தில் தேர்வு சேமிக்கப்படும்.")+'</p></aside></div>'}
function finishMock(reason){if(!active)return;let a=active;let rows=a.ids.map(id=>{let q=activeQuestion(id),v=a.answers[id]??null,has=attempted(q,v),ok=correct(q,v);if(has)log(q,ok,"mock");return {id,question:q,value:v,status:!has?"skipped":ok?"correct":"wrong"}});let c=rows.filter(x=>x.status==="correct").length,w=rows.filter(x=>x.status==="wrong").length;let r={id:a.id,mode:a.mode,date:Date.now(),count:rows.length,correct:c,wrong:w,skipped:rows.length-c-w,score:4*c-w,max:4*rows.length,rows,reason,elapsed:Math.min(a.duration*60,Math.max(0,Math.round((Date.now()-a.started)/1000)))};saved.history.unshift(r);saved.history=saved.history.slice(0,100);save();cloudRecord("mock",syncMock(r));active=null;storeActive();lastResult=r;confirmSubmit=false;if(routeName()==="tests"&&tab==="mock")repaint()}
function resultView(r){return '<div class="p3-panel"><div class="p3-qtop"><div><h2>'+tr("Mock test results","மாதிரி தேர்வு முடிவுகள்")+'</h2><p class="sub">'+E(r.mode)+' · '+new Date(r.date).toLocaleDateString(lang==="ta"?"ta-IN":"en-IN")+' · '+(r.reason==="time"?tr("Time expired","நேரம் முடிந்தது"):tr("Submitted","சமர்ப்பிக்கப்பட்டது"))+'</p></div>'+action("newMock",tr("New test","புதிய தேர்வு"),"btn")+'</div><div class="p3-metrics"><div><span>'+tr("Score","மதிப்பெண்")+'</span><strong>'+r.score+' / '+r.max+'</strong></div><div><span>'+tr("Correct","சரி")+'</span><strong>'+r.correct+'</strong></div><div><span>'+tr("Wrong","தவறு")+'</span><strong>'+r.wrong+'</strong></div><div><span>'+tr("Skipped","தவிர்த்தது")+'</span><strong>'+r.skipped+'</strong></div></div><h3>'+tr("Answer review","விடை மறுபார்வை")+'</h3><div class="p3-review-list">'+r.rows.map((row,i)=>{let q=row.question||byId.get(row.id);if(!q||q.pyq?.classification!=="exact")return "";return '<details class="p3-review"><summary><span class="p3-status '+row.status+'">'+tr(row.status,{"correct":"சரி","wrong":"தவறு","skipped":"தவிர்த்தது"}[row.status])+'</span> '+(i+1)+'. '+notation(q.q)+'</summary>'+pyqDiagram(q)+'<p>'+tr("Your answer","உங்கள் விடை")+': '+displayAnswer(q,row.value)+'</p><p><strong>'+tr("Correct answer","சரியான விடை")+': '+displayCorrect(q)+'</strong></p>'+worked(q)+action("bookmark",saved.bookmarks.includes(q.id)?tr("★ Saved","★ சேமித்தது"):tr("☆ Save","☆ சேமி"),"btn alt sm",'data-id="'+q.id+'"')+'</details>'}).join("")+'</div></div>'}
function progressView(){let s=stats();const gdata=displayChapters().map(g=>{let questions=B.filter(q=>ncertId(q)===g.id),records=questions.map(q=>saved.attempts[q.id]).filter(Boolean);let a=records.reduce((v,x)=>v+x.total,0),c=records.reduce((v,x)=>v+x.correct,0);return {g,n:questions.length,done:records.length,a,c,acc:a?Math.round(c/a*100):0}});return '<div class="p3-panel"><div class="p3-qtop"><div><h2>'+tr("Your learning progress","உங்கள் கற்றல் முன்னேற்றம்")+'</h2><p class="sub">'+(accountScope?tr("Account progress syncs when connected. Active test resumes on this device.","கணக்கு முன்னேற்றம் இணைப்பில் ஒத்திசையும். நடப்பு தேர்வு இந்தச் சாதனத்தில் தொடரும்."):tr("Guest progress is saved on this device. Sign in to enable cloud sync.","விருந்தினர் முன்னேற்றம் இந்தச் சாதனத்தில் சேமிக்கப்படும். ஒத்திசைவுக்கு உள்நுழையுங்கள்."))+'</p></div>'+action("export",tr("Download progress","முன்னேற்றம் பதிவிறக்கு"))+'</div><div class="p3-metrics"><div><span>'+tr("Questions attempted","முயன்ற வினாக்கள்")+'</span><strong>'+s.unique+'/'+B.length+'</strong></div><div><span>'+tr("Accuracy","துல்லியம்")+'</span><strong>'+(s.attempts?s.accuracy+"%":"—")+'</strong></div><div><span>'+tr("Mock tests","மாதிரி தேர்வுகள்")+'</span><strong>'+saved.history.length+'</strong></div><div><span>'+tr("Saved questions","சேமித்த வினாக்கள்")+'</span><strong>'+saved.bookmarks.filter(id=>byId.has(id)).length+'</strong></div></div><h3>'+tr("Performance by topic","தலைப்புவாரி செயல்திறன்")+'</h3><div class="p3-topics">'+gdata.map(x=>'<div class="p3-topic"><div class="p3-topic-head"><strong>'+E(x.g.name)+'</strong><span>'+x.done+'/'+x.n+' '+tr("attempted","முயன்றது")+' · '+(x.a?x.acc+"% "+tr("accuracy","துல்லியம்"):tr("No attempts","முயற்சி இல்லை"))+'</span></div><div class="p3-progress"><i style="width:'+(x.n?x.done/x.n*100:0)+'%"></i></div>'+action("topic",tr("Practise","பயிற்சி"),"btn alt sm",'data-id="'+x.g.id+'"')+'</div>').join("")+'</div><h3 style="margin-top:28px">'+tr("Mock test history","மாதிரி தேர்வு வரலாறு")+'</h3>'+(saved.history.length?'<div class="p3-history">'+saved.history.map(r=>'<div class="item"><div><strong>'+E(r.mode)+' · '+r.score+'/'+r.max+'</strong><br><small>'+new Date(r.date).toLocaleString(lang==="ta"?"ta-IN":"en-IN")+' · '+r.correct+'/'+r.count+' '+tr("correct","சரி")+'</small></div>'+action("history",active?tr("Resume active test","நடப்பு தேர்வைத் தொடர்க"):tr("Review","மறுபார்வை"),"btn alt sm",'data-id="'+E(r.id)+'"')+'</div>').join("")+'</div>':'<p class="p3-help">'+tr("Finish your first mock test to see results here.","முதல் மாதிரி தேர்வை முடித்த பின் முடிவுகள் இங்கே தெரியும்.")+'</p>')+'</div>'}

function paperResources(){return '<details class="p3-panel"><summary><strong>'+tr("Official question papers and answer keys","அதிகாரப்பூர்வ வினாத்தாள்கள் மற்றும் விடைகள்")+'</strong></summary><div class="p3-papers" style="margin-top:12px">'+DK_PRACTICE.papers.map(p=>'<article class="p3-paper"><span class="p3-chip">'+E(p.exam)+'</span><h3>'+E(p.title)+'</h3><p class="p3-help">'+E(p.detail)+'</p><a class="btn sm" href="'+E(p.url)+'" target="_blank" rel="noopener">'+tr("Open official resource ↗","அதிகாரப்பூர்வ வளம் ↗")+'</a></article>').join("")+'</div></details>'}
function resetPyq(){figuresOnly=false;pyqYear=pyqTopic=pyqSession=pyqType="all";pyqSort="newest";pyqStatus="all";pyqReviewId=null}
function paperView(){
 const all=B.filter(q=>q.pyq?.exam===pyqExam),found=matching();pointer=Math.max(0,Math.min(pointer,found.length-1));
 const unique=field=>[...new Set(all.map(q=>q.pyq[field]).filter(publicMeta))].sort((a,b)=>typeof a==="number"?b-a:String(a).localeCompare(String(b)));
 const choose=(id,label,values,current)=>'<label>'+E(label)+'<select id="'+id+'">'+selectOptions([["all",tr("All","அனைத்தும்")],...values.map(v=>[String(v),String(v)])],current)+'</select></label>';
 const courses=examNames.map(ex=>'<button type="button" data-p3="exam" data-value="'+E(ex)+'" aria-pressed="'+(ex===pyqExam)+'" class="p3-tab '+(ex===pyqExam?"selected":"")+'">'+E(ex)+' <span class="p3-chip">'+B.filter(q=>q.pyq?.exam===ex).length+'</span></button>').join("");
 return '<section class="p3-bankhead"><h2>'+tr("Previous year questions","முந்தைய ஆண்டு வினாக்கள்")+'</h2><div class="p3-tabs" aria-label="Exam">'+courses+'</div><div class="p3-filters">'+choose("p3-pyq-year",tr("Exam year","தேர்வு ஆண்டு"),unique("year"),pyqYear)+('<label>'+tr("Chapter","அத்தியாயம்")+'<select id="p3-pyq-topic">'+chapterOptions(pyqTopic)+'</select></label>')+choose("p3-pyq-session",tr("Session / shift","தேர்வு அமர்வு"),unique("session"),pyqSession)+'<label>'+tr("Question type","வினா வகை")+'<select id="p3-pyq-type">'+selectOptions([["all",tr("All types","அனைத்து வினாக்கள்")],["mcq",tr("Single correct","ஒரு சரியான விடை")],["multi",tr("Multiple correct","பல சரியான விடைகள்")],["numeric",tr("Numerical","எண்ணியல்")]],pyqType)+'</select></label><label>'+tr("Sort","வரிசை")+'<select id="p3-pyq-sort">'+selectOptions([["newest",tr("Newest first","புதியவை முதலில்")],["oldest",tr("Oldest first","பழையவை முதலில்")]],pyqSort)+'</select></label><label>'+tr("Search","தேடல்")+'<input id="p3-query" type="search" value="'+E(query)+'" placeholder="e.g. momentum"></label></div><div class="row p3-review-tools"><label>'+tr("Practice status","பயிற்சி நிலை")+' <select id="p3-pyq-status">'+selectOptions([["all",tr("All questions","அனைத்து வினாக்கள்")],["new",tr("Not attempted","முயற்சிக்காதவை")],["missed",tr("Missed questions","தவறிய வினாக்கள்")]],pyqStatus)+'</select></label>'+'<label class="dk-figure-filter"><input type="checkbox" id="dk-figures" '+(figuresOnly?"checked":"")+'>'+tr("With diagrams","படங்களுடன்")+'</label>'+resumeOption()+'<span id="dk-found" class="p3-chip">'+found.length+' / '+all.length+' '+tr("PYQs","PYQ வினாக்கள்")+'</span></div></section><div id="p3-bank-results">'+(all.length?bankQuestion(found,found[pointer]):'<div class="p3-panel"><h3>'+E(pyqExam)+' · '+tr("Question archive awaiting papers","வினாத்தாள்கள் சேர்க்கப்பட வேண்டும்")+'</h3><p class="sub">'+tr("No authentic questions have been published for this exam yet. Your teacher will add previous-year papers and verified worked solutions. Official archives are available below.","இந்தத் தேர்விற்கான வினாக்கள் இன்னும் வெளியிடப்படவில்லை.")+'</p></div>')+'</div>'+paperResources()
}
 function render(){let s=stats();return '<div class="p3-shell"><div class="p3-hero"><div><span class="p3-kicker">'+tr("DK LECTURES · PHYSICS","DK LECTURES · இயற்பியல்")+'</span><h1>'+tr("Practice centre","பயிற்சி மையம்")+'</h1><p>'+tr("Practise with diagrams and step-by-step solutions, or build a timed test with up to 90 questions.","படங்கள், படிப்படியான தீர்வுகளுடன் பயிற்சி செய்யுங்கள். 90 வினாக்கள் வரை மாதிரித் தேர்வு எழுதலாம்.")+'</p></div><div class="p3-hero-stat"><strong>'+B.length+'</strong><span>'+tr("Questions with solutions","தீர்வுகளுடன் வினாக்கள்")+'</span></div></div><div class="p3-tabs" aria-label="'+tr("Study sections","பயிற்சி பிரிவுகள்")+'">'+navBtn("papers",tr("PYQ resources","PYQ வளங்கள்"))+navBtn("mock",tr("Mock tests","மாதிரி தேர்வுகள்"))+navBtn("saved",tr("Saved","சேமிப்பு"))+navBtn("progress",tr("Progress","முன்னேற்றம்"))+'</div><div class="p4-study-status" id="p4-study-status">'+(accountScope?tr("Signed in · cloud progress enabled","உள்நுழைந்தது · கிளவுட் முன்னேற்றம்"):tr("Guest learning · progress stays on this device","விருந்தினர் கற்றல் · முன்னேற்றம் இந்தச் சாதனத்தில்"))+' · <a href="#account">'+tr("Account","கணக்கு")+'</a></div>'+(!storageOK?'<p class="p3-feedback bad">'+tr("Browser storage is unavailable. Progress may not survive a reload.","உலாவி சேமிப்பு இல்லை. முன்னேற்றம் சேமிக்கப்படாமல் போகலாம்.")+'</p>':'')+(tab==="mock"?mockView():tab==="progress"?progressView():tab==="papers"?paperView():bankView())+'</div>'}
views.tests=render;
globalThis.DKPracticeBridge={
  setAccount(id,state){
    if(id===accountScope){if(id&&state)this.applyState(state);return}
    accountScope=id||null;lastQuestionId=id?null:read(guestResumeKey,null);
    saved=id?(state||{attempts:{},bookmarks:[],history:[]}):(read(key,null)||{attempts:{},bookmarks:[],history:[]});
    saved.attempts=saved.attempts||{};saved.bookmarks=saved.bookmarks||[];saved.history=saved.history||[];
    active=read(activeKey(),null);if(!validActive(active))active=null;
    lastResult=null;confirmSubmit=false;tab=active?"mock":"papers";onlyBook=false;group=difficulty=kind="all";query="";resetQuestion();repaint();
  },
  applyState(state){
    if(!accountScope||!state)return;saved=state;
    if(routeName()==="tests"&&(tab==="progress"||tab==="saved"))repaint();
  },
  guestState(){return read(key,null)||{attempts:{},bookmarks:[],history:[]}},
  setQuestions(rows){
    const shownBefore=routeName()==="tests"&&!active?matching()[pointer]?.id:null;
    const cloud=rows.filter(x=>x.kind==="question"&&x.published&&x.payload?.pyq?.classification==="exact").map(x=>({id:"cloud-"+x.id,...x.payload,pyq:{...x.payload.pyq,exam:x.payload.pyq.exam||"NEET"}}));
    B.splice(0,B.length,...baseBank,...cloud);
    byId.clear();for(const q of B)byId.set(q.id,q);
    if(routeName()==="tests"&&!active){
      pyqReviewId=null;
      const found=matching(), at=found.findIndex(q=>q.id===shownBefore);
      if(at>=0)pointer=at;else resetQuestion();
      repaint();
    }
  },
  currentAccount(){return accountScope}
};
// Old controls are retained in Phase 2 code for compatibility; Phase 3 uses its own data-p3 controls.
app.addEventListener("click",e=>{
 const b=e.target.closest("[data-p3]");if(!b||routeName()!=="tests")return;
 const a=b.dataset.p3,v=b.dataset.value,id=b.dataset.id;
 if(active&&remaining()<=0){finishMock("time");if(a!=="tab")return}
 if(a==="exam"&&examNames.includes(v)){pyqExam=v;group=difficulty=kind="all";query="";resetPyq();resetQuestion();repaint();return}
 if(a==="tab"){tab=v==="bank"?"papers":v;onlyBook=tab==="saved";if(tab==="bank"||tab==="saved"||tab==="papers"){group=difficulty=kind="all";query="";resetPyq();resetQuestion()}confirmSubmit=false;repaint();return}
 if(a==="bookmark"){toggleBookmark(id);if(tab==="saved"&&!saved.bookmarks.includes(id)){resetQuestion()}if(tab==="mock"&&lastResult){b.textContent=saved.bookmarks.includes(id)?tr("★ Saved","★ சேமித்தது"):tr("☆ Save","☆ சேமி");return}repaint();return}
 if(a==="reset"){group=difficulty=kind="all";query="";resetPyq();resetQuestion();repaint();return}
 if(a==="topic"){tab="papers";onlyBook=false;resetPyq();group="all";pyqTopic=id;difficulty=kind="all";query="";resetQuestion();repaint();return}
 if(a==="resume"){
  const latest=byId.get(lastQuestionId);
  if(!latest?.pyq||!examNames.includes(latest.pyq.exam))return;
  tab="papers";onlyBook=false;pyqExam=latest.pyq.exam;group=difficulty=kind="all";query="";resetPyq();resetQuestion();
  pointer=Math.max(0,matching().findIndex(q=>q.id===latest.id));repaint();return;
 }
 if(a==="start"){startMock();return}
 if(a==="newMock"){lastResult=null;repaint();return}
 if(a==="history"){if(active){tab="mock";repaint();return}lastResult=saved.history.find(r=>r.id===id)||null;tab="mock";repaint();return}
 if(a==="export"){const blob=new Blob([JSON.stringify({version:1,exportedAt:new Date().toISOString(),...saved},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="DK-Lectures-Progress.json";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return}
 if(tab==="mock"&&active){
  let q=activeQuestion(active.ids[active.index]);
  if(a==="option"){let k=Number(v),current=active.answers[q.id];if(q.type==="multi"){let arr=Array.isArray(current)?[...current]:[];let i=arr.indexOf(k);if(i===-1)arr.push(k);else arr.splice(i,1);active.answers[q.id]=arr}else active.answers[q.id]=k;storeActive();repaint();return}
  if(a==="clear")delete active.answers[q.id];
  if(a==="flag"){let i=active.review.indexOf(q.id);if(i===-1)active.review.push(q.id);else active.review.splice(i,1)}
  if(a==="mprev")active.index=Math.max(0,active.index-1);
  if(a==="mnext")active.index=Math.min(active.ids.length-1,active.index+1);
  if(a==="mjump")active.index=Math.max(0,Math.min(active.ids.length-1,Number(v)));
  if(a==="askSubmit")confirmSubmit=true;
  if(a==="cancelSubmit")confirmSubmit=false;
  if(a==="submit"){finishMock("submitted");return}
  storeActive();repaint();if(["mnext","mprev","mjump"].includes(a))focusQuestion();return
 }
 if(tab!=="bank"&&tab!=="saved"&&tab!=="papers")return;
 let found=matching(),q=found[pointer];if(!q)return;
 if(a==="option"&&!checked){let k=Number(v);if(!Number.isInteger(k)||k<0||k>=q.options.length)return;if(q.type==="multi"){let arr=Array.isArray(chosen)?[...chosen]:[];let i=arr.indexOf(k);if(i===-1)arr.push(k);else arr.splice(i,1);chosen=arr;refreshBankOnly()}else{chosen=k;checkPYQ(q)}return}
 if(a==="check"&&!checked){checkPYQ(q);return}
 if(a==="retry"){chosen=null;checked=false;refreshBankOnly();focusQuestion();return}
 if(a==="prev"||a==="next"||a==="jump"){const target=found[a==="jump"?Number(v):pointer+(a==="next"?1:-1)];pyqReviewId=null;const next=matching();pointer=target?Math.max(0,next.findIndex(x=>x.id===target.id)):Math.min(pointer,next.length-1);chosen=null;checked=false;if(target)rememberQuestion(target);refreshBankOnly();focusQuestion()}
});
app.addEventListener("change",e=>{if(routeName()!=="tests")return;let id=e.target.id,val=e.target.value;switch(id){case"p3-pyq-year":pyqYear=val;break;case"p3-pyq-topic":pyqTopic=val;group="all";break;case"p3-pyq-session":pyqSession=val;break;case"p3-pyq-type":pyqType=val;break;case"p3-pyq-sort":pyqSort=val;break;case"dk-figures":figuresOnly=e.target.checked;break;case"p3-pyq-status":pyqStatus=["new","missed"].includes(val)?val:"all";break;case"p3-group":group=val;break;case"p3-level":difficulty=val;break;case"p3-kind":kind=val;break;case"p3-mode":mode=val;break;case"p3-mgroup":mgroup=val;break;case"p3-size":size=Number(val);if(!manualTime)minutes=({5:10,10:15,15:20,20:30,25:30,30:45,35:45,40:60,45:60,50:75,60:90,75:90,90:120})[size]||60;break;case"p3-minutes":manualTime=true;minutes=Number(val);break;default:return}resetQuestion();repaint()});
app.addEventListener("input",e=>{if(routeName()!=="tests")return;let id=e.target.id,v=e.target.value;if(id==="p3-query"){query=v;resetQuestion();refreshBankOnly()}else if(id==="p3-number"){if(tab==="mock"&&active){if(remaining()<=0){finishMock("time");return}let q=activeQuestion(active.ids[active.index]);active.answers[q.id]=v;storeActive()}else if(!checked)chosen=v}});
function updateClock(){if(!active)return;if(remaining()<=0){finishMock("time");return}let el=document.getElementById("p3-timer");if(el){el.textContent=timerStr();el.classList.toggle("urgent",remaining()<60)}}
setInterval(updateClock,500);
if(active&&remaining()<=0)finishMock("time");
if(routeName()==="tests")repaint();
// Test-only harness can access pure operations when a flag is supplied before loading the script.
if(globalThis.DK_TEST_MODE)globalThis.DK_PHASE3_TEST={B,G,NC,ncertId,chapterMatches,correct,attempted,displayAnswer,makeMock,get saved(){return saved},get active(){return active},setMockConfig(m,g,n,d){mode=m;mgroup=g;size=n;minutes=d},startMock,finishMock,log,toggleBookmark,stats,render,updateClock,setAnswer(id,v){active.answers[id]=v;storeActive()}};
})();
