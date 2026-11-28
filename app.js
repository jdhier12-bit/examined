(function(){
'use strict';
try {
if (!window.QUESTIONS || !window.LESSONS) throw new Error('A required file did not load. Check your connection and try again.');
const Q = window.QUESTIONS, L = window.LESSONS;
const KEY = 'examined.v1';
const $ = (s,el=document)=>el.querySelector(s);
const esc = s => String(s??'').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nl2p = s => esc(s).split(/\n{2,}/).map(p=>`<p>${p.replace(/\n/g,'<br>')}</p>`).join('');

/* ---------- storage ---------- */
function load(){ try { return Object.assign({entries:{}, lessons:{}}, JSON.parse(localStorage.getItem(KEY)||'{}')); } catch(e){ return {entries:{}, lessons:{}}; } }
let S = load();
const QID = Object.fromEntries(Q.map((q,i)=>[q.id,i]));
/* v1 -> v2 migration: match saved entries to questions by their text (current or former wording). */
(function migrate(){ let changed=false;
  for (const e of Object.values(S.entries)){ if (e.qid) continue; const t=e.qtext; const i=Q.findIndex(q=>q.q===t||q.was===t); if(i>=0){ e.qid=Q[i].id; changed=true; } else if (t){ e.qid='legacy'; changed=true; } }
  if (changed) localStorage.setItem(KEY, JSON.stringify(S)); })();
const GENERIC = {id:'legacy', t:'', p:[`What exactly do you mean by the key word in your answer? Define it.`,`Can you think of a case where your answer would be false?`,`What would someone who disagrees with you say, and what is true in it?`],
  pl:`Plato would ask what the thing is in itself, the one form shared by every true instance, rather than a list of examples (Euthyphro 6d–e).`,
  ar:`Aristotle would start from what you have observed, then try to define the thing by its genus and difference and ask what it is for (Topics I.5; Physics II.3).`,
  tool:`Definition and counterexample`, r:`Ask what would have to be true of reality for your answer to be right, then go and check.`, s:[`Euthyphro 6d–e`,`Topics I.5`,`Physics II.3`], x:[], k:[]};
function questionFor(k){ const e=S.entries[k]; if (e && e.qid){ if (e.qid in QID) return Q[QID[e.qid]]; return Object.assign({}, GENERIC, {q:e.qtext}); } return Q[qIndexFor(k)]; }
function save(){ localStorage.setItem(KEY, JSON.stringify(S)); }

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2,'0');
function todayKey(){
  const o = new URLSearchParams(location.search).get('date');
  if (o && /^\d{4}-\d{2}-\d{2}$/.test(o)) return o;
  const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}
const dayNum = k => { const [y,m,d]=k.split('-').map(Number); return Math.round(Date.UTC(y,m-1,d)/864e5); };
const keyFromNum = n => { const d=new Date(n*864e5); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`; };
const fmtDate = (k,opt={weekday:'long',month:'long',day:'numeric'}) => { const [y,m,d]=k.split('-').map(Number); return new Date(y,m-1,d).toLocaleDateString(undefined,opt); };

/* Deterministic shuffle so consecutive days vary in theme; full cycle before any repeat. */
const ORDER = (()=>{ const a=Q.map((_,i)=>i); let s=20260427; const r=()=>(s=(s*1103515245+12345)%2147483648)/2147483648; for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; })();
const EPOCH = dayNum('2026-11-28');
const qIndexFor = k => ORDER[(((dayNum(k)-EPOCH)%Q.length)+Q.length)%Q.length];

/* ---------- streak ---------- */
const answered = k => !!(S.entries[k] && S.entries[k].a1);
function streak(){
  let n = dayNum(todayKey()); if (!answered(keyFromNum(n))) n--;
  let c=0; while(answered(keyFromNum(n))){ c++; n--; } return c;
}
function bestStreak(){
  const nums = Object.keys(S.entries).filter(answered).map(dayNum).sort((a,b)=>a-b);
  let best=0, run=0, prev=null; nums.forEach(n=>{ run = (prev!==null && n===prev+1) ? run+1 : 1; best=Math.max(best,run); prev=n; }); return best;
}
const daysAnswered = () => Object.keys(S.entries).filter(answered).length;
const lessonsUnlocked = () => Math.min(L.length, 1 + daysAnswered());

/* ---------- roman numerals ---------- */
function roman(n){ const t=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; let r=''; for(const [v,s] of t){ while(n>=v){r+=s;n-=v;} } return r; }

/* ---------- views ---------- */
const view = $('#view');
let tab = 'today';
function setTab(t){
  tab=t; document.querySelectorAll('.tabbar button').forEach(b=>b.setAttribute('aria-current', b.dataset.tab===t?'page':'false'));
  render(); window.scrollTo({top:0});
}
document.querySelectorAll('.tabbar button').forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.tab)));

function render(){
  $('#streak-n').textContent = streak();
  view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
  if (tab==='today') renderToday(); else if (tab==='lessons') renderLessons(); else renderJournal();
}

/* ----- Today ----- */
const STEPS = ['socratic','platonic','aristotelian','realist','refine'];
function renderToday(){
  const k = todayKey(), q = questionFor(k), qi = QID[q.id];
  const e = S.entries[k] || {};
  const head = `
    <div class="dayline"><span>${esc(fmtDate(k))}</span><span class="dot">·</span><span>Day ${roman(daysAnswered() + (e.a1?0:1))}</span></div>
    <article class="qcard">
      <div class="qlabel">Today's question</div>
      <h1 class="question">${esc(q.q)}</h1>
    </article>`;

  // STAGE 1: answer alone, no help visible or in the DOM.
  if (!e.a1){
    view.innerHTML = head + `
      <form class="answer" id="f1" autocomplete="off">
        <label for="a1" class="sr">Your answer</label>
        <textarea id="a1" rows="7" placeholder="Your answer…">${esc(e.draft||'')}</textarea>
        <div class="row"><span class="count" id="c1"></span><button class="btn primary" id="s1" type="submit" disabled>Submit my answer</button></div>
      </form>`;
    const ta=$('#a1'), btn=$('#s1'), c=$('#c1');
    const upd=()=>{ const w=ta.value.trim().split(/\s+/).filter(Boolean).length; c.textContent = w? `${w} word${w===1?'':'s'}`:''; btn.disabled = w<3; S.entries[k]=Object.assign(S.entries[k]||{}, {draft:ta.value}); save(); autosize(ta); };
    ta.addEventListener('input',upd); upd();
    if (window.Tutor) setTimeout(()=>Tutor.prewarm(), 1500);
    $('#f1').addEventListener('submit',ev=>{ ev.preventDefault(); if(btn.disabled) return;
      S.entries[k] = {qid:q.id, qtext:q.q, a1:ta.value.trim(), t1:Date.now(), step:0};
      save(); render();
      const unlocked = lessonsUnlocked(); if (unlocked>1 && unlocked<=L.length) toast(`New lesson unlocked: ${L[unlocked-1].title}`);
    });
    return;
  }

  const ex = window.examineAnswer(e.a1, q);
  const step = e.a2 ? STEPS.length : (e.step||0);
  const yours = `<section class="yours"><div class="kicker">Your first answer</div><blockquote>${nl2p(e.a1)}</blockquote></section>`;

  const sec = [];
  // I. Socratic
  sec.push(`<section class="lens" id="st-socratic">
    <header><span class="num">I</span><div><div class="kicker">Socrates</div><h2>Examination</h2></div>${svgIcon('owl')}</header>
    <div class="ai" id="ai1"></div>
    <details class="instant" id="instant"><summary>Instant notes on your wording</summary>
    ${ex.strengths.length? `<div class="good"><div class="mini">What you did well</div>${ex.strengths.map(s=>`<p>${s}</p>`).join('')}</div>`:''}
    <div class="mini">Where Socrates would press</div>
    ${ex.notes.map(n=>`<div class="note"><div class="nlabel">${esc(n.label)}</div>${n.quote?`<blockquote class="quoteback">“${esc(n.quote)}”</blockquote>`:''}<p>${n.text}</p></div>`).join('')}
    ${ex.syllogism? `<div class="syl"><div class="mini">Your reason as a syllogism</div>
      <div class="sylrow"><span>Reason</span>${esc(ex.syllogism.minor)}</div>
      <div class="sylrow"><span>Hidden</span><em>Whenever this reason holds, the conclusion holds too.</em></div>
      <div class="sylrow concl"><span>So</span>${esc(ex.syllogism.conclusion)}</div>
      <p class="hint">Your argument needs that hidden premise, the major premise, to go through. Write it out as a general rule (All A are B). Is it true in every case?</p></div>`:''}
    </details>
    <div class="mini">Questions to test it against</div>
    <ol class="probes">${q.p.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>
  </section>`);
  // II. Platonic
  sec.push(`<section class="lens" id="st-platonic">
    <header><span class="num">II</span><div><div class="kicker">Plato</div><h2>The Form behind the instances</h2></div>${svgIcon('sun')}</header>
    <p>${esc(q.pl)}</p>
    <div class="ask"><b>Ask yourself:</b> set aside every particular case you named. What must the thing in question be <i>in itself</i>, so that every true instance shares in it and no counterfeit does? Name that essence in a single sentence.</div>
  </section>`);
  // III. Aristotelian
  sec.push(`<section class="lens" id="st-aristotelian">
    <header><span class="num">III</span><div><div class="kicker">Aristotle</div><h2>Define, cause, and test</h2></div>${svgIcon('column')}</header>
    <div class="tool">Today's tool: <b>${esc(q.tool)}</b></div>
    <p>${esc(q.ar)}</p>
    <div class="mini">Aristotle's checklist for your rewrite</div>
    <ul class="check">
      <li><b>Start from what you've observed.</b> Name one real case you know.</li>
      <li><b>Genus and difference.</b> It is a kind of ___ that differs from other ___ by ___.</li>
      <li><b>Four causes.</b> What is it made of, what is its form, what brings it about, and what is it for?</li>
      <li><b>The mean.</b> If it's a virtue or a feeling, what are the excess and the deficiency?</li>
      <li><b>Non-contradiction.</b> Could your claim and its opposite both be true in the same respect? If so, sharpen it.</li>
      <li><b>Syllogism.</b> Can you put it as "All A are B; C is A; so C is B"?</li>
    </ul>
  </section>`);
  // IV. Realist takeaway
  sec.push(`<section class="lens realist" id="st-realist">
    <header><span class="num">IV</span><div><div class="kicker">The realist method</div><h2>Toward the truth</h2></div>${svgIcon('laurel')}</header>
    <p class="take">${esc(q.r)}</p>
    <p class="small">This question has more than one defensible answer. The realist method doesn't hand you one. It asks that whatever you conclude match how things really are, survive counterexamples, and not contradict itself. Truth is discovered, not decided.</p>
    <div class="sources"><span>Read further:</span> ${q.s.map(esc).join(' · ')}</div>
  </section>`);
  // V. Refine
  sec.push(`<section class="lens refine" id="st-refine">
    <header><span class="num">V</span><div><div class="kicker">Your turn again</div><h2>The refined answer</h2></div>${svgIcon('quill')}</header>
    ${e.a2? `<blockquote class="final">${nl2p(e.a2)}</blockquote>` : `
    <form id="f2" autocomplete="off">
      <textarea id="a2" rows="8" placeholder="Rewrite your answer using what you just tested…">${esc(e.draft2||'')}</textarea>
      <div class="row"><button type="button" class="btn ghost" id="frame">Insert definition frame</button><button class="btn primary" id="s2" type="submit" disabled>Save refined answer</button></div>
    </form>`}
  </section>`);

  let html = head + yours;
  for (let i=0;i<STEPS.length;i++){
    if (i<=step) html += sec[i];
  }
  if (!e.a2 && step < STEPS.length-1){
    html += `<div class="next"><button class="btn primary wide" id="next">${['Next: Plato','Next: Aristotle','Next: toward the truth','Next: refine your answer'][step]} →</button></div>`;
  }
  if (e.a2){
    html += `<section class="done">
      ${svgIcon('laurelBig')}
      <h2>Examined.</h2>
      <p>Both answers are saved in your journal.</p>
      <div class="ai left" id="ai2"></div>
      <ul class="changed">${window.compareAnswers(e.a1,e.a2).map(s=>`<li>${esc(s)}</li>`).join('')}</ul>
      <div class="stat"><b>${streak()}</b><span>day streak</span></div>
      <p class="small" id="countdown"></p>
    </section>`;
  }
  view.innerHTML = html;

  if ($('#next')) $('#next').addEventListener('click',()=>{
    S.entries[k].step = Math.min(STEPS.length-1,(S.entries[k].step||0)+1); save(); render();
    requestAnimationFrame(()=>{ const el=$('#st-'+STEPS[S.entries[k].step]); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); });
  });
  if ($('#f2')){
    const ta=$('#a2'), btn=$('#s2');
    const upd=()=>{ btn.disabled = ta.value.trim().split(/\s+/).filter(Boolean).length<3; S.entries[k].draft2=ta.value; save(); autosize(ta); };
    ta.addEventListener('input',upd); upd();
    $('#frame').addEventListener('click',()=>{ const t=`___ is a kind of ___ that differs from other ___ by ___. I hold this because ___. One case I have observed: ___. It is not ___ (the counterfeit), because ___.`; ta.value = ta.value ? ta.value+'\n\n'+t : t; upd(); ta.focus(); });
    $('#f2').addEventListener('submit',ev=>{ ev.preventDefault(); if(btn.disabled) return; S.entries[k].a2=ta.value.trim(); S.entries[k].t2=Date.now(); delete S.entries[k].draft2; save(); render(); requestAnimationFrame(()=>$('.done').scrollIntoView({behavior:'smooth'})); });
  }
  if ($('#countdown')) tick();
  mountTutors(k, q);
  if (step>0 && !e.a2 && !render._scrolled){ render._scrolled=true; }
}
function mountTutors(k, q){
  const e=S.entries[k]; if(!window.Tutor) { const d=$('#instant'); if(d) d.open=true; return; }
  const el1=$('#ai1'), inst=$('#instant');
  if (el1){ Tutor.mount(el1,{mode:'first', q, entry:e, hints: window.examineAnswer(e.a1, q).notes, save:(t,m)=>{ if(t==null) delete S.entries[k].ai1; else { S.entries[k].ai1=t; S.entries[k].aiModel=m; } save(); }}).then(()=>{ if(inst && el1.classList.contains('off')) inst.open=true; }); }
  const el2=$('#ai2'); if (el2 && e.a2) Tutor.mount(el2,{mode:'refined', q, entry:e, save:t=>{ if(t==null) delete S.entries[k].ai2; else S.entries[k].ai2=t; save(); }});
}
function tick(){ const el=$('#countdown'); if(!el) return; const d=new Date(), m=new Date(d); m.setHours(24,0,0,0); const s=Math.max(0,(m-d)/1000|0); el.textContent=`Next question in ${s/3600|0}h ${pad((s%3600)/60|0)}m`; setTimeout(tick, 30000); }

function shortTopic(q){ const k=(q.k&&q.k[0])||'it'; return ['be','exist'].includes(k)?'being':k; }
const capital = s => s.charAt(0).toUpperCase()+s.slice(1);
function autosize(t){ t.style.height='auto'; t.style.height=Math.max(t.scrollHeight, 150)+'px'; }

/* ----- Lessons ----- */
function renderLessons(){
  const u = lessonsUnlocked();
  view.innerHTML = `<div class="pagehead"><h1>Tools of Thought</h1><p>A new lesson unlocks each day you answer. ${u} of ${L.length} open.</p></div>
  <div class="lessons">${L.map((l,i)=>{ const open=i<u, done=S.lessons[l.id];
    return `<button class="lcard ${open?'':'locked'}" data-i="${i}" ${open?'':'aria-disabled="true"'}>
      <span class="lnum">${roman(i+1)}</span><span class="lt"><b>${esc(l.title)}</b><small>${open?esc(l.sub):`Unlocks after ${i-u+1} more day${i-u+1===1?'':'s'} of answering`}</small></span>
      <span class="lstate">${done?'✓':open?'›':svgIcon('lock')}</span></button>`; }).join('')}</div>`;
  view.querySelectorAll('.lcard').forEach(b=>b.addEventListener('click',()=>{ const i=+b.dataset.i; if(i<lessonsUnlocked()) openLesson(i); }));
}
function openLesson(i){
  const l=L[i], c=l.check;
  const sheet=$('#sheet');
  sheet.innerHTML = `<div class="sheet-inner" role="dialog" aria-modal="true" aria-label="${esc(l.title)}">
    <button class="close" aria-label="Close">×</button>
    <div class="kicker">Lesson ${roman(i+1)} · ${esc(l.src)}</div>
    <h2>${esc(l.title)}</h2>
    <div class="lbody">${l.body.map(p=>`<p>${p}</p>`).join('')}</div>
    <div class="quiz"><div class="mini">Quick check</div><p class="qq">${esc(c.q)}</p>
      ${c.o.map((o,j)=>`<button class="opt" data-j="${j}">${esc(o)}</button>`).join('')}
      <p class="why" hidden></p></div>
  </div>`;
  sheet.hidden=false; requestAnimationFrame(()=>sheet.classList.add('open'));
  const close=()=>{ sheet.classList.remove('open'); setTimeout(()=>{sheet.hidden=true; if(tab==='lessons') renderLessons();},250); };
  $('.close',sheet).addEventListener('click',close);
  sheet.addEventListener('click',ev=>{ if(ev.target===sheet) close(); },{once:true});
  sheet.querySelectorAll('.opt').forEach(b=>b.addEventListener('click',()=>{
    const j=+b.dataset.j, ok=j===c.a;
    sheet.querySelectorAll('.opt').forEach(x=>{ x.disabled=true; if(+x.dataset.j===c.a) x.classList.add('right'); });
    if(!ok) b.classList.add('wrong');
    const w=$('.why',sheet); w.hidden=false; w.innerHTML=`<b>${ok?'Right.':'Not quite.'}</b> ${esc(c.why)}`;
    if(ok){ S.lessons[l.id]=Date.now(); save(); }
    else setTimeout(()=>{ const r=document.createElement('button'); r.className='btn ghost'; r.textContent='Try again'; r.onclick=()=>openLesson(i); w.after(r); },200);
  }));
}

/* ----- Journal ----- */
function renderJournal(){
  const keys = Object.keys(S.entries).filter(answered).sort().reverse();
  const done = Object.keys(S.lessons).length;
  view.innerHTML = `<div class="pagehead"><h1>Journal</h1><p>Every day you've examined.</p></div>
    <div class="stats"><div><b>${streak()}</b><span>Streak</span></div><div><b>${bestStreak()}</b><span>Best</span></div><div><b>${keys.length}</b><span>Days</span></div><div><b>${done}</b><span>Lessons</span></div></div>
    ${keys.length? keys.map(k=>{ const e=S.entries[k]; return `<details class="entry"><summary><span class="ed">${esc(fmtDate(k,{month:'short',day:'numeric',year:'numeric'}))}</span><span class="eq">${esc(e.qtext||'')}</span><span class="badge ${e.a2?'ok':''}">${e.a2?'Refined':'First answer'}</span></summary>
      <div class="ebody"><div class="mini">First answer</div><blockquote>${nl2p(e.a1)}</blockquote>
      ${e.ai1?`<details class="jtutor"><summary>Tutor's feedback</summary><div class="ai-body">${(window.Tutor&&Tutor._md)?Tutor._md(e.ai1):esc(e.ai1)}</div></details>`:''}
      ${e.a2?`<div class="mini">Refined answer</div><blockquote class="final">${nl2p(e.a2)}</blockquote>`:`<p class="small">${k===todayKey()?'Finish today\'s examination to add your refined answer.':'No refined answer was written.'}</p>`}</div></details>`; }).join('')
    : `<div class="empty">${svgIcon('column')}<p>Your first entry appears after you answer today's question.</p></div>`}
    <div class="exports"><button class="btn ghost" id="exp">Export journal (JSON)</button></div>
    <div class="tutorset" id="tutorset"></div>
    <p class="small center">Everything is stored only on this device. Nothing is uploaded.</p>`;
  renderTutorSettings();
  $('#exp').addEventListener('click',()=>{ const b=new Blob([JSON.stringify(S,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=`examined-journal-${todayKey()}.json`; a.click(); });
}

async function renderTutorSettings(){
  const el=$('#tutorset'); if(!el||!window.Tutor) return;
  const g=await Tutor.probe(); const t=Tutor.tier(), M=Tutor.MODELS;
  if(!g.ok){ el.innerHTML=`<div class="mini">On-device tutor</div><p class="small">Not available on this browser (needs WebGPU). The built-in examination is used instead.</p>`; return; }
  const cached = !!Tutor.isCached();
  const warn = (t==='standard' && Tutor.isPhone && Tutor.isPhone()) ? '<p class="small">The standard tutor often runs out of memory on iPhone and can close the app. The lighter tutor is safer.</p>' : '';
  el.innerHTML=`<div class="mini">On-device tutor</div>
    <div class="seg">${['standard','lite'].map(x=>`<button data-t="${x}" class="${x===t?'on':''}">${x==='standard'?'Standard':'Lighter'}<small>${M[x].name} · ${M[x].mb} MB</small></button>`).join('')}</div>
    ${warn}
    <p class="small">${cached?'Downloaded. Works offline.':'Not downloaded yet. You can download it from today\'s examination.'}</p>
    ${cached?'<button class="linkbtn" id="rmTutor">Remove downloaded model</button>':''}`;
  el.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{ Tutor.setTier(b.dataset.t); renderTutorSettings(); });
  const rm=$('#rmTutor'); if(rm) rm.onclick=async()=>{ rm.textContent='Removing…'; await Tutor.remove(); renderTutorSettings(); };
}

/* ---------- bits ---------- */
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),3200); }
function svgIcon(n){
  const I={
  owl:`<svg viewBox="0 0 48 48" class="ico" aria-hidden="true"><path d="M12 14c4-4 20-4 24 0v16c0 8-6 12-12 12S12 38 12 30z"/><circle cx="19" cy="22" r="4"/><circle cx="29" cy="22" r="4"/><path d="M22 28l2 3 2-3M12 14l-2-5 7 3M36 14l2-5-7 3"/></svg>`,
  sun:`<svg viewBox="0 0 48 48" class="ico" aria-hidden="true"><circle cx="24" cy="24" r="8"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M15 33l-4 4"/></svg>`,
  column:`<svg viewBox="0 0 48 48" class="ico" aria-hidden="true"><path d="M10 10h28M12 14h24M10 10c-3 0-3 4 0 4M38 10c3 0 3 4 0 4M15 14v24M21 14v24M27 14v24M33 14v24M12 38h24M9 42h30"/></svg>`,
  laurel:`<svg viewBox="0 0 48 48" class="ico" aria-hidden="true"><path d="M24 42C12 38 8 26 10 12M24 42c12-4 16-16 14-30"/>${[0,1,2,3].map(i=>`<ellipse cx="${11+i*0.6}" cy="${16+i*6}" rx="2.2" ry="4.4" transform="rotate(${-35+i*8} ${11+i*0.6} ${16+i*6})"/><ellipse cx="${37-i*0.6}" cy="${16+i*6}" rx="2.2" ry="4.4" transform="rotate(${35-i*8} ${37-i*0.6} ${16+i*6})"/>`).join('')}</svg>`,
  quill:`<svg viewBox="0 0 48 48" class="ico" aria-hidden="true"><path d="M38 8C26 10 16 20 12 38l3 1c2-6 5-11 9-15M38 8c-2 10-8 18-16 21M20 26l6 1M10 42h20"/></svg>`,
  lock:`<svg viewBox="0 0 24 24" class="ico sm" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`,
  laurelBig:`<img src="icons/emblem.svg" class="wreath" alt="">`
  }; return I[n]||'';
}

/* midnight rollover while open */
let lastKey = todayKey();
setInterval(()=>{ const k=todayKey(); if(k!==lastKey){ lastKey=k; render(); } }, 60000);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden && todayKey()!==lastKey){ lastKey=todayKey(); render(); } });

function registerSW(){
  if (!('serviceWorker' in navigator) || location.protocol!=='https:') return;
  navigator.serviceWorker.register('sw.js').then(reg=>{
    const ping=()=>{ if(reg.waiting) reg.waiting.postMessage('skipWaiting'); };
    ping();
    reg.addEventListener('updatefound',()=>{ const w=reg.installing; if(w) w.addEventListener('statechange',()=>{ if(w.state==='installed') ping(); }); });
    try { reg.update(); } catch(e){}
    document.addEventListener('visibilitychange',()=>{ if(!document.hidden) try{ reg.update(); }catch(e){} });
  }).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if (sessionStorage.getItem('examined.swrel')) return;
    sessionStorage.setItem('examined.swrel','1');
    location.reload();
  });
}

try { render(); } catch(e){ throw e; }
registerSW();
window.__examined = {Q, L, qIndexFor, todayKey, questionFor};
} catch(err){
  console.error(err);
  const el=document.getElementById('booterr');
  if (el){ el.hidden=false; const m=document.getElementById('booterr-msg'); if(m) m.textContent=err && err.message ? err.message : 'Something went wrong while starting.'; }
}
})();