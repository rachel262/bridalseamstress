// The Bridal Sewing Room stopwatch: add past jobs from a spreadsheet (CSV).
// Uses the same save calls as the stopwatch, so imported jobs are ordinary jobs in the studio.

// ---------- reading a CSV ----------
function parseCSV(text){
 text=text.replace(/^﻿/,'');
 const first=text.split(/\r?\n/)[0]||'';
 const sep=(first.match(/;/g)||[]).length>(first.match(/,/g)||[]).length?';':(first.includes('\t')&&!first.includes(',')?'\t':',');
 const rows=[];let row=[],f='',q=false;
 for(let i=0;i<text.length;i++){const c=text[i];
  if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;
  else if(c===sep){row.push(f);f=''}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}
  else f+=c}
 if(f!==''||row.length){row.push(f);rows.push(row)}
 return rows.filter(r=>r.some(x=>String(x).trim()!==''))}

const IMP_COLS={
 date:['date','day','date in','started'],
 job:['job code','job','job no','job number','order','order no','ticket','docket'],
 client:['client','customer','bride','client name','name'],
 section:['section','alteration','alterations','task','work','service','job type','what'],
 details:['details','description','detail'],
 notes:['notes','note','comments'],
 layer:['layer or piece','layer','piece'],
 round:['round','sew','sew round'],
 stage:['stage','step'],
 who:['who','person','staff','seamstress','sewer','by'],
 minutes:['minutes','mins','min','time (minutes)','time (mins)'],
 hours:['hours','hrs','time (hours)'],
 time:['time','duration','time taken']};
function findCols(head){
 const h=head.map(x=>String(x).trim().toLowerCase());const out={};
 Object.keys(IMP_COLS).forEach(k=>{const i=h.findIndex(x=>IMP_COLS[k].includes(x));if(i>=0)out[k]=i});
 return out}

// minutes from "45", "1:30", "1h 30m", "1.5 hours"
function toMinutes(v,unit){
 let s=String(v==null?'':v).trim().toLowerCase();if(!s)return null;
 let m=/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/.exec(s);
 if(m)return m[3]!==undefined?(+m[1]*60+ +m[2]+ +m[3]/60):(+m[1]*60+ +m[2]);
 m=/^(?:(\d+(?:\.\d+)?)\s*h(?:rs?|ours?)?)?\s*(?:(\d+(?:\.\d+)?)\s*m(?:ins?|inutes?)?)?$/.exec(s);
 if(m&&(m[1]||m[2]))return (+(m[1]||0))*60+ +(m[2]||0);
 const n=parseFloat(s.replace(',','.'));if(!isFinite(n))return null;
 return unit==='h'?n*60:n}

function toDate(v){
 const s=String(v||'').trim();if(!s)return null;
 let m=/^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);if(m)return new Date(+m[1],+m[2]-1,+m[3],9);
 m=/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/.exec(s);
 if(m){let y=+m[3];if(y<100)y+=2000;let d=+m[1],mo=+m[2];if(mo>12&&d<=12){const t=d;d=mo;mo=t}return new Date(y,mo-1,d,9)}
 const t=Date.parse(s);return isFinite(t)?new Date(t):null}

// ---------- matching section names ----------
const IMP_ALIAS=[
 [/fitting/,'__fit'],
 [/pants? hem|trouser hem|pant hem|hem (pants|trousers)/,'P hem'],[/pants? waist|trouser waist/,'P waist'],[/seat|crotch/,'P seat'],[/taper|pants? legs?|trouser legs?/,'P legs'],[/fly/,'P zip'],
 [/jacket sleeve|sleeves? \(jacket\)/,'J sleeves'],[/jacket (length|shorten)/,'J length'],[/shoulder/,'J shoulders'],[/collar|lapel/,'J collar'],[/jacket lining/,'J lining'],[/jacket button/,'J buttons'],[/jacket/,'J body'],
 [/waistcoat|vest/,'W vest'],[/shirt/,'S shirt'],
 [/back in|take in back|centre back/,'Back in'],[/bustle/,'Bustle'],[/side seam|tak(e|es|ing|en) in|let(ting)? out/,'Side seams'],[/\bzip/,'Zip'],[/strap/,'Straps'],[/sleeve/,'Sleeves'],[/\bcups?\b|bra cup/,'Cups'],
 [/boning|bones/,'Boning'],[/waist ?stay/,'Waist stay'],[/dart/,'Darts'],[/corset/,'Corset back'],[/neckline|neck line/,'Neckline'],[/appliq/,'Applique'],[/lace/,'Lace'],
 [/button|loop|hook and eye|snap/,'Fastenings'],[/lining/,'Lining'],[/steam|press/,'Steam'],[/waist raise|raise (the )?waist|raise waist/,'Waist raise'],
 [/princess/,'Princess seams'],[/gusset/,'Gusset'],[/split|slit/,'Split'],[/pocket/,'Pockets'],[/booty/,'Booty'],[/sway/,'Sway back'],[/bead/,'Beading'],[/mend|repair|patch|tear/,'Mends'],
 [/clean|wdc/,'WDC'],[/hem/,'Hem']];
function guessService(name){
 const s=String(name||'').trim().toLowerCase();if(!s)return '';
 for(const k of Object.keys(SERVICES)){if(SERVICES[k].label.toLowerCase()===s||k.toLowerCase()===s)return k}
 for(const [re,k] of IMP_ALIAS)if(re.test(s))return k;
 return 'Other'}
const IMP_ROUND=r=>{const s=String(r||'').toLowerCase();if(/fitting/.test(s))return 'Fitting';
 if(/3rd extra/.test(s))return '4th interim';if(/2nd extra/.test(s))return '3rd interim';if(/extra/.test(s))return '2nd interim';
 if(/3rd|third|pick ?up|final|finish/.test(s))return 'Finishes';if(/2nd|second|after interim|^interim/.test(s))return 'Interim';return 'Initial'};
const IMP_FIT=s=>{s=String(s||'').toLowerCase();return /interim|2nd|second/.test(s)?'Interim':/final|last|pick/.test(s)?'Final':'Initial'};

// ---------- screen ----------
let imp=null;
function viewImport(){
 job=null;nowbar();
 if(!studio){go('#/');return}
 app.innerHTML=`<p style="margin:16px 0 0"><button class="link" onclick="go('#/')">&larr; All jobs</button></p>
 <h1>Add past jobs</h1><p class="sub">Got times in a spreadsheet or on paper timesheets? Add them here and they join your studio like any other job. Your averages then include them.</p>
 <div class="panel">
  <label>Your spreadsheet (saved as CSV)<input type="file" id="impfile" accept=".csv,text/csv,text/plain"></label>
  <details><summary>Or paste the rows in</summary><textarea id="imppaste" style="margin-top:8px;min-height:120px" placeholder="Copy the cells from your spreadsheet, headings included, and paste them here"></textarea><div class="btns" style="margin-top:8px"><button class="ghost small" id="impgo">Read what I pasted</button></div></details>
  <p class="hint">Each row is one time. You need a <b>Section</b> column (like Hem or Zip) and a <b>Minutes</b> or <b>Hours</b> column. Date, Client, Job code, Who and Sew are optional. A spreadsheet you downloaded from this stopwatch works as it is.</p>
  <div class="btns"><button class="ghost small" id="imptpl">Download a blank template</button></div>
  <p class="hint">Only add client first names or initials if you'd rather not store full names.</p>
 </div>
 <div id="impout"></div>`;
 $('imptpl').onclick=()=>download('stopwatch-past-jobs-template',['Date,Client,Section,Minutes,Who,Sew,Notes','2026-10-04,Sarah J,Hem,85,Rachel,1st sew,Lined hem with tulle','2026-10-04,Sarah J,Bustle,40,Rachel,3rd sew,6 points','2026-10-11,Amy K,Fitting,30,Rachel,,First fitting']);
 $('impfile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>impRead(String(r.result),f.name);r.readAsText(f)};
 $('impgo').onclick=()=>impRead($('imppaste').value,'pasted rows')}

function impRead(text,name){
 const out=$('impout');const rows=parseCSV(text);
 if(rows.length<2){out.innerHTML='<p class="err">That file looks empty. Check it has a row of headings and at least one row of times.</p>';return}
 const cols=findCols(rows[0]);
 if(cols.section===undefined||(cols.minutes===undefined&&cols.hours===undefined&&cols.time===undefined)){
  out.innerHTML=`<p class="err">I couldn't find a Section column and a Minutes or Hours column. The headings I found were: ${esc(rows[0].join(', '))}. Rename two of them to <b>Section</b> and <b>Minutes</b> and try again.</p>`;return}
 const get=(r,k)=>cols[k]===undefined?'':String(r[cols[k]]==null?'':r[cols[k]]).trim();
 const recs=[],skipped=[];
 rows.slice(1).forEach((r,i)=>{
  const sec=get(r,'section');let mins=cols.minutes!==undefined?toMinutes(get(r,'minutes'),'m'):null;
  if(mins==null&&cols.hours!==undefined)mins=toMinutes(get(r,'hours'),'h');
  if(mins==null&&cols.time!==undefined)mins=toMinutes(get(r,'time'),'m');
  if(!sec||!mins||mins<=0||mins>24*60){skipped.push(i+2);return}
  const d=toDate(get(r,'date'));
  recs.push({row:i+2,date:d,job:get(r,'job'),client:get(r,'client'),section:sec,details:get(r,'details'),notes:get(r,'notes'),layer:get(r,'layer'),round:get(r,'round'),stage:get(r,'stage'),who:get(r,'who')||me,mins})});
 if(!recs.length){out.innerHTML='<p class="err">None of the rows had both a section and a time.</p>';return}
 // section names: one choice per distinct name
 const names=[...new Set(recs.map(r=>r.section))];
 const map={};names.forEach(n=>{const g=guessService(n);map[n]=g==='__fit'?'__fit':g});
 // fittings from a stopwatch download: Section "Fitting", Round "Fitting"
 imp={name,text,recs,skipped,map,garment:'auto'};
 impDraw()}

function impJobs(){
 const groups=new Map();
 imp.recs.forEach(r=>{const day=r.date?r.date.toISOString().slice(0,10):'';
  const k=r.job?'J:'+r.job:r.client?'C:'+r.client.toLowerCase():'D:'+day;
  if(!groups.has(k))groups.set(k,{key:k,client:r.client||(r.job?'Job '+r.job:'Imported '+(day||'job')),recs:[]});groups.get(k).recs.push(r)});
 return [...groups.values()]}

function impDraw(){
 const out=$('impout'),jobs=impJobs(),total=imp.recs.reduce((n,r)=>n+r.mins,0);
 const opts=k=>`<option value="__fit" ${k==='__fit'?'selected':''}>Fitting</option>`+Object.keys(SERVICES).map(s=>`<option value="${esc(s)}" ${s===k?'selected':''}>${esc(s==='Other'?'Something else (keep my wording)':SERVICES[s].label)}${SERVICES[s].grp?' ('+esc(SERVICES[s].grp.toLowerCase())+')':''}</option>`).join('');
 out.innerHTML=`<h2>Check before you add</h2>
 <div class="card"><p style="margin:0">Found <b>${imp.recs.length}</b> time${imp.recs.length>1?'s':''} adding up to <b>${fmt(total*60000)}</b>, in <b>${jobs.length}</b> job${jobs.length>1?'s':''}.${imp.skipped.length?` Skipped ${imp.skipped.length} row${imp.skipped.length>1?'s':''} with no section or time (row ${imp.skipped.slice(0,8).join(', ')}${imp.skipped.length>8?' and more':''}).`:''}</p>
 ${store.get('imported',[]).includes(impHash())?'<p class="err" style="margin-top:8px">You have added this same spreadsheet before. Adding it again will count those jobs twice.</p>':''}</div>
 <div class="card"><h3>Match your section names</h3><p class="hint">I've matched each name to a stopwatch section. Change any that are wrong.</p>
 <table class="log"><tbody>${Object.keys(imp.map).map((n,i)=>`<tr><td>${esc(n)}</td><td style="width:55%"><select data-map="${i}">${opts(imp.map[n])}</select></td></tr>`).join('')}</tbody></table></div>
 <div class="card"><h3>What were these jobs?</h3><div class="chips" style="margin-top:8px">${[['auto','Work it out for me'],...Object.keys(GARMENTS).map(g=>[g,GARMENTS[g].label])].map(([g,l])=>`<button class="chip ${imp.garment===g?'on':''}" data-gar="${g}">${esc(l)}</button>`).join('')}</div>
 <p class="hint" style="margin-top:8px">"Work it out" calls a job a suit if it has suit sections, and a wedding dress if not.</p></div>
 <div class="card"><h3>Jobs to add</h3><table class="log"><thead><tr><th>Client or job</th><th>Sections</th><th class="r">Time</th></tr></thead><tbody>
 ${jobs.slice(0,40).map(j=>`<tr><td>${esc(j.client)}</td><td>${esc([...new Set(j.recs.map(r=>impLabel(r)))].join(', '))}</td><td class="r">${fmt(j.recs.reduce((n,r)=>n+r.mins,0)*60000)}</td></tr>`).join('')}
 ${jobs.length>40?`<tr><td colspan="3" class="hint">and ${jobs.length-40} more</td></tr>`:''}</tbody></table></div>
 <p class="err" id="imperr"></p>
 <div class="btns"><button class="go" id="impsave">Add ${jobs.length} job${jobs.length>1?'s':''} to ${esc(studio.name)}</button></div>
 <p class="hint" id="impprog" style="margin-top:8px"></p>`;
 const keys=Object.keys(imp.map);
 out.querySelectorAll('[data-map]').forEach(s=>s.onchange=()=>{imp.map[keys[+s.dataset.map]]=s.value;impDraw()});
 out.querySelectorAll('[data-gar]').forEach(b=>b.onclick=()=>{imp.garment=b.dataset.gar;impDraw()});
 $('impsave').onclick=impSave;
 out.scrollIntoView({behavior:'smooth',block:'start'})}

function impLabel(r){const k=imp.map[r.section];return k==='__fit'?'Fitting':k==='Other'?r.section:SERVICES[k].label}
function impHash(){let h=0;const s=imp.text;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return String(h)}

function impBuild(j){
 // turn one group of rows into a stopwatch job plus its entries
 const items=[],ents=[];let t=(j.recs.find(r=>r.date)||{}).date;t=t?t.getTime():Date.now()-86400000;
 const itemFor=r=>{const k=imp.map[r.section];const nameKey=k==='Other'?r.section.toLowerCase():'';
  let it=items.find(i=>i.service===k&&(k!=='Other'||(i.options.name||'').toLowerCase()===nameKey));
  if(!it){const S=SERVICES[k];it={id:rid(8),service:k,parts:1,stages:[],options:k==='Other'?{name:r.section.slice(0,40)}:{},notes:'',done:1,_layers:[]};
   if(S.layered)it.layers=[];items.push(it)}
  return it};
 j.recs.forEach(r=>{
  const k=imp.map[r.section],start=t,end=t+Math.round(r.mins*60000);t=end+60000;
  if(k==='__fit'){ents.push({id:rid(12),kind:'fitting',item:'',part:-1,stage:IMP_FIT(r.stage||r.round||r.notes||r.section),round:'',person:r.who.slice(0,40),start,end});return}
  const it=itemFor(r),stage=(r.stage||'Sew').slice(0,30);
  if(!it.stages.includes(stage))it.stages.push(stage);
  if(r.notes&&!it.notes.includes(r.notes))it.notes=(it.notes?it.notes+'\n':'')+r.notes.slice(0,200);
  let part=0;const L=r.layer.trim();
  if(L&&!/^all |^whole$/i.test(L)){let p=it._layers.indexOf(L.toLowerCase());if(p<0){it._layers.push(L.toLowerCase());p=it._layers.length-1;
    if(it.layers){const [nm,...fin]=L.split(', ');it.layers.push({name:nm.slice(0,40),finish:fin.join(', ').slice(0,40)})}}
   part=p}
  else if(/^all /i.test(L))part=-1;
  ents.push({id:rid(12),kind:'work',item:it.id,part,stage,round:IMP_ROUND(r.round),person:r.who.slice(0,40),start,end})});
 items.forEach(it=>{it.parts=Math.max(1,it._layers.length);if(it.layers&&!it.layers.length)it.layers=[{name:'',finish:''}];delete it._layers;
  if(it.service==='Other'&&!it.stages.length)it.stages=['Sew']});
 // a section timed only as "all layers" still needs one row
 let g=imp.garment;if(g==='auto')g=items.some(i=>SERVICES[i.service].grp)?'Suit':'WDA';
 const client=j.client.slice(0,60);
 return {data:{client,garment:g,fittings:ents.some(e=>e.kind==='fitting'),items:items.map(({...x})=>x),imported:true},ents}}

async function impSave(){
 const btn=$('impsave'),prog=$('impprog');btn.disabled=true;$('imperr').textContent='';
 const jobs=impJobs();let done=0,failed=0;
 for(const j of jobs){
  try{const {data,ents}=impBuild(j);
   const r=await api('POST','/jobs',{studio:studio.code,data});
   for(let i=0;i<ents.length;i+=4){await Promise.all(ents.slice(i,i+4).map(e=>{const {id,...b}=e;return api('PUT','/jobs/'+r.code+'/entries/'+id,b)}))}
   await api('PUT','/jobs/'+r.code,{done:true});done++}
  catch(e){failed++}
  prog.textContent=`Added ${done} of ${jobs.length}...`}
 if(!failed){const l=store.get('imported',[]);l.push(impHash());store.set('imported',l.slice(-50))}
 prog.textContent='';
 if(failed){$('imperr').textContent=`Added ${done} jobs. ${failed} could not be saved. Check your signal, then add a file with just the rows for the missing jobs.`;btn.disabled=false;return}
 toast(`Added ${done} job${done>1?'s':''}`);imp=null;go('#/')}
