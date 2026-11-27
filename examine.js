/* Examine Joseph's first answer the way Socrates would: quote it back and press on what it actually says.
   Pure heuristics, no network. */
(function(){
  const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const sentences = t => (t.replace(/\s+/g,' ').match(/[^.!?]+[.!?]*/g) || [t]).map(s=>s.trim()).filter(Boolean);
  const clip = (s,n=170) => s.length>n ? s.slice(0,n).replace(/\s+\S*$/,'')+'…' : s;
  function sentenceWith(text, re){ const ss=sentences(text); return ss.find(s=>re.test(s)) || null; }

  const RELATIVE = /\b(relative|subjective|for me|to me|my truth|your truth|their truth|personal(ly)?|perspective|who'?s to say|everyone has their own|in the eye of|up to (each|the individual))\b/i;
  const DEPENDS  = /\b(depends|it varies|case by case|situational|context)\b/i;
  const FEEL     = /\b(i feel|feels?|feeling|gut|emotion(al)?|heart tells)\b/i;
  const EXAMPLE  = /\b(for example|for instance|like when|such as|e\.g\.|like if|say,? when)\b/i;
  const ABSOLUTE = /\b(always|never|everyone|every one|no one|nobody|everything|nothing|all people|any time)\b/i;
  const HEDGE    = /\b(maybe|perhaps|i guess|probably|not sure|i don'?t know|idk|kind of|sort of)\b/i;
  const BECAUSE  = /\b(because|since|so that|therefore|which means|that'?s why)\b/i;
  const DEFN     = /\b(is|are|means)\s+(a|an|the|when|what|whatever|something|someone|being|having|doing|knowing)\b/i;
  const YESNO    = /^\s*(yes|no|yeah|nope|yep|nah|of course|definitely|not really|absolutely)\b/i;

  window.examineAnswer = function(answer, Q){
    const text = answer.trim();
    const words = text.split(/\s+/).filter(Boolean);
    const notes = [];      // {label, quote, text}
    const strengths = [];
    const push = (label, re, text, cite) => {
      const s = re ? sentenceWith(answer, re) : null;
      notes.push({label, quote: s ? clip(s) : null, text, cite});
    };

    // Question-specific traps come first: they address the exact thesis.
    (Q.x||[]).forEach(([re, msg]) => { if (re.test(text)) push(`Pressing your claim`, re, msg); });

    if (RELATIVE.test(text)) push(`The measure problem`, RELATIVE,
      `Protagoras said man is the measure of all things. Socrates' reply was that if every view is true for whoever holds it, then the view that Protagoras is wrong is true as well (Theaetetus 170e–171c). Is your claim true only for you, or for everyone? If it's true for everyone, it isn't relative.`);

    if (DEPENDS.test(text)) push(`Depends on what?`, DEPENDS,
      `You said it depends. Name exactly what it depends on. If the answer turns on real features of the situation, that isn't relativism. It's precision, and Aristotle says to seek as much precision as the subject allows (NE I.3, 1094b11–27). If it turns only on what someone prefers, ask whether the preference could be mistaken.`);

    if (FEEL.test(text)) push(`Feeling and fact`, FEEL,
      `Ask Euthyphro's question of your own feeling: is it so because you feel it, or do you feel it because it is so (cf. Euthyphro 10a)? Feelings can track the truth, but they don't make it. What's the reality behind the feeling?`);

    if (EXAMPLE.test(text)) push(`An example is not yet a definition`, EXAMPLE,
      `You reached for an example, which is a good Aristotelian start from what you've observed. But Meno did the same and Socrates said he'd been handed a whole swarm when he asked for one bee (Meno 72a–c). What do all the cases have in common that makes them what they are?`);

    if (ABSOLUTE.test(text)) push(`A universal claim`, ABSOLUTE,
      `"${esc((text.match(ABSOLUTE)||[''])[0])}" makes a universal claim, and one counterexample can overturn a universal claim. That's the core move of the elenchus. Can you think of one case where it fails? If you can't, say why no exception is possible.`);

    // Circular: key term used to explain itself.
    const keys = (Q.k||[]).filter(k=>k.length>2);
    if (keys.length){
      for (const k of keys){
        const kre = new RegExp(`\\b${k.replace(/[-]/g,'\\-')}\\w*\\b`, 'gi');
        const hits = text.match(kre) || [];
        if (hits.length >= 2 && /\b(is|means|are)\b/i.test(text)){ push(`Watch for circularity`, new RegExp(kre.source,'i'),
          `You use "${esc(hits[0].toLowerCase())}" more than once while explaining it. A definition has to say what the thing is in other, better-known terms (Topics VI.4). Try to explain it without the word itself.`); break; }
      }
    }

    if (YESNO.test(text) && !BECAUSE.test(text)) notes.push({label:`A verdict without a reason`, quote: clip(sentences(text)[0]),
      text:`You gave a verdict but no reason for it. Socrates compares true opinions to the statues of Daedalus, which run away unless they're tied down by working out the reason why (Meno 97d–98a). What's your because?`});

    if (words.length < 14) notes.push({label:`Say more`, quote:null,
      text:`You wrote ${words.length} word${words.length===1?'':'s'}. That's fine for a first instinct, but Socrates would ask you to say what the thing <i>is</i>, then give one reason and one example you've actually observed.`});

    if (HEDGE.test(text)) strengths.push(`You admitted uncertainty. That's Socratic: knowing what you don't know is where wisdom starts (Apology 21d). Next, ask what evidence would settle it.`);
    if (DEFN.test(text)) strengths.push(`You tried to say what the thing is. That's the right first move (Euthyphro 6d–e). Now test it for being too broad or too narrow.`);
    if (EXAMPLE.test(text)) strengths.push(`You started from something observed, as Aristotle advises: begin from what is more knowable to us (Physics I.1).`);

    // Syllogism scaffold from "X because Y".
    let syllogism = null;
    const m = text.match(/([^.!?]{6,}?)\s*,?\s*\b(because|since)\b\s+([^.!?]{4,})/i);
    if (m){
      strengths.push(`You gave a reason. Below, your reason is laid out as a syllogism so you can see the hidden premise it relies on.`);
      syllogism = { conclusion: clip(m[1].trim().replace(/^(and|but|so|i think|i believe|maybe|perhaps|probably)\s+/i,''),140), minor: clip(m[3].trim(),140) };
    }

    if (!notes.length) notes.push({label:`Test it with a counterexample`, quote: clip(sentences(text)[0]),
      text:`Your answer holds together on its own terms, so Socrates would test it from outside. Take the first probe below and see if your answer survives it.`});

    return { notes: notes.slice(0,4), strengths: strengths.slice(0,3), syllogism, words: words.length };
  };

  /* Compare first and refined answers. */
  window.compareAnswers = function(a1, a2){
    const out = [];
    const w1 = a1.trim().split(/\s+/).length, w2 = a2.trim().split(/\s+/).length;
    if (DEFN.test(a2) && !DEFN.test(a1)) out.push(`You now state what the thing is: a definition, not just a verdict.`);
    if (BECAUSE.test(a2) && !BECAUSE.test(a1)) out.push(`You added a reason. Your opinion is now tied down (Meno 98a).`);
    if (RELATIVE.test(a1) && !RELATIVE.test(a2)) out.push(`You dropped the relativist framing in favor of a claim about what is.`);
    if (EXAMPLE.test(a2) || /\b(observe|notice|see|experience)\b/i.test(a2)) out.push(`You ground the answer in something observed.`);
    if (/\b(unless|except|in the same respect|qualif|only if|insofar)\b/i.test(a2)) out.push(`You added a qualifier, which is how definitions survive counterexamples.`);
    if (/\b(genus|kind of|type of|a form of)\b/i.test(a2)) out.push(`You placed it in a wider kind (genus). Now make sure the difference is clear.`);
    if (w2 > w1*1.3 && w2-w1>8) out.push(`You went from ${w1} to ${w2} words. More of your thinking is on the page.`);
    if (!out.length) out.push(`Your refined answer stands close to your first. That's fine if it survived the probes. Holding a view after testing it is different from holding it untested.`);
    return out;
  };
})();
