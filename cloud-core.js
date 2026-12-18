/* DK Lectures Phase 4 shared validation and deterministic study-event aggregation. */
(function(root){
"use strict";
const groups=new Set(["c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","c10"]);
const exams=new Set(["NEET, JEE","NEET","JEE","JEE Main","JEE Advanced"]);
const levels=new Set(["Foundation","Standard","Advanced"]);
const kinds=new Set(["lecture","note","question","live"]);
const uid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const qid=/^[a-z0-9_-]{1,100}$/i;
const clean=(v,max=500)=>typeof v==="string"?v.trim().replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g,"").slice(0,max):"";
function https(v){try{const u=new URL(String(v));return u.protocol==="https:"&&!u.username&&!u.password?u.href:null}catch{return null}}
function youtube(v){try{const u=new URL(String(v));if(u.protocol!=="https:"||u.username||u.password)return null;const host=u.hostname.toLowerCase();if(!["youtube.com","www.youtube.com","m.youtube.com","youtu.be"].includes(host))return null;const playlist=u.searchParams.get("list");if(playlist&&/^[A-Za-z0-9_-]{10,100}$/.test(playlist))return {playlist};let id=host==="youtu.be"?u.pathname.split("/")[1]:u.searchParams.get("v")||(/^\/(?:shorts|live|embed)\//.test(u.pathname)?u.pathname.split("/")[2]:"");if(/^[A-Za-z0-9_-]{11}$/.test(id||""))return {id};return null}catch{return null}}

// PYQ metadata preserves provenance; exact imports require an owner rights declaration.
function pyqMeta(p){
 if(!p||typeof p!=="object")return null;
 const exam=p.exam===undefined?"NEET":p.exam,year=Number(p.year),number=Number(p.number),session=clean(p.session,80),paper=clean(p.paper,60),topic=clean(p.topic,100),sourceLabel=clean(p.sourceLabel,180),classification=p.classification,sourceUrl=p.sourceUrl?https(p.sourceUrl):"",diagramUrl=p.diagramUrl?https(p.diagramUrl):"",solutionDiagramUrl=p.solutionDiagramUrl?https(p.solutionDiagramUrl):"";
 if(!["NEET","JEE Main","JEE Advanced"].includes(exam)||!Number.isInteger(year)||year<1978||year>2100||!Number.isInteger(number)||number<1||number>300||!session||!paper||!topic||!sourceLabel||(sourceUrl===null||diagramUrl===null||solutionDiagramUrl===null||[sourceUrl,diagramUrl,solutionDiagramUrl].some(v=>typeof v==="string"&&v.length>2000))||!["exact","adapted"].includes(classification)||classification==="exact"&&p.authorized!==true)return null;
 return {exam,year,number,session,paper,topic,sourceLabel,sourceUrl,diagramUrl,solutionDiagramUrl,classification,authorized:classification==="exact"};
}
function pyqKey(p){return [...(p.exam&&p.exam!=="NEET"?[p.exam]:[]),p.year,p.session,p.paper,p.number,p.classification].map(x=>String(x).trim().toLowerCase()).join("|")}
function pyqTextKey(p){return [p.pyq?.exam||"NEET",p.pyq?.year,p.pyq?.session,p.q,...(p.options||[]).slice().sort()].map(x=>String(x??"").toLowerCase().replace(/\s+/g," ").trim()).join("|")}
const oldPyqColumns=["year","session","paper","question_number","chapter","topic","question","option_a","option_b","option_c","option_d","answer","solution","source_type","source_label","source_url","diagram_url"];
const pyqColumns=["exam","answer_type",...oldPyqColumns,"solution_diagram_url"];
function parsePyqCSV(text,authorized=false){
 if(typeof text!=="string"||text.length>2000000)throw Error("Choose a CSV under 2 MB.");
 text=text.replace(/^\uFEFF/,"");let records=[],row=[],value="",quoted=false,closed=false;
 const endField=()=>{row.push(value);value="";closed=false},endRow=()=>{endField();if(row.some(v=>v.trim()))records.push(row);row=[]};
 for(let i=0;i<text.length;i++){let c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){value+='"';i++}else{quoted=false;closed=true}}else value+=c;continue}
  if(c===","){endField();continue}if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;endRow();continue}
  if(closed){if(c===" "||c==="\t")continue;throw Error("Invalid characters after a quoted CSV field.")}
  if(c==='"'){if(value.trim())throw Error("Invalid quote in CSV field.");value="";quoted=true}else value+=c;
 }
 if(quoted)throw Error("An opening quotation mark is missing its closing quote.");if(value||row.length||closed)endRow();
 if(!records.length)throw Error("The CSV is empty.");const header=records.shift().map(x=>x.trim().toLowerCase());
 const legacy=header.length===oldPyqColumns.length&&oldPyqColumns.every(x=>header.includes(x));if(new Set(header).size!==header.length||(!legacy&&(header.length!==pyqColumns.length||pyqColumns.some(x=>!header.includes(x)))))throw Error("Use the supplied 20-column DK Lectures CSV template.");
 if(!records.length||records.length>500)throw Error("Import 1–500 questions per file.");
 let rows=[],seen=new Set(),texts=new Set(),errors=[];
 for(let i=0;i<records.length;i++){
 const cols=records[i];if(cols.length!==header.length){errors.push("Row "+(i+2)+": wrong number of columns.");continue}
 const r=Object.fromEntries(header.map((h,j)=>[h,cols[j].trim()])),type=legacy?"mcq":r.answer_type.toLowerCase(),exam=legacy?"NEET":r.exam;
 let answer=null,answerRange=null;const av=r.answer.toUpperCase();
 if(type==="mcq")answer=/^[ABCD]$/.test(av)?"ABCD".indexOf(av):-1;
 else if(type==="multi"&&/^[ABCD](?:\s*,\s*[ABCD]){1,3}$/.test(av))answer=av.split(",").map(x=>"ABCD".indexOf(x.trim()));
 else if(type==="numeric"){const ranges=av.split("..");if(ranges.length===2&&ranges.every(x=>x.trim()!==""&&Number.isFinite(Number(x)))){answerRange=ranges.map(Number);answer=answerRange[0]}else if(av&&Number.isFinite(Number(av)))answer=Number(av)}

 if(r.question.length>2000||r.solution.length>4000||[r.option_a,r.option_b,r.option_c,r.option_d].some(v=>v.length>500)){errors.push("Row "+(i+2)+": question, option or solution is too long.");continue}
 const p=validateContent("question",{chapter:r.chapter,type,q:r.question,solution:r.solution,level:"Standard",options:[r.option_a,r.option_b,r.option_c,r.option_d],answer,...(answerRange?{answerRange}:{}),pyq:{exam,year:r.year,session:r.session,paper:r.paper,number:r.question_number,topic:r.topic,classification:r.source_type.toLowerCase(),sourceLabel:r.source_label,sourceUrl:r.source_url,diagramUrl:r.diagram_url,solutionDiagramUrl:r.solution_diagram_url,authorized}});
 if(!p||p.pyq.classification!=="exact"){errors.push("Row "+(i+2)+": check exact source, exam, chapter, permission, answer type, answer and solution.");continue}
 const key=pyqKey(p.pyq),tk=pyqTextKey(p);if(seen.has(key)||texts.has(tk)){errors.push("Row "+(i+2)+": duplicate question in file.");continue}seen.add(key);texts.add(tk);rows.push(p)
 }
 if(errors.length)throw Error(errors.slice(0,10).join("\n")+(errors.length>10?"\n… "+(errors.length-10)+" further errors.":""));
 return rows;
}
async function pyqId(p){const data=new TextEncoder().encode("dk-pyq:"+pyqKey(p.pyq));const bytes=new Uint8Array(await root.crypto.subtle.digest("SHA-256",data)).slice(0,16);bytes[6]=(bytes[6]&15)|80;bytes[8]=(bytes[8]&63)|128;let s=[...bytes].map(b=>b.toString(16).padStart(2,"0")).join("");return s.slice(0,8)+"-"+s.slice(8,12)+"-"+s.slice(12,16)+"-"+s.slice(16,20)+"-"+s.slice(20)}

function validateContent(kind,p){
 if(!kinds.has(kind)||!p||typeof p!=="object")return null;
 if(kind==="question"){
  const chapter=clean(p.chapter,10),type=p.type,q=clean(p.q,2000),solution=clean(p.solution,4000),level=p.level;
  if(!groups.has(chapter)||!q||!solution||!levels.has(level)||!["mcq","multi","numeric"].includes(type))return null;
  const base={chapter,type,q,solution,level,origin:"DK cloud practice"};
  if(p.pyq!==undefined){const meta=pyqMeta(p.pyq);if(!meta||meta.exam==="NEET"&&type!=="mcq"||meta.exam==="JEE Main"&&type==="multi")return null;base.pyq=meta;base.origin=meta.exam+" "+meta.year+(meta.classification==="exact"?" · PYQ":" · adapted practice")}
  if(type==="numeric"){if(p.answer===""||p.answer===null||p.answer===undefined||!Number.isFinite(Number(p.answer)))return null;if(p.answerRange!==undefined){let a=p.answerRange;if(!Array.isArray(a)||a.length!==2||a.some(x=>typeof x!=="number"||!Number.isFinite(x))||a[0]>a[1])return null;return {...base,answer:a[0],answerRange:a}}return {...base,answer:Number(p.answer)}}
  let options=Array.isArray(p.options)?p.options.map(v=>clean(v,500)):[];if(options.length!==4||options.some(x=>!x))return null;
  if(type==="mcq"){if(!Number.isInteger(p.answer)||p.answer<0||p.answer>3)return null;return {...base,options,answer:p.answer}}
  if(!Array.isArray(p.answer))return null;
  const answer=[...new Set(p.answer)].sort((a,b)=>a-b);
  if(answer.length<2||answer.length>4||answer.some(x=>!Number.isInteger(x)||x<0||x>3))return null;
  return {...base,options,answer};
 }
 const title=clean(p.title,180),ta=clean(p.ta,180);
 if(!title)return null;
 if(kind==="live"){const url=https(p.url);let start=new Date(p.start);if(!url||!Number.isFinite(start.getTime()))return null;return {title,start:start.toISOString(),url}}
 const exam=p.exam,grade=Number(p.grade),subject=clean(p.subject,40);
 if(!exams.has(exam)||![0,11,12].includes(grade)||!["Physics","Mathematics","Chemistry","Biology"].includes(subject))return null;
 if(kind==="note"){let url=https(p.url);if(!url)return null;const chapter=clean(p.chapter,10);return {title,ta,exam,grade,subject,url,storagePath:clean(p.storagePath,180),...(/^n(?:11|12)-(?:0[1-9]|1[0-4])$/.test(chapter)&&grade===Number(chapter.slice(1,3))&&subject==="Physics"?{chapter}:{})}}
 const topic=clean(p.topic,100),count=Number(p.count);
 let media=p.playlist&&/^[A-Za-z0-9_-]{10,100}$/.test(p.playlist)?{playlist:p.playlist}:p.id&&/^[A-Za-z0-9_-]{11}$/.test(p.id)?{id:p.id}:null;
 if(!media||!topic||!Number.isInteger(count)||count<1||count>1000)return null;
 return {title,ta,exam,grade,subject,topic,count,...media,...(media.id?{thumb:"https://i.ytimg.com/vi/"+media.id+"/hqdefault.jpg"}:{})};
}
function normalizeRows(rows){return (Array.isArray(rows)?rows:[]).filter(r=>r&&uid.test(r.id)&&kinds.has(r.kind)).map(r=>{let p=validateContent(r.kind,r.payload);return p?{id:r.id,kind:r.kind,payload:p,published:!!r.published,updated_at:typeof r.updated_at==="string"?r.updated_at:""}:null}).filter(Boolean)}
function blank(){return {attempts:Object.create(null),bookmarks:[],history:[]}}
function validCount(v){return Number.isInteger(v)&&v>=0&&v<=1000000}
function normSnapshot(q,id){if(!q||!qid.test(id))return null;let v=validateContent("question",q);return v?{id,...v,origin:clean(q.origin,100)||v.origin}:null}
function normMock(r){
 if(!r||typeof r.id!=="string"||!/^mock-[a-zA-Z0-9_-]{1,90}$/.test(r.id)||!Array.isArray(r.rows)||r.rows.length<1||r.rows.length>30)return null;
 const rows=r.rows.map(x=>{if(!x||!qid.test(x.id||"")||!["correct","wrong","skipped"].includes(x.status))return null;let v=x.value??null;if(typeof v==="string")v=v.slice(0,100);else if(Array.isArray(v))v=v.filter(x=>Number.isInteger(x)&&x>=0&&x<4).slice(0,4);else if(typeof v!=="number")v=null;let question=normSnapshot(x.question,x.id);return {id:x.id,value:v,status:x.status,...(question?{question}:{})}}).filter(Boolean);
 if(!rows.length)return null;
 const correct=rows.filter(x=>x.status==="correct").length,wrong=rows.filter(x=>x.status==="wrong").length;
 return {id:r.id,mode:["NEET","JEE Main","JEE Advanced"].includes(r.mode)?r.mode:"NEET",date:Number.isFinite(Number(r.date))?Number(r.date):0,count:rows.length,correct,wrong,skipped:rows.length-correct-wrong,score:4*correct-wrong,max:4*rows.length,rows,reason:r.reason==="time"?"time":"submitted",elapsed:validCount(r.elapsed)?r.elapsed:0}
}
function saneEvent(e){return e&&uid.test(e.event_id||"")&&["attempt","bookmark","mock","guest_import"].includes(e.kind)&&Number.isFinite(Date.parse(e.occurred_at))&&e.payload&&typeof e.payload==="object"}
function reduceEvents(events){
 const state=blank(),book=new Set(),history=new Map(),seen=new Set();
 const eventList=(Array.isArray(events)?events:[]).filter(saneEvent).sort((a,b)=>Date.parse(a.occurred_at)-Date.parse(b.occurred_at)||a.event_id.localeCompare(b.event_id));
 const add=(id,total,correct,lastCorrect,lastAt,source)=>{if(!qid.test(id)||!validCount(total)||!validCount(correct)||correct>total||!total)return;const row=state.attempts[id]||{total:0,correct:0,lastAt:0,lastCorrect:false};row.total+=total;row.correct+=correct;if(lastAt>=row.lastAt){row.lastAt=lastAt;row.lastCorrect=!!lastCorrect;row.source=source}state.attempts[id]=row};
 for(const e of eventList){if(seen.has(e.event_id))continue;seen.add(e.event_id);const p=e.payload,at=Date.parse(e.occurred_at);
  if(e.kind==="attempt"&&typeof p.correct==="boolean")add(p.questionId,1,p.correct?1:0,p.correct,at,"practice");
  if(e.kind==="bookmark"&&qid.test(p.questionId||"")&&typeof p.on==="boolean"){if(p.on)book.add(p.questionId);else book.delete(p.questionId)}
  if(e.kind==="mock"){
   const m=normMock(p);if(!m||history.has(m.id))continue;history.set(m.id,m);
   for(const row of m.rows)if(row.status!=="skipped")add(row.id,1,row.status==="correct"?1:0,row.status==="correct",at,"mock");
  }
  if(e.kind==="guest_import"){
   // Imports retain prior totals, history and saved questions. Import only once per account/device.
   if(p.attempts&&typeof p.attempts==="object")for(const [id,a] of Object.entries(p.attempts)){if(!a||typeof a!=="object")continue;add(id,a.total,a.correct,a.lastCorrect,Number.isFinite(Number(a.lastAt))?Number(a.lastAt):at,"guest import")}
   if(Array.isArray(p.bookmarks))for(const id of p.bookmarks)if(qid.test(id||""))book.add(id);
   if(Array.isArray(p.history))for(const r of p.history){const m=normMock(r);if(m&&!history.has(m.id))history.set(m.id,m)}
  }
 }
 state.bookmarks=[...book];state.history=[...history.values()].sort((a,b)=>b.date-a.date).slice(0,100);
 return state
}
function mergeEvents(...lists){let map=new Map();for(const list of lists)for(const e of Array.isArray(list)?list:[])if(saneEvent(e))map.set(e.event_id,e);return [...map.values()]}
function uuid(){if(root.crypto?.randomUUID)return root.crypto.randomUUID();const b=new Uint8Array(16);root.crypto.getRandomValues(b);b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;let s=[...b].map(x=>x.toString(16).padStart(2,"0")).join("");return s.slice(0,8)+"-"+s.slice(8,12)+"-"+s.slice(12,16)+"-"+s.slice(16,20)+"-"+s.slice(20)}
function event(kind,payload){return {event_id:uuid(),kind,payload,occurred_at:new Date().toISOString()}}
function configured(c){return c&&typeof c.projectUrl==="string"&&/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(c.projectUrl)&&typeof c.publishableKey==="string"&&/^sb_publishable_[A-Za-z0-9_-]{10,}$/.test(c.publishableKey)}
root.DKCloudCore={blank,clean,https,youtube,validateContent,normalizeRows,reduceEvents,mergeEvents,event,uuid,configured,normMock,pyqMeta,pyqKey,pyqTextKey,parsePyqCSV,pyqColumns,pyqId};
})(globalThis);
