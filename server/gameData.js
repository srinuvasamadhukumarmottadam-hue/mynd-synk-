export const MIND_MATCH_QUESTIONS = [
  {
    id: 'mm1',
    prompt: {
      en: 'Ideal weekend plan with a friend?',
      te: 'స్నేహితుడితో ఆదర్శవంతమైన వారాంతపు ప్లాన్?',
    },
    options: [
      { en: 'Night drive & music', te: 'నైట్ డ్రైవ్ & సంగీతం' },
      { en: 'Café & deep chat', te: 'కేఫ్ & లోతైన మాటలు' },
      { en: 'Game night marathon', te: 'గేమ్ నైట్ మారథాన్' },
      { en: 'Explore a new place', te: 'కొత్త ప్రదేశం అన్వేషణ' },
    ],
  },
  {
    id: 'mm2',
    prompt: {
      en: 'First thing noticed when meeting someone?',
      te: 'ఎవరినైనా కలిసినప్పుడు ముందుగా గమనించేది?',
    },
    options: [
      { en: 'Their smile & warmth', te: 'వారి చిరునవ్వు & ఆత్మీయత' },
      { en: 'Sense of humor', te: 'హాస్య చతురత' },
      { en: 'How they listen', te: 'వారు వినే విధానం' },
      { en: 'Energy & curiosity', te: 'శక్తి & కుతూహలం' },
    ],
  },
  {
    id: 'mm3',
    prompt: {
      en: 'Pick a movie night genre:',
      te: 'మూవీ నైట్ కోసం ఒక శైలి ఎంచుకోండి:',
    },
    options: [
      { en: 'Sci-fi / Mind-bender', te: 'సై-ఫై / ఆలోచింపజేసేవి' },
      { en: 'Feel-good comedy', te: 'మంచి కామెడీ' },
      { en: 'Mystery thriller', te: 'మిస్టరీ థ్రిల్లర్' },
      { en: 'Heartwarming drama', te: 'హృదయాన్ని హత్తుకునే డ్రామా' },
    ],
  },
  {
    id: 'mm4',
    prompt: {
      en: 'When stuck on a puzzle, your move is:',
      te: 'పజిల్‌లో ఆగిపోయినప్పుడు మీ అడుగు:',
    },
    options: [
      { en: 'Brainstorm out loud', te: 'బయటకు చర్చించడం' },
      { en: 'Take a quiet pause', te: 'నిశ్శబ్దంగా ఆలోచించడం' },
      { en: 'Try bold guesses', te: 'ధైర్యంగా ఊహించడం' },
      { en: 'Team up with hints', te: 'సూచనలతో కలిసి చేయడం' },
    ],
  },
  {
    id: 'mm5',
    prompt: {
      en: 'Go-to comfort sip:',
      te: 'ఇష్టమైన రిఫ్రెష్‌మెంట్:',
    },
    options: [
      { en: 'Strong coffee', te: 'స్ట్రాంగ్ కాఫీ' },
      { en: 'Masala chai', te: 'మసాలా ఛాయ్' },
      { en: 'Iced drink / smoothie', te: 'కూల్ డ్రింక్ / స్మూతీ' },
      { en: 'Just cool water', te: 'చల్లని నీళ్లు' },
    ],
  },
];

export const MEMORY_SYMBOLS = [
  { id: 'brain', emoji: '🧠', label: { en: 'Mind', te: 'మనసు' } },
  { id: 'heart', emoji: '💖', label: { en: 'Synk', te: 'సింక్' } },
  { id: 'rocket', emoji: '🚀', label: { en: 'Launch', te: 'లాంచ్' } },
  { id: 'music', emoji: '🎧', label: { en: 'Beats', te: 'సంగీతం' } },
  { id: 'bolt', emoji: '⚡', label: { en: 'Spark', te: 'మెరుపు' } },
  { id: 'star', emoji: '🌟', label: { en: 'Star', te: 'నక్షత్రం' } },
];

export function createShuffledMemoryDeck() {
  const doubled = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS].map((item, idx) => ({
    uid: `c${idx}`,
    symbolId: item.id,
    emoji: item.emoji,
  }));
  for (let i = doubled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export function badgeForScore(pct) {
  if (pct >= 80) {
    return { id: 'soul-wave', emoji: '💎', en: 'Same Wavelength', te: 'ఒకే తరంగం' };
  }
  if (pct >= 60) {
    return { id: 'mind-duo', emoji: '⚡', en: 'Electric Duo', te: 'ఎలక్ట్రిక్ జోడీ' };
  }
  if (pct >= 40) {
    return { id: 'curious-pair', emoji: '🌟', en: 'Curious Sparks', te: 'కుతూహల మెరుపులు' };
  }
  return { id: 'opposites', emoji: '🎨', en: 'Unique Minds', te: 'భిన్న ఆలోచనలు' };
}
