const STOP_WORDS = new Set([
  'the','a','an','and','or','to','of','in','on','for','with','is','are','i','my','it','that','this','be','as','at','from','by','we','you','your','our','but','so',
  'మరియు','లేదా','లో','కి','కు','ను','తో','గా','ఉంది','ఉన్నాయి','ఈ','ఆ','ఒక','నా','మీ','నేను','మనం','కానీ','కూడా',
])

const CATEGORY_LABELS = {
  thoughts: { en: 'Thought patterns', te: 'ఆలోచనా విధానం' },
  interests: { en: 'Shared interests', te: 'ఉమ్మడి ఆసక్తులు' },
  personality: { en: 'Personality style', te: 'వ్యక్తిత్వ శైలి' },
  written: { en: 'Written responses', te: 'వ్రాతపూర్వక సమాధానాలు' },
}

export function tokens(value = '') {
  return new Set(String(value).toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter(word => word.length > 2 && !STOP_WORDS.has(word)))
}

export function textSimilarity(left = '', right = '') {
  const a = tokens(left)
  const b = tokens(right)
  if (!a.size || !b.size) return null
  const shared = [...a].filter(word => b.has(word)).length
  return Math.round((shared / new Set([...a, ...b]).size) * 100)
}

export function jaccard(left = [], right = []) {
  const a = new Set(left.map(item => String(item).toLowerCase()))
  const b = new Set(right.map(item => String(item).toLowerCase()))
  if (!a.size || !b.size) return null
  const shared = [...a].filter(item => b.has(item)).length
  return Math.round((shared / new Set([...a, ...b]).size) * 100)
}

export function compareAnswers(playerAnswers = {}, sampleAnswers = {}, questionById = {}) {
  const thoughtScores = []
  const writtenScores = []
  Object.entries(playerAnswers).forEach(([id, value]) => {
    const other = sampleAnswers[id]
    if (other == null || String(value).trim() === '') return
    const kind = questionById[id]?.kind || 'choice'
    const similarity = kind === 'open' || kind === 'scenario'
      ? textSimilarity(value, other)
      : String(value).toLowerCase() === String(other).toLowerCase() ? 100 : textSimilarity(value, other)
    if (similarity == null) return
    if (kind === 'open' || kind === 'scenario') writtenScores.push(similarity)
    else thoughtScores.push(similarity)
  })
  return {
    thoughts: thoughtScores.length ? Math.round(thoughtScores.reduce((sum, score) => sum + score, 0) / thoughtScores.length) : null,
    written: writtenScores.length ? Math.round(writtenScores.reduce((sum, score) => sum + score, 0) / writtenScores.length) : null,
  }
}

export function matchProfile({ answers, sampleAnswers, questionById, interests = [], sampleInterests = [], traits = [], sampleTraits = [], lang = 'te' }) {
  const answerScores = compareAnswers(answers, sampleAnswers, questionById)
  const personality = traits.length === sampleTraits.length && traits.every(value => value != null) && sampleTraits.length
    ? Math.round(100 - traits.reduce((sum, value, index) => sum + Math.abs(Number(value) - Number(sampleTraits[index] ?? value)), 0) / traits.length * 25)
    : null
  const scores = [
    { key: 'thoughts', label: CATEGORY_LABELS.thoughts[lang] || CATEGORY_LABELS.thoughts.en, score: answerScores.thoughts, weight: 40 },
    { key: 'interests', label: CATEGORY_LABELS.interests[lang] || CATEGORY_LABELS.interests.en, score: jaccard(interests, sampleInterests), weight: 25 },
    { key: 'personality', label: CATEGORY_LABELS.personality[lang] || CATEGORY_LABELS.personality.en, score: personality, weight: 20 },
    { key: 'written', label: CATEGORY_LABELS.written[lang] || CATEGORY_LABELS.written.en, score: answerScores.written, weight: 15 },
  ]
  const available = scores.filter(item => item.score != null)
  const totalWeight = available.reduce((sum, item) => sum + item.weight, 0)
  const total = totalWeight ? Math.round(available.reduce((sum, item) => sum + item.score * item.weight, 0) / totalWeight) : 0
  return { total, categories: scores, availableWeight: totalWeight, commonInterests: interests.filter(item => sampleInterests.includes(item)) }
}

const SAMPLE_ANSWERS_BASE = {
  q02: 'Yes',
  q03: 'Future possibilities',
  q05: 'Quiet thinking',
  q07: 'Sometimes',
  q08: 'No',
  q09: 'Instinct',
  q11: 'Explore first',
  q12: 'The mountains',
  q13: 'Usually',
  q14: 'Yes',
  q15: 'A little more thought',
  q17: 'Explore first',
  q18: 'The city',
}

const SAMPLE_OPEN_ANSWERS = {
  en: {
    q01: 'A small unexpected kindness can stay with me all day.',
    q04: 'An honest conversation can shift my perspective.',
    q06: 'I like a gentle instrumental playlist when I focus.',
    q10: 'I would love to spend a weekend near the mountains.',
    q16: 'A creative project with friends sounds like a good afternoon.',
  },
  te: {
    q01: 'చిన్న ఊహించని దయ రోజంతా నా మనసులో ఉంటుంది.',
    q04: 'నిజాయితీ గల సంభాషణ నా దృక్పథాన్ని మార్చగలదు.',
    q06: 'నేను దృష్టి పెట్టేటప్పుడు మృదువైన వాద్య సంగీతం వినడానికి ఇష్టపడతాను.',
    q10: 'కొండల దగ్గర ఒక వారాంతం గడపాలని నాకు ఇష్టం.',
    q16: 'స్నేహితులతో సృజనాత్మక ప్రాజెక్ట్ చేయడం మంచి మధ్యాహ్నంగా అనిపిస్తుంది.',
  },
}

export function getSampleAnswers(lang = 'te') {
  return { ...SAMPLE_ANSWERS_BASE, ...(SAMPLE_OPEN_ANSWERS[lang] || SAMPLE_OPEN_ANSWERS.en) }
}

export const SAMPLE_PROFILE = {
  name: 'Nova',
  nameLabel: { en: 'Nova', te: 'నోవా' },
  interests: ['Live music', 'Design', 'Hiking', 'Indie games', 'Space'],
  traits: [4, 3, 5, 4],
  answers: getSampleAnswers('te'),
}
