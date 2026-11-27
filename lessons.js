/* Tools of thought. Unlocked one per day answered. */
window.LESSONS = [
{id:'laws', title:`The Three Laws of Thought`, sub:`Identity · Non-contradiction · Excluded middle`, src:`Metaphysics IV.3–7`,
 body:[
 `Every argument you'll ever make stands on three principles. Aristotle treated them as the most secure starting points of all, things that can be defended but not proved, because any proof would already rely on them.`,
 `<b>Identity.</b> A thing is what it is. A triangle is a triangle, and courage is courage. To have a nature at all is to be this and not that.`,
 `<b>Non-contradiction.</b> "It is impossible for the same thing to belong and not to belong at the same time to the same thing and in the same respect" (Metaphysics IV.3, 1005b19–20). Notice the qualifiers. A man can be tall compared to a child and short compared to a tree. That's no contradiction, because the respect differs.`,
 `<b>Excluded middle.</b> Of any single claim, either it or its denial is true. There's no middle between contradictories (Metaphysics IV.7, 1011b23–24).`,
 `<b>Use it:</b> when two claims seem to clash, check the qualifiers (when, which part, in what respect, compared to what). Either the clash dissolves, or one of the claims is false.`],
 check:{q:`"The wall is both white and not white." When could this be true without breaking non-contradiction?`,
  o:[`Never, under any circumstances`,`If the wall is white in one part and not white in another`,`If enough people believe both`,`If we feel strongly about each`],
  a:1, why:`Different parts make it a different respect. The law forbids opposites in the same respect, at the same time, of the same thing.`}},

{id:'define', title:`Defining by Genus and Difference`, sub:`Saying what a thing is`, src:`Topics I.5; Euthyphro 6d–e`,
 body:[
 `Socrates never asked for examples. He asked what a thing <i>is</i>. When Euthyphro offers "prosecuting wrongdoers" as piety, Socrates asks for the one form that makes every pious act pious (Euthyphro 6d–e).`,
 `Aristotle made the method precise. A definition is a phrase signifying a thing's essence (Topics I.5, 101b38). First place the thing in its <b>genus</b>, the wider kind it belongs to. Then add its <b>difference</b>, what marks it off from the other members of that kind.`,
 `<b>Example:</b> a <i>triangle</i> is a plane figure (genus) bounded by three straight lines (difference). <i>Courage</i>, on Aristotle's account, is a virtue (genus), the mean concerning fear and confidence (difference).`,
 `<b>Test a definition:</b> Is it too broad, so it lets in things that aren't the thing? Is it too narrow, so it leaves out real cases? Is it circular, using the word to define itself? Does it name the essence, or only something that happens to it?`],
 check:{q:`"A chair is something you can sit on." What's wrong with it as a definition?`,
  o:[`Nothing, it's perfect`,`It is too broad: you can sit on a rock or a step`,`It is too narrow`,`It is circular`],
  a:1, why:`It gives a property, not the difference that marks a chair off within its genus (crafted furniture). Rocks and steps get in.`}},

{id:'syllogism', title:`The Syllogism`, sub:`How a conclusion is earned`, src:`Prior Analytics I.1, I.4`,
 body:[
 `Aristotle defines a syllogism as an argument in which, certain things being laid down, something other than them follows of necessity because they are so (Prior Analytics I.1, 24b18–20).`,
 `The classic form, later called <i>Barbara</i>, goes like this. <b>All</b> M are P. <b>All</b> S are M. Therefore <b>all</b> S are P. Example: All virtues are good habits. Courage is a virtue. So courage is a good habit.`,
 `Two separate questions decide whether an argument is good. <b>Validity</b> asks whether the conclusion really follows from the premises. <b>Truth</b> asks whether the premises are actually so. A valid argument with a false premise proves nothing, and true premises don't help if the conclusion doesn't follow.`,
 `<b>Use it:</b> when you write "X because Y," look for the hidden general premise that links Y to X. Say it out loud. That's usually where the real disagreement lives.`],
 check:{q:`"All dogs are animals. All cats are animals. So all cats are dogs." What's the problem?`,
  o:[`A premise is false`,`The conclusion does not follow: sharing a genus does not make two kinds identical`,`It is circular`,`Nothing`],
  a:1, why:`Both premises are true, yet the form is invalid. The middle term "animal" is never distributed, so it doesn't link cats to dogs.`}},

{id:'fallacies', title:`Spotting Fallacies`, sub:`Arguments that only seem to work`, src:`Sophistical Refutations 4–5`,
 body:[
 `Aristotle's <i>Sophistical Refutations</i> catalogs arguments that look like proofs but aren't. Some depend on language and some don't (ch. 4–5). Here are the ones you'll meet every week.`,
 `<b>Equivocation:</b> one word used in two senses. "The end of a thing is its perfection. Death is the end of life. So death is life's perfection." The word "end" shifts from <i>goal</i> to <i>stop</i>.`,
 `<b>Begging the question:</b> assuming what you set out to prove.`,
 `<b>Accident:</b> applying a general rule to a case where an accidental feature changes things. "Returning what you owe is just" doesn't mean handing weapons back to a madman (Republic I 331c).`,
 `<b>Absolute vs. qualified</b> (later called <i>secundum quid</i>): dropping a qualifier (SE 5, 166b37–167a20). "He is a good thief" doesn't make him good.`,
 `<b>Ad hominem</b> (a later name): attacking the person instead of the argument. Socrates always went after the claim, not the man.`],
 check:{q:`"Feathers are light. What is light cannot be dark. So feathers cannot be dark." Which fallacy?`,
  o:[`Begging the question`,`Equivocation on "light"`,`Ad hominem`,`No fallacy`],
  a:1, why:`"Light" means low in weight in the first premise and bright in the second. One word with two meanings makes two different terms.`}},

{id:'causes', title:`The Four Causes`, sub:`Four ways to answer "why?"`, src:`Physics II.3; Metaphysics V.2`,
 body:[
 `For Aristotle, to know something is to know its causes (Posterior Analytics I.2). He found four kinds of answer to "why?" (Physics II.3, 194b23–195a3).`,
 `<b>Material</b> is what it's made of: the bronze of a statue. <b>Formal</b> is what it is, its form or pattern: the shape of the statue, or the definition. <b>Efficient</b> is what brought it about: the sculptor. <b>Final</b> is what it's for, its end (telos): to honor a hero.`,
 `Modern explanations often stop at material and efficient causes. Socrates complained of the same thing in the Phaedo. His bones and sinews were not <i>why</i> he sat in prison. His judgment that staying was best was the real cause (98c–99b).`,
 `<b>Use it:</b> before you say you understand something, ask all four questions.`],
 check:{q:`For a heart, which answer gives the final cause?`,
  o:[`It is made of muscle tissue`,`It developed from embryonic cells`,`It is for pumping blood through the body`,`It has four chambers`],
  a:2, why:`The final cause is the "for the sake of which." Muscle is material, development is efficient, and the four-chambered structure belongs to its form.`}},

{id:'mean', title:`The Golden Mean`, sub:`Virtue between two vices`, src:`Nicomachean Ethics II.6–9`,
 body:[
 `Aristotle defines moral virtue as a settled state of choosing, lying in a mean relative to us, determined by reason as the person of practical wisdom would determine it (NE II.6, 1106b36–1107a2).`,
 `Each virtue sits between an <b>excess</b> and a <b>deficiency</b>. Courage lies between rashness and cowardice. Generosity lies between prodigality and stinginess. Good temper lies between irascibility and spiritlessness. Truthfulness lies between boastfulness and mock-modesty.`,
 `The mean is <b>not mediocrity</b> or a mathematical midpoint. It's hitting the target: feeling and acting at the right times, about the right things, toward the right people, for the right end, and in the right way (II.6, 1106b21–23).`,
 `And some things have no mean. Murder, theft, and adultery are wrong in themselves, not wrong by degree (II.6, 1107a8–17).`],
 check:{q:`On Aristotle's view, what is the deficiency opposed to courage?`,
  o:[`Rashness`,`Cowardice`,`Temperance`,`Prudence`],
  a:1, why:`Cowardice fears too much and dares too little. Rashness is the excess on the other side.`}},

{id:'dialectic', title:`The Socratic Method`, sub:`Elenchus and dialectic`, src:`Euthyphro; Laches; Theaetetus 149a–151d`,
 body:[
 `Socrates' examination (<i>elenchus</i>) has a recognizable shape. (1) Ask "What is X?" (2) Take the person's answer seriously. (3) Draw out other things they also believe. (4) Show that those beliefs conflict with the answer, often with a counterexample. (5) Revise and try again.`,
 `In the Laches, "courage is standing at your post" fails against soldiers who fight by retreating (191a–c). Each failure sharpens the next definition.`,
 `Socrates calls himself a midwife: he helps others give birth to their own ideas and then tests whether they're sound (Theaetetus 149a–151d). The aim isn't to win but to be glad to be refuted, since being freed from a false belief is the greater good (Gorgias 458a).`,
 `Aristotle's dialectic (Topics I) extends this. Begin from reputable opinions, test them against each other and the facts, and keep what survives.`],
 check:{q:`What is the main purpose of a counterexample in the elenchus?`,
  o:[`To humiliate the other person`,`To show a definition is too broad or too narrow so it can be improved`,`To prove nothing can be known`,`To change the subject`],
  a:1, why:`A counterexample shows exactly where a definition fails, which points to a better one. Socratic perplexity is a beginning, not a dead end.`}},

{id:'truth', title:`Truth as Correspondence`, sub:`What makes a statement true`, src:`Metaphysics IV.7; Categories 12`,
 body:[
 `Aristotle's definition is short: "To say of what is that it is, and of what is not that it is not, is true" (Metaphysics IV.7, 1011b26–27).`,
 `Truth is a relation between what we think or say and what is. The statement "the cup is full" is true because the cup is full, not the other way around. Aristotle makes exactly this point: a thing's being is the cause of the statement's truth, and the statement doesn't cause the thing (Categories 12, 14b14–22).`,
 `This is the heart of realism. Reality is prior, and the mind conforms to it. Our beliefs can be wrong, so they can also be right, and reason can tell which.`,
 `<b>Relativism refutes itself.</b> If "truth is relative" were true for everyone, it would be a non-relative truth. Socrates presses this on Protagoras in the Theaetetus (170e–171c).`],
 check:{q:`On the correspondence view, what makes "Socrates is sitting" true?`,
  o:[`That most people believe it`,`That it is useful to believe`,`That Socrates is in fact sitting`,`That the speaker sincerely means it`],
  a:2, why:`The fact makes the statement true. Belief, usefulness, and sincerity don't.`}},

{id:'line', title:`The Divided Line`, sub:`Degrees of reality and knowing`, src:`Republic VI 509d–511e`,
 body:[
 `Plato asks us to picture a line cut into two unequal parts, the visible and the intelligible, and each part cut again in the same ratio (Republic VI 509d–511e).`,
 `From bottom to top: <b>Images</b>, shadows and reflections, grasped by <i>eikasia</i> (imagining). <b>Visible things</b>, animals and artifacts, grasped by <i>pistis</i> (belief). <b>Mathematical objects</b>, reasoned about from hypotheses with the help of diagrams, by <i>dianoia</i> (thought). <b>The Forms</b>, grasped by <i>noēsis</i> (understanding), which climbs to an unhypothetical first principle, the Good.`,
 `The lesson: there are degrees of clarity, and you can climb them. Seeing a shadow, then the thing that casts it, then the reasons it is so, then the principle behind those reasons is the path from opinion to knowledge.`],
 check:{q:`On the divided line, what kind of thinking reasons from hypotheses using visible diagrams?`,
  o:[`Imagining (eikasia)`,`Belief (pistis)`,`Thought (dianoia), as in geometry`,`Understanding (noēsis)`],
  a:2, why:`Geometers use drawn figures while reasoning about the square itself. Plato calls that thought (dianoia), and it sits below understanding (noēsis).`}},

{id:'cave', title:`The Allegory of the Cave`, sub:`Turning the soul toward the light`, src:`Republic VII 514a–521b`,
 body:[
 `Prisoners are chained from childhood, facing a wall. Behind them a fire casts shadows of objects carried past, and they take the shadows for reality (514a–515c).`,
 `One prisoner is freed. The firelight hurts his eyes. Dragged up into the sun, he is dazzled at first. Then he sees reflections, then things themselves, and finally the sun, the cause of sight and growth (515c–516b). The sun stands for the Form of the Good.`,
 `If he went back down, his eyes would be dim in the dark, the prisoners would laugh at him, and they might even kill anyone who tried to free them (516e–517a). Readers have long heard Socrates' own fate in this.`,
 `Plato's point about education: it isn't putting sight into blind eyes. It's turning the whole soul from becoming toward being (518b–d). Every question you answer here is a small turn.`],
 check:{q:`In Plato's allegory, what does the sun outside the cave represent?`,
  o:[`Political power`,`The Form of the Good`,`Pleasure`,`Public opinion`],
  a:1, why:`Plato ties the sun to the Good (Republic VI 508a–509b; VII 517b–c). The Good makes things intelligible, the way the sun makes them visible.`}}
];
