// Trail's starter prompts, approved Dec 2026. Edit freely: each needs a pillar, a slot and text.
export const PROMPTS = [
  { pillar: 'Counselling path', slot: 'evening', text: 'Who did you help today, even in a small way?' },
  { pillar: 'Counselling path', slot: 'evening', text: 'When did you really listen to someone today? What did you notice?' },
  { pillar: 'Counselling path', slot: 'evening', text: "What's one conversation from today you'd handle differently if it came up again? What would you keep?" },
  { pillar: 'Counselling path', slot: 'evening', text: 'What part of today felt closest to the counselling work you want to do?' },
  { pillar: 'Counselling path', slot: 'evening', text: 'What did a student or athlete teach you about people today?' },
  { pillar: 'Counselling path', slot: 'morning', text: 'Who might need a little extra patience from you today?' },
  { pillar: 'Counselling path', slot: 'morning', text: 'What kind of presence do you want to bring into your room today?' },
  { pillar: 'Teaching and coaching', slot: 'evening', text: 'What moment from school today are you proud of?' },
  { pillar: 'Teaching and coaching', slot: 'evening', text: 'Which student surprised you today, and how?' },
  { pillar: 'Teaching and coaching', slot: 'evening', text: 'What did you learn about how kids handle pressure?' },
  { pillar: 'Teaching and coaching', slot: 'evening', text: "What worked in a lesson today that you'd want to remember?" },
  { pillar: 'Teaching and coaching', slot: 'evening', text: 'What frustrated you at school today? Just name it and set it down.' },
  { pillar: 'Teaching and coaching', slot: 'evening', text: "What's one thing a student said today that stuck with you?" },
  { pillar: 'Teaching and coaching', slot: 'morning', text: 'Which class or practice are you looking forward to today?' },
  { pillar: 'Teaching and coaching', slot: 'morning', text: "What's one small win you'd like to give a student or athlete today?" },
  { pillar: 'Mental performance', slot: 'evening', text: "What was in your control today, and what wasn't?" },
  { pillar: 'Mental performance', slot: 'evening', text: 'When did your mind race ahead today? What brought you back?' },
  { pillar: 'Mental performance', slot: 'evening', text: 'Did you focus on the process or the outcome today? Where?' },
  { pillar: 'Mental performance', slot: 'evening', text: 'Take four box breaths: 4 in, 4 hold, 4 out, 4 hold. How do you feel now?', gentle: true },
  { pillar: 'Mental performance', slot: 'evening', text: 'What got in the way today, and what might it teach you later?' },
  { pillar: 'Mental performance', slot: 'evening', text: 'Where did you see someone handle pressure well this week?' },
  { pillar: 'Mental performance', slot: 'evening', text: 'What did you do today that a mental performance coach would call a good rep?' },
  { pillar: 'Mental performance', slot: 'morning', text: 'Picture one moment later today going well. What does it look like?' },
  { pillar: 'The book', slot: 'evening', text: "Where did you see an athlete's mindset in an everyday person today?" },
  { pillar: 'The book', slot: 'evening', text: 'Where did an athlete struggle with something everyone deals with?' },
  { pillar: 'The book', slot: 'evening', text: "What's one mental skill someone used today without realizing it?" },
  { pillar: 'The book', slot: 'evening', text: 'What would a pitcher in a slump and a stressed teacher have in common?' },
  { pillar: 'The book', slot: 'evening', text: "What's one sentence from today that could end up in a book?" },
  { pillar: 'The book', slot: 'evening', text: 'What did your own anxiety teach you today that could help someone else?' },
  { pillar: 'The book', slot: 'evening', text: "What does performing mean for someone who isn't an athlete?" },
  { pillar: 'The book', slot: 'evening', text: "What's one question you'd ask a Blue Jays player about their mental game?" },
  { pillar: 'Live fully', slot: 'evening', text: "What's one moment from today worth keeping?", gentle: true },
  { pillar: 'Live fully', slot: 'evening', text: 'Who did you enjoy talking to today, and why?', gentle: true },
  { pillar: 'Live fully', slot: 'evening', text: 'What made you laugh today?', gentle: true },
  { pillar: 'Live fully', slot: 'evening', text: 'Where did you feel most like yourself today?', gentle: true },
  { pillar: 'Live fully', slot: 'evening', text: 'What place did you daydream about today?', gentle: true },
  { pillar: 'Live fully', slot: 'evening', text: 'What did you do today just because you enjoy it?', gentle: true },
  { pillar: 'Live fully', slot: 'morning', text: 'What are you looking forward to today?' },
  { pillar: 'Live fully', slot: 'morning', text: "What's one thing you want to notice today?" },
  { pillar: 'Live fully', slot: 'morning', text: 'What would make today feel like enough?' },
];

// Picks today's prompt. The same day and energy always give the same prompt,
// so reopening the app doesn't reshuffle it. A drained evening only gets gentle prompts.
export function pickPrompt(slot, day, energy) {
  let pool = PROMPTS.filter((p) => p.slot === slot);
  if (slot === 'evening' && energy === 'drained') pool = pool.filter((p) => p.gentle);
  const n = Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
  const offset = energy === 'good' ? 7 : energy === 'okay' ? 3 : 0;
  return pool[(n * 7 + offset) % pool.length];
}
