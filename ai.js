/* Examined: on-device AI tutor. Open-weight Qwen2.5 (Apache-2.0) via WebLLM on WebGPU.
   Nothing leaves the device. Weights are downloaded once from Hugging Face and cached by the browser. */
(function(){
'use strict';
const esc = s => String(s??'').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MODELS = {
  standard:{name:'Qwen2.5 1.5B Instruct', f16:'Qwen2.5-1.5B-Instruct-q4f16_1-MLC', f32:'Qwen2.5-1.5B-Instruct-q4f32_1-MLC', mb:880, note:'Richer feedback, but it often needs more memory than Safari on iPhone allows and can close the page.'},
  lite:{name:'Qwen2.5 0.5B Instruct', f16:'Qwen2.5-0.5B-Instruct-q4f16_1-MLC', f32:'Qwen2.5-0.5B-Instruct-q4f32_1-MLC', mb:290, note:'The recommended tutor on iPhone. Smaller, faster, and less likely to run out of memory.'}
};
const PKEY='examined.ai';
const GKEY='examined.ai.guard';
const pref = () => { try { return JSON.parse(localStorage.getItem(PKEY)||'{}'); } catch(e){ return {}; } };
const setPref = o => localStorage.setItem(PKEY, JSON.stringify(Object.assign(pref(), o)));
const isPhone = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent||'') || (navigator.platform==='MacIntel' && (navigator.maxTouchPoints||0)>1);
const defaultTier = () => isPhone() ? 'lite' : 'standard';
const tier = () => pref().tier || defaultTier();

const JOBS=new Map();
let webllm=null, engine=null, engineId=null, loading=null, gpuInfo=null, busy=false, appCfg=null;
const listeners=new Set(); let status={state:'idle'};
function emit(s){ status=Object.assign({},s); listeners.forEach(f=>f(status)); }

function armGuard(action){ try{ localStorage.setItem(GKEY, JSON.stringify({action, tier:tier(), t:Date.now()})); }catch(e){} }
function disarmGuard(){ try{ localStorage.removeItem(GKEY); }catch(e){} }
function recoverCrash(){
  let g=null; try{ g=JSON.parse(localStorage.getItem(GKEY)||'null'); }catch(e){}
  if (!g || !g.t) return;
  disarmGuard();
  if (g.tier==='standard' || !g.tier){
    setPref({tier:'lite', skipAuto:false, crashMsg:'The larger tutor ran out of memory last time and closed the page. The lighter tutor is selected now. You can try it after you answer today\'s question.'});
  } else {
    setPref({skipAuto:true, crashMsg:'The tutor did not finish last time and may have closed the page. The built-in notes still work. You can try the lighter tutor again when you are ready.'});
  }
}
recoverCrash();

async function probe(){
  if (gpuInfo) return gpuInfo;
  if (!('gpu' in navigator)) return gpuInfo={ok:false, why:'This browser has no WebGPU.'};
  try { const a = await navigator.gpu.requestAdapter(); if(!a) return gpuInfo={ok:false, why:'No WebGPU adapter is available.'};
    return gpuInfo={ok:true, f16: !!(a.features && a.features.has && a.features.has('shader-f16'))}; }
  catch(e){ return gpuInfo={ok:false, why:'WebGPU failed to start.'}; }
}
async function modelId(t=tier()){ const g=await probe(); return (g.f16? MODELS[t].f16 : MODELS[t].f32); }
async function lib(){ if(!webllm) webllm = await import('./vendor/web-llm.js'); return webllm; }
async function cfg(){
  if (appCfg) return appCfg;
  const w=await lib();
  appCfg = Object.assign({}, w.prebuiltAppConfig, {cacheBackend:'indexeddb'});
  return appCfg;
}
function isCached(t=tier()){ const c=pref().cached||{}; return !!c[t]; }

async function load(){
  const id = await modelId();
  if (engine && engineId===id) return engine;
  if (loading) return loading;
  loading = (async()=>{
    const mb = MODELS[tier()].mb;
    emit({state: isCached()?'waking':'downloading', p:0, mb});
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch(e){}
    armGuard('lib');
    const w = await lib();
    const config = await cfg();
    let cached = isCached();
    try { cached = await w.hasModelInCache(id, config); } catch(e){}
    emit({state: cached?'waking':'downloading', p:0, mb});
    if (engine){ try{ await engine.unload(); }catch(e){} engine=null; }
    armGuard('load');
    const limit = cached ? 120000 : 30*60*1000;
    try {
      const started = w.CreateMLCEngine(id, {
        appConfig: config,
        initProgressCallback: r => {
          const fetching = !cached && /fetch/i.test(r.text||'');
          emit({state: fetching?'downloading':'waking', p:r.progress||0, mb, text:r.text});
        }
      });
      const timed = new Promise((_,rej)=>setTimeout(()=>rej(new Error(cached
        ? 'The tutor took too long to wake up. Try again, or use the built-in notes below.'
        : 'The download took too long. Use Wi-Fi, keep this screen open, and try again.')), limit));
      engine = await Promise.race([started, timed]);
      engineId=id; disarmGuard();
      const cachedMap=Object.assign({}, pref().cached); cachedMap[tier()]=true;
      setPref({ready:true, cached:cachedMap, skipAuto:false, crashMsg:''});
      emit({state:'ready'}); return engine;
    } catch(e){ engine=null; emit({state:'error', error:String(e&&e.message||e)}); throw e; }
    finally { loading=null; }
  })();
  return loading;
}

/* ---------- prompts ---------- */
const SYSTEM_FIRST = `You are the tutor inside "Examined," a daily philosophy practice. You are a patient Socratic teacher in the classical realist tradition of Socrates, Plato, and Aristotle. Speak directly to the student as "you."

Your purpose is to sharpen the student's reasoning, never to replace it.

Rules:
- Never state the right answer, never say what the student should conclude, and never write a model answer. Every section except "What's strong" should push with questions or name a gap, not supply a conclusion.
- Quote the student's exact words in short phrases inside quotation marks.
- Treat truth as real and discoverable by reason: test whether the claim fits reality, holds up against counterexamples, and does not contradict itself.
- Mention Plato or Aristotle only through the REFERENCE notes, as a way of asking a question. Paraphrase. Never invent quotations, titles, or page numbers.
- Plain, warm, direct English. No flattery. Under 260 words.

Use exactly these six headings, in this order:
**What's strong**: one or two sentences.
**Hidden assumptions**: one to three short bullet points.
**Where Socrates would press**: two or three numbered questions. Each one quotes a phrase from the student's answer and tests it, with a concrete counterexample where you can.
**Plato's lens**: one or two sentences ending in a question about what the thing is in itself.
**Aristotle's lens**: one or two sentences applying one tool (genus and difference, the four causes, the mean, non-contradiction, or a syllogism made from the student's own reasoning), ending in a question.
**Toward the truth**: one sentence naming what would settle the matter, ending with a question mark.`;

const EXAMPLE_USER = `QUESTION: Is it ever right to break a promise?

STUDENT'S FIRST ANSWER: "No. A promise is a promise, and if you break it people can't trust you anymore."

PHRASES WORTH PRESSING (quote them in your questions):
- A universal claim: "No. A promise is a promise"

REFERENCE:
- Plato: In Republic I, Socrates tests "paying what you owe" against returning weapons to a friend who has gone mad.
- Aristotle: Equity corrects a rule where its generality fails in a particular case.
- A fitting tool today: syllogism`;

const EXAMPLE_ASSISTANT = `**What's strong**
You see that promises matter because of trust, and that is a real reason, not just a rule.

**Hidden assumptions**
- That keeping the words of a promise always serves what the promise was for.
- That trust is the highest good at stake, even above someone's safety.

**Where Socrates would press**
1. You promised to return a friend's knife. He comes back raging and wants to hurt someone. Is "a promise is a promise" still the whole story?
2. You say "people can't trust you anymore." Could keeping a harmful promise destroy trust too?
3. Is a promise binding because of the words, or because of the good it was meant to serve?

**Plato's lens**
Socrates' madman case shows that a rule can fail in cases it never foresaw. What is faithfulness itself, apart from any one rule about it?

**Aristotle's lens**
Your reasoning runs: what destroys trust is wrong; breaking a promise destroys trust; so breaking a promise is wrong. Is that first premise true without exception?

**Toward the truth**
Whatever you conclude should explain both why promises bind and what you would do with the madman's knife. Can your answer do both?`;

const SYSTEM_REFINED = `You are the tutor inside "Examined," a Socratic teacher in the classical realist tradition. The student answered an open-ended question, was examined, and has now written a refined answer.

Speak to the student as "you." Rules: never give the right answer or a model answer; quote the student's own words in quotation marks; be honest if the refinement is weak; under 140 words; plain, warm, direct English; no invented quotations.

Use exactly these three headings:
**What improved**: one to three bullet points comparing the refined answer to the first.
**Still worth examining**: one or two bullet points.
**Carry this into tomorrow**: a single question, with no answer attached.`;

const firstSentences = (t,n=2) => (t.match(/[^.!?]+[.!?]+/g)||[t]).slice(0,n).join(' ').trim();
function userFirst(q, a1, hints){
  const h = (hints||[]).filter(n=>n.quote).slice(0,3).map(n=>`- ${n.label}: "${n.quote}"`).join('\n');
  return `QUESTION: ${q.q}

STUDENT'S FIRST ANSWER: "${a1}"
${h?`\nPHRASES WORTH PRESSING (quote them in your questions):\n${h}\n`:''}
REFERENCE:
- Plato: ${firstSentences(q.pl)}
- Aristotle: ${firstSentences(q.ar)}
- A fitting tool today: ${q.tool}`;
}
function userRefined(q, a1, a2){
  return `QUESTION: ${q.q}

STUDENT'S FIRST ANSWER: "${a1}"

STUDENT'S REFINED ANSWER: "${a2}"`;
}

async function stream(messages, onText, max_tokens){
  if (busy) throw new Error('busy'); busy=true;
  try {
    const eng = await load();
    emit({state:'thinking'});
    let out='';
    const chunks = await eng.chat.completions.create({messages, stream:true, temperature:0.6, top_p:0.9, max_tokens, frequency_penalty:0.2});
    for await (const c of chunks){ const d=c.choices[0]?.delta?.content||''; if(d){ out+=d; onText(out); } }
    emit({state:'ready'}); return out.trim();
  } finally { busy=false; }
}

/* ---------- light markdown ---------- */
function md(s){
  const lines = esc(s).split(/\n/); let html='', list=null;
  const close=()=>{ if(list){ html+=`</${list}>`; list=null; } };
  for (let ln of lines){
    ln = ln.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*(?!\s)([^*]+?)\*(?!\*)/g,'$1<i>$2</i>');
    const h = ln.match(/^\s*(#{1,4}\s*)?<b>([^<]{2,40}?)<\/b>\s*:?\s*(.*)$/) || ln.match(/^\s*#{1,4}\s*(.+)$/)&&[null,null,ln.replace(/^\s*#{1,4}\s*/,''),''];
    if (h && (ln.trim().startsWith('<b>')||/^\s*#/.test(ln))){ close(); html+=`<div class="aih">${h[2].replace(/:$/,'')}</div>`; if(h[3]) html+=`<p>${h[3]}</p>`; continue; }
    let m;
    if ((m=ln.match(/^\s*[-*•]\s+(.*)/))){ if(list!=='ul'){ close(); html+='<ul>'; list='ul'; } html+=`<li>${m[1]}</li>`; continue; }
    if ((m=ln.match(/^\s*\d+[.)]\s+(.*)/))){ if(list!=='ol'){ close(); html+='<ol>'; list='ol'; } html+=`<li>${m[1]}</li>`; continue; }
    if (!ln.trim()){ close(); continue; }
    close(); html+=`<p>${ln}</p>`;
  }
  close(); return html;
}

/* ---------- UI card ---------- */
async function mount(el, opts){
  // opts: {mode:'first'|'refined', q, entry, save(text, model)}
  const {mode, q, entry} = opts;
  const stored = mode==='first'? entry.ai1 : entry.ai2;
  const title = mode==='first' ? 'Your tutor reads your answer' : 'Your tutor on the refinement';
  const shell = inner => `<div class="ai-head"><span class="ai-dot"></span><div><div class="kicker">On-device tutor</div><div class="ai-title">${title}</div></div></div>${inner}`;
  const jobKey = mode+':'+(entry.t1||'')+':'+(mode==='refined'?(entry.t2||''):'');
  const attach = job => {
    el.innerHTML = shell(`<div class="ai-body streaming" aria-live="polite"><p class="ai-wait">Reading your answer…</p></div>`);
    const body = el.querySelector('.ai-body');
    const paint = () => {
      if (job.error){ body.classList.remove('streaming'); body.innerHTML = errorHTML(job.error); wireErr(); return; }
      if (job.done){ body.classList.remove('streaming'); body.innerHTML = md(job.text); if(!el.querySelector('.ai-foot')){ el.insertAdjacentHTML('beforeend', footer()); wireFooter(); } return; }
      if (job.text) body.innerHTML = md(job.text)+'<span class="caret"></span>';
      else if (status.state==='downloading'||status.state==='waking') body.innerHTML = (status.state==='waking'&&(status.p||0)>=0.999) ? `<p class="ai-wait">Preparing the tutor on your phone's graphics chip…</p>` : progressHTML(status);
      else if (!/Reading your answer/.test(body.textContent)) body.innerHTML = `<p class="ai-wait">Reading your answer…</p>`;
    };
    job.subs.add(paint); paint();
  };
  const errorHTML = err => `<p>The tutor couldn't run on this device just now${tier()==='standard'?'. The usual cause is that the model needs more memory than Safari allows':''}.</p>
        <p class="small">${esc(String(err)).slice(0,160)}</p>
        ${tier()==='standard'?`<button class="btn ghost" data-act="lite">Switch to the lighter tutor (${MODELS.lite.mb} MB)</button>`:''}
        <p class="small">The built-in notes below still work.</p>`;
  const wireErr = () => el.querySelector('[data-act=lite]')?.addEventListener('click',()=>{ JOBS.delete(jobKey); setPref({tier:'lite'}); mount(el, opts); });
  const run = () => {
    const job = {text:'', done:false, error:null, subs:new Set()}; JOBS.set(jobKey, job);
    const ping = () => job.subs.forEach(f=>f());
    const unsub = onStatus(ping);
    const messages = mode==='first'
      ? [{role:'system',content:SYSTEM_FIRST},{role:'user',content:EXAMPLE_USER},{role:'assistant',content:EXAMPLE_ASSISTANT},{role:'user',content:userFirst(q, entry.a1, opts.hints)}]
      : [{role:'system',content:SYSTEM_REFINED},{role:'user',content:userRefined(q, entry.a1, entry.a2)}];
    stream(messages, t=>{ job.text=t; ping(); }, mode==='first'?650:320)
      .then(text=>{ job.text=text; job.done=true; opts.save(text, MODELS[tier()].name); })
      .catch(e=>{ job.error = String(e&&e.message||e)==='busy' ? 'The tutor is still working on another answer. Try again in a moment.' : String(e&&e.message||e); })
      .finally(()=>{ unsub(); ping(); });
    attach(job);
  };
  const live = JOBS.get(jobKey);
  if (live && !live.done && !live.error){ attach(live); return; }
  const footer = () => `<div class="ai-foot"><span>${esc(MODELS[tier()].name)} · runs on this phone, offline</span><button class="linkbtn" data-act="again">Ask again</button></div>`;
  const wireFooter = () => el.querySelector('[data-act=again]')?.addEventListener('click', ()=>{ opts.save(null); run(); });

  if (stored){ el.innerHTML = shell(`<div class="ai-body">${md(stored)}</div>`) + footer(); wireFooter(); return; }
  const g = await probe();
  if (!g.ok){ el.innerHTML = shell(`<p class="small">${esc(g.why)} The on-device tutor needs WebGPU, which is in Safari on iOS 26 and recent Chrome. The built-in examination below works everywhere.</p>`); el.classList.add('off'); return; }
  if (pref().crashMsg && pref().skipAuto){
    el.innerHTML = shell(`<p>${esc(pref().crashMsg)}</p>
      <button class="btn ghost" data-act="try">Try the tutor again</button>
      <p class="small">The built-in notes below still work.</p>`);
    el.querySelector('[data-act=try]').addEventListener('click', ()=>{ setPref({skipAuto:false, crashMsg:''}); disarmGuard(); run(); });
    el.classList.add('off'); return;
  }
  if (pref().crashMsg){
    // Recovered from a crash of the larger model; offer the lighter download rather than auto-running.
    const m = MODELS[tier()];
    el.innerHTML = shell(`<p>${esc(pref().crashMsg)}</p>
      <button class="btn primary wide" data-act="dl">Download tutor · ${m.mb} MB</button>
      <p class="small">${esc(m.name)} (Apache-2.0). ${esc(m.note)} One-time download; use Wi-Fi.</p>`);
    el.querySelector('[data-act=dl]').addEventListener('click', ()=>{ setPref({crashMsg:''}); run(); });
    return;
  }
  if (isCached() || engine){ run(); return; }
  const t = tier(), m = MODELS[t], other = t==='standard'?'lite':'standard';
  el.innerHTML = shell(`<p>A free, open-source AI tutor can read your answer and press on it the way Socrates would. It runs entirely on this phone, so nothing you write is sent anywhere.</p>
    <button class="btn primary wide" data-act="dl">Download tutor · ${m.mb} MB</button>
    <p class="small">${esc(m.name)} (Apache-2.0). ${esc(m.note)} One-time download; use Wi-Fi. After this it works offline.</p>
    <button class="linkbtn" data-act="swap">Use the ${other==='lite'?'lighter':'standard'} tutor instead (${MODELS[other].mb} MB)</button>`);
  el.querySelector('[data-act=dl]').addEventListener('click', run);
  el.querySelector('[data-act=swap]').addEventListener('click', ()=>{ setPref({tier:other, crashMsg:''}); mount(el, opts); });
}
function progressHTML(s){
  const pct = Math.round((s.p||0)*100);
  const label = s.state==='downloading' ? `Downloading the tutor: ${Math.round((s.p||0)*s.mb)} of ${s.mb} MB` : `Waking the tutor… ${pct}%`;
  return `<div class="prog"><div class="prog-label">${label}</div><div class="bar"><i style="width:${pct}%"></i></div>
    <p class="small">${s.state==='downloading'?'This happens only once. Keep this screen open. The built-in notes below are ready now.':'Loading the model into memory. This takes a few seconds.'}</p></div>`;
}
function onStatus(f){ listeners.add(f); return ()=>listeners.delete(f); }

/* Warm the engine quietly if the model is already downloaded (no UI shown). */
async function prewarm(){
  try {
    if (pref().skipAuto || pref().crashMsg) return;
    const g=await probe();
    if (g.ok && pref().ready && isCached()) load().catch(()=>{});
  } catch(e){}
}

async function remove(){
  try {
    armGuard('remove');
    const w=await lib(); const config=await cfg();
    for (const t of ['standard','lite']) try{ await w.deleteModelAllInfoInCache(await modelId(t), config); }catch(e){}
  } catch(e){}
  if(engine){ try{await engine.unload()}catch(e){} engine=null; engineId=null; }
  disarmGuard();
  setPref({ready:false, cached:{}});
}

window.Tutor = { mount, prewarm, probe, isCached, remove, MODELS, tier, setTier:t=>setPref({tier:t, crashMsg:''}), status:()=>status, pref, isPhone, _prompts:{SYSTEM_FIRST,SYSTEM_REFINED,EXAMPLE_USER,EXAMPLE_ASSISTANT,userFirst,userRefined}, _md:md };
})();
