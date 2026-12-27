export interface Bilingual {
  en: string;
  te: string;
}

export interface AvatarConfig {
  skin: string;
  hair: string;
  shirt: string;
  aura: string;
  accessory: 'none' | 'glasses' | 'headphones' | 'halo' | 'crown';
  mood: 'happy' | 'curious' | 'excited' | 'calm';
}

export interface FriendProfile {
  id: string;
  name: Bilingual;
  bio: Bilingual;
  interests: string[];
  languages: ('en' | 'te' | 'hi')[];
  avatar: AvatarConfig;
  online: boolean;
  level: number;
}

export interface ChatMessage {
  id: string;
  peerId: string;
  from: 'you' | 'peer' | 'ai';
  text: string;
  time: string;
  reaction?: string;
}

export interface AppNotification {
  id: string;
  title: Bilingual;
  body: Bilingual;
  read: boolean;
  time: Bilingual;
}

export const AVATAR_SKINS = ['#F6D2B8', '#E9B490', '#D4946A', '#B5734E', '#8D5538'];
export const AVATAR_HAIR = ['#1B1E38', '#4A2B1D', '#7C3AED', '#EC4899', '#0EA5E9'];
export const AVATAR_SHIRTS = ['#147DFF', '#9B5CFF', '#FF5CA8', '#10B981', '#F59E0B'];
export const AVATAR_AURAS = ['#38BDF8', '#D946EF', '#9B5CFF', '#34D399', '#FACC15'];

export const INTEREST_OPTIONS: { id: string; label: Bilingual }[] = [
  { id: 'music', label: { en: 'Music', te: 'సంగీతం' } },
  { id: 'games', label: { en: '3D Games', te: '3D గేమ్స్' } },
  { id: 'space', label: { en: 'Space', te: 'అంతరిక్షం' } },
  { id: 'movies', label: { en: 'Movies', te: 'సినిమాలు' } },
  { id: 'art', label: { en: 'Art & Design', te: 'కళ & డిజైన్' } },
  { id: 'coffee', label: { en: 'Coffee', te: 'కాఫీ' } },
  { id: 'tech', label: { en: 'Tech', te: 'సాంకేతికత' } },
  { id: 'travel', label: { en: 'Travel', te: 'ప్రయాణం' } },
  { id: 'books', label: { en: 'Books', te: 'పుస్తకాలు' } },
  { id: 'sports', label: { en: 'Sports', te: 'క్రీడలు' } },
];

export const DEFAULT_USER_AVATAR: AvatarConfig = {
  skin: '#E9B490',
  hair: '#1B1E38',
  shirt: '#147DFF',
  aura: '#38BDF8',
  accessory: 'headphones',
  mood: 'happy',
};

export const DEMO_FRIENDS: FriendProfile[] = [
  {
    id: 'nova',
    name: { en: 'Nova', te: 'నోవా' },
    bio: {
      en: 'Collecting starry playlists & playful mind puzzles.',
      te: 'నక్షత్రాల ప్లేలిస్ట్‌లు & సరదా మైండ్ పజిల్స్ సేకరిస్తున్నాను.',
    },
    interests: ['music', 'space', 'art', 'games'],
    languages: ['en', 'te'],
    avatar: { skin: '#F6D2B8', hair: '#7C3AED', shirt: '#FF5CA8', aura: '#D946EF', accessory: 'halo', mood: 'excited' },
    online: true,
    level: 5,
  },
  {
    id: 'kai',
    name: { en: 'Kai', te: 'కై' },
    bio: {
      en: 'Coffee chats, quick trivia & late-night tech ideas.',
      te: 'కాఫీ మాటలు, త్వరిత క్విజ్ & రాత్రి టెక్ ఆలోచనలు.',
    },
    interests: ['coffee', 'tech', 'games', 'movies'],
    languages: ['en', 'hi'],
    avatar: { skin: '#D4946A', hair: '#1B1E38', shirt: '#147DFF', aura: '#38BDF8', accessory: 'glasses', mood: 'curious' },
    online: true,
    level: 4,
  },
  {
    id: 'mira',
    name: { en: 'Mira', te: 'మీరా' },
    bio: {
      en: 'Sketching worlds and swapping good book recs.',
      te: 'చిత్రాలు గీయడం & మంచి పుస్తకాలు పంచుకోవడం.',
    },
    interests: ['art', 'books', 'music', 'travel'],
    languages: ['te', 'en'],
    avatar: { skin: '#E9B490', hair: '#EC4899', shirt: '#9B5CFF', aura: '#FF5CA8', accessory: 'headphones', mood: 'happy' },
    online: true,
    level: 6,
  },
  {
    id: 'jo',
    name: { en: 'Jo', te: 'జో' },
    bio: {
      en: 'Team challenges, road trips & cosmic curiosity.',
      te: 'టీమ్ సవాళ్లు, రోడ్ ట్రిప్స్ & అంతరిక్ష కుతూహలం.',
    },
    interests: ['space', 'travel', 'sports', 'tech'],
    languages: ['en', 'te'],
    avatar: { skin: '#B5734E', hair: '#4A2B1D', shirt: '#10B981', aura: '#34D399', accessory: 'crown', mood: 'calm' },
    online: false,
    level: 3,
  },
  {
    id: 'ari',
    name: { en: 'Ari', te: 'ఆరి' },
    bio: {
      en: 'Always up for Emotion Match & co-op games!',
      te: 'ఎమోషన్ మ్యాచ్ & కో-ఆప్ గేమ్స్ కోసం ఎప్పుడూ సిద్ధం!',
    },
    interests: ['games', 'sports', 'movies', 'coffee'],
    languages: ['te', 'en', 'hi'],
    avatar: { skin: '#E9B490', hair: '#0EA5E9', shirt: '#F59E0B', aura: '#FACC15', accessory: 'glasses', mood: 'excited' },
    online: true,
    level: 4,
  },
];

export const LIVE_ROOMS = [
  {
    id: 'telugu-chill',
    title: { en: 'Telugu Tech & Curiosity', te: 'తెలుగు టెక్ & కుతూహలం' },
    topic: { en: 'Fun weekend ideas & gadgets', te: 'వారాంతపు సరదా ఆలోచనలు & గ్యాడ్జెట్లు' },
    listeners: 58,
    color: '#147DFF',
  },
  {
    id: 'mind-night',
    title: { en: 'Late-Night Mind Synk', te: 'రాత్రి మైండ్ సింక్' },
    topic: { en: 'Deep prompts & chill music', te: 'లోతైన ప్రశ్నలు & ప్రశాంత సంగీతం' },
    listeners: 41,
    color: '#D946EF',
  },
  {
    id: 'game-squad',
    title: { en: 'Puzzle Squad Voice Room', te: 'పజిల్ స్క్వాడ్ వాయిస్ రూమ్' },
    topic: { en: 'Co-op brain battles tonight', te: 'ఈ రాత్రి కో-ఆప్ బ్రెయిన్ బ్యాటిల్స్' },
    listeners: 33,
    color: '#34D399',
  },
];

export const ARENA_QUESTIONS: {
  id: string;
  prompt: Bilingual;
  options: Bilingual[];
  friendPick: number;
}[] = [
  {
    id: 'q1',
    prompt: {
      en: 'Ideal free evening with a friend?',
      te: 'స్నేహితుడితో ఆదర్శవంతమైన ఖాళీ సాయంత్రం?',
    },
    options: [
      { en: 'Co-op games', te: 'కలిసి గేమ్స్ ఆడటం' },
      { en: 'Music & coffee', te: 'సంగీతం & కాఫీ' },
      { en: 'Stargazing walk', te: 'నక్షత్రాల కింద నడక' },
    ],
    friendPick: 1,
  },
  {
    id: 'q2',
    prompt: {
      en: 'When starting a creative idea, you...',
      te: 'కొత్త సృజనాత్మక ఆలోచన మొదలుపెట్టినప్పుడు...',
    },
    options: [
      { en: 'Jump right in', te: 'వెంటనే మొదలుపెడతాను' },
      { en: 'Sketch a quick plan', te: 'చిన్న ప్లాన్ వేస్తాను' },
      { en: 'Ask a friend’s take', te: 'స్నేహితుడి సలహా అడుగుతాను' },
    ],
    friendPick: 0,
  },
  {
    id: 'q3',
    prompt: {
      en: 'Pick a quick superpower for today:',
      te: 'ఈరోజు కోసం ఒక సూపర్ పవర్ ఎంచుకోండి:',
    },
    options: [
      { en: 'Speak every language', te: 'అన్ని భాషలు మాట్లాడటం' },
      { en: 'Instant teleport', te: 'తక్షణ ప్రయాణం' },
      { en: 'Pause time', te: 'సమయాన్ని ఆపడం' },
    ],
    friendPick: 0,
  },
];

export const EMOTION_CARDS = [
  { emoji: '😄', answer: 0, options: [{ en: 'Joyful', te: 'ఆనందంగా' }, { en: 'Tired', te: 'అలసటగా' }, { en: 'Wary', te: 'జాగ్రత్తగా' }] },
  { emoji: '🤔', answer: 1, options: [{ en: 'Angry', te: 'కోపంగా' }, { en: 'Curious', te: 'కుతూహలంగా' }, { en: 'Sleepy', te: 'నిద్రగా' }] },
  { emoji: '😮', answer: 2, options: [{ en: 'Bored', te: 'విసుగ్గా' }, { en: 'Calm', te: 'ప్రశాంతంగా' }, { en: 'Surprised', te: 'ఆశ్చర్యంగా' }] },
];

export const MEMORY_SYMBOLS = ['🚀', '🎧', '🌟', '🧠'];

export const ACHIEVEMENTS = [
  { id: 'first-synk', emoji: '🧠', title: { en: 'First Synk', te: 'మొదటి సింక్' }, desc: { en: 'Play a round in the Arena', te: 'ఎరీనాలో ఒక రౌండ్ ఆడండి' } },
  { id: 'social-spark', emoji: '💬', title: { en: 'Social Spark', te: 'సోషల్ స్పార్క్' }, desc: { en: 'Send a message to a friend', te: 'స్నేహితుడికి సందేశం పంపండి' } },
  { id: 'polyglot', emoji: '🌐', title: { en: 'Bilingual Mind', te: 'ద్విభాషా మనసు' }, desc: { en: 'Switch between EN & తెలుగు', te: 'EN & తెలుగు మధ్య మారండి' } },
  { id: 'ai-buddy', emoji: '✨', title: { en: 'Starter Pro', te: 'సంభాషణ నిపుణుడు' }, desc: { en: 'Use the AI Friendship Assistant', te: 'AI స్నేహ సహాయకుడిని వాడండి' } },
];

export const AI_STARTERS: Bilingual[] = [
  {
    en: 'What song instantly puts you in a good mood?',
    te: 'ఏ పాట మిమ్మల్ని వెంటనే మంచి మూడ్‌లోకి తీసుకెళ్తుంది?',
  },
  {
    en: 'If we teamed up for a puzzle game right now, what role would you pick?',
    te: 'ఇప్పుడే మనం కలిసి పజిల్ గేమ్ ఆడితే, మీరు ఏ పాత్ర ఎంచుకుంటారు?',
  },
  {
    en: 'What is one tiny hobby you want to try this month?',
    te: 'ఈ నెలలో మీరు ప్రయత్నించాలనుకుంటున్న చిన్న అభిరుచి ఏమిటి?',
  },
  {
    en: 'Morning coffee chat or late-night voice room?',
    te: 'ఉదయం కాఫీ మాటలా లేక రాత్రి వాయిస్ రూమా?',
  },
];

export const QUICK_TRANSLATIONS: Record<string, Bilingual> = {
  hello: { en: 'Hey! Great to connect with you.', te: 'హాయ్! మీతో కనెక్ట్ కావడం చాలా బాగుంది.' },
  game: { en: 'Want to play a quick Mind Match round?', te: 'త్వరిత మైండ్ మ్యాచ్ రౌండ్ ఆడదామా?' },
  thanks: { en: 'Thanks for the fun conversation!', te: 'సరదా సంభాషణకు ధన్యవాదాలు!' },
  room: { en: 'Join me in the Live Voice Room when free!', te: 'ఖాళీగా ఉన్నప్పుడు లైవ్ వాయిస్ రూమ్‌లో కలవండి!' },
};

export function computeMatchScore(userInterests: string[], friendInterests: string[]): number {
  if (!userInterests.length || !friendInterests.length) return 62;
  const setA = new Set(userInterests);
  const shared = friendInterests.filter((i) => setA.has(i)).length;
  const union = new Set([...userInterests, ...friendInterests]).size;
  return Math.min(98, Math.max(45, Math.round(45 + (shared / union) * 55)));
}
