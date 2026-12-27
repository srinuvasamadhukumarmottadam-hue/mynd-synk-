import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Sparkles, useGLTF } from '@react-three/drei'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity, ArrowDownRight, ArrowLeft, ArrowRight, AudioLines, Award, BarChart3, Bell, Blocks, BrainCircuit,
  CalendarDays, Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Compass, Copy,
  Crown, Eye, EyeOff, Flag, Gamepad2, Gift, Globe2, Headphones, Heart, ImagePlus, KeyRound, Layers, LockKeyhole,
  Map, Menu, MessageCircle, Mic, MicOff, MoreHorizontal, Music2, Orbit, PhoneCall,
  Play, Plus, Puzzle, Radio, Search, Send, Settings, Shield, ShieldCheck, Sparkles as SparklesIcon,
  Star, Swords, Target, Trophy, Upload, Users, Video, WandSparkles, X, Zap,
} from 'lucide-react'
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  answerOptions, getInterestLabel, getOptionLabel, interestCatalog,
  normalizeInterestId, questionBank, questionById,
} from './data/questions.js'
import { AVATAR_PRESETS, DEMO_PEOPLE, GIFT_CATALOG } from './data/social.js'
import {
  AvatarCircle, FindFriendsHub, GiftPickerModal, LiveRoomsHub, SynkRadioPage, VirtualGiftsPage,
} from './components/SocialFeatures.jsx'
import { GamingZone } from './pages/GamingZone.jsx'
import { getSampleAnswers, matchProfile, SAMPLE_PROFILE } from './lib/matching.js'
import { LangToggle, useLang } from './lib/i18n.jsx'

const readStore = (key, fallback) => {
  try {
    const saved = localStorage.getItem(`mindsync:${key}`)
    return saved == null ? fallback : JSON.parse(saved)
  } catch { return fallback }
}
function useStoredState(key, fallback) {
  const [value, setValue] = useState(() => readStore(key, fallback))
  const update = next => setValue(current => {
    const result = typeof next === 'function' ? next(current) : next
    try { localStorage.setItem(`mindsync:${key}`, JSON.stringify(result)) } catch { /* storage can be unavailable */ }
    return result
  })
  return [value, update]
}

const normalizePerson = name => (name === 'నోవా' ? 'Nova' : name)

const navGroups = [
  { label: { en: 'Play', te: 'ఆటలు' }, items: [
    ['dashboard', { en: 'Overview', te: 'అవలోకనం' }, Activity],
    ['arena', { en: 'Gaming Zone', te: 'గేమింగ్ జోన్' }, Gamepad2],
    ['mind-test', { en: 'Mind match', te: 'మైండ్ మ్యాచ్' }, BrainCircuit],
    ['rooms', { en: 'Live rooms', te: 'లైవ్ రూమ్స్' }, Users],
    ['radio', { en: 'Synk Radio', te: 'సింక్ రేడియో' }, Radio],
    ['create-room', { en: 'Create room', te: 'రూమ్ సృష్టించండి' }, Plus],
    ['join-room', { en: 'Join room', te: 'రూమ్‌లో చేరండి' }, KeyRound],
    ['games', { en: 'Games', te: 'గేమ్స్' }, Gamepad2],
    ['daily-challenges', { en: 'Daily challenges', te: 'రోజువారీ సవాళ్లు' }, Target],
  ] },
  { label: { en: 'Connect', te: 'అనుసంధానం' }, items: [
    ['friends', { en: 'Find friends', te: 'స్నేహితులను కనుగొనండి' }, Users],
    ['mind-results', { en: 'Smart matching', te: 'స్మార్ట్ మ్యాచింగ్' }, Orbit],
    ['connection-room', { en: 'Connection room', te: 'కనెక్షన్ రూమ్' }, Heart],
    ['live-chat', { en: 'Private chat', te: 'ప్రైవేట్ చాట్' }, MessageCircle],
    ['voice-video', { en: 'Voice & video', te: 'వాయిస్ & వీడియో' }, Video],
    ['gifts', { en: 'Virtual gifts', te: 'వర్చువల్ బహుమతులు' }, Gift],
    ['activities', { en: 'Activities', te: 'కార్యకలాపాలు' }, CalendarDays],
    ['mind-map', { en: 'Mind map', te: 'మైండ్ మ్యాప్' }, Globe2],
  ] },
  { label: { en: 'Discover', te: 'అన్వేషణ' }, items: [
    ['thought-questions', { en: 'Thought questions', te: 'ఆలోచనా ప్రశ్నలు' }, CircleHelp],
    ['interests', { en: 'Interests', te: 'ఆసక్తులు' }, Compass],
    ['personality-quiz', { en: 'Personality quiz', te: 'వ్యక్తిత్వ క్విజ్' }, SparklesIcon],
    ['ai-analysis', { en: 'Mind analysis', te: 'మైండ్ విశ్లేషణ' }, WandSparkles],
    ['leaderboard', { en: 'Leaderboard', te: 'లీడర్‌బోర్డ్' }, Crown],
    ['achievements', { en: 'Achievements', te: 'సాధనలు' }, Award],
  ] },
  { label: { en: 'You', te: 'మీరు' }, items: [
    ['profile', { en: 'User profile', te: 'యూజర్ ప్రొఫైల్' }, Star],
    ['notifications', { en: 'Notifications', te: 'నోటిఫికేషన్లు' }, Bell],
    ['settings', { en: 'Settings', te: 'సెట్టింగ్స్' }, Settings],
    ['privacy', { en: 'Safety centre', te: 'భద్రతా కేంద్రం' }, Shield],
    ['admin', { en: 'Admin studio', te: 'అడ్మిన్ స్టూడియో' }, Blocks],
  ] },
]
const pageTitles = Object.fromEntries(navGroups.flatMap(group => group.items.map(([slug, title]) => [slug, title])))
pageTitles.celebration = { en: 'Match celebration', te: 'మ్యాచ్ వేడుక' }
const sampleQuestions = questionBank.slice(0, 18)

function Button({ children, variant = 'primary', icon: Icon, className = '', onClick, type = 'button', disabled = false }) {
  return <button type={type} className={`button button-${variant} ${className}`} onClick={onClick} disabled={disabled}>{Icon && <Icon size={16} strokeWidth={2.2} />}{children}</button>
}
function Pill({ children, tone = 'default' }) { return <span className={`pill pill-${tone}`}>{children}</span> }
function SectionTitle({ eyebrow, title, subtitle, action }) {
  return <div className="section-title"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
}
function Card({ children, className = '', ...props }) { return <section className={`card ${className}`} {...props}>{children}</section> }
function StatCard({ icon: Icon, label, value, caption, color = 'purple' }) {
  return <Card className="stat-card"><span className={`stat-icon ${color}`}><Icon size={18} /></span><span className="stat-label">{label}</span><strong>{value}</strong><small>{caption}</small></Card>
}
function Brand({ compact = false }) { return <Link className={`brand ${compact ? 'brand-compact' : ''}`} to="/"><span className="brand-mark"><BrainCircuit size={21} /></span><span>Mind<span>Synk</span></span></Link> }

function BrainModel() {
  const { scene } = useGLTF('/assets/brain.glb')
  const group = useRef()
  const model = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse(child => {
      if (child.isMesh) {
        child.material = child.material.clone()
        child.material.color?.set('#f095d8')
        if ('roughness' in child.material) child.material.roughness = 0.34
        if ('metalness' in child.material) child.material.metalness = 0.18
        if ('emissive' in child.material) { child.material.emissive.set('#6f2ee8'); child.material.emissiveIntensity = 0.42 }
      }
    })
    return clone
  }, [scene])
  useFrame(({ clock }) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(clock.elapsedTime * 0.18) * 0.16 + 0.14
      group.current.position.y = Math.sin(clock.elapsedTime * 0.55) * 0.05
    }
  })
  return <group ref={group} position={[0, -0.1, 0]} scale={1.1}><primitive object={model} /></group>
}
function BrainScene({ className = '' }) {
  return <div className={`brain-scene ${className}`}>
    <div className="brain-aura" />
    <Canvas camera={{ position: [0, 0, 4.15], fov: 38 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.35} /><pointLight color="#ff5ca8" intensity={18} position={[2.4, 2.2, 3]} /><pointLight color="#2d9cff" intensity={16} position={[-3, 1.4, 2.5]} /><pointLight color="#9b5cff" intensity={12} position={[0, -2.5, 2]} />
      <Suspense fallback={null}><BrainModel /><Sparkles count={44} scale={[3.3, 2.7, 2.4]} size={2.2} speed={0.24} color="#5cc8ff" /></Suspense>
      <OrbitControls enablePan={false} enableZoom={false} rotateSpeed={0.48} autoRotate autoRotateSpeed={0.35} />
    </Canvas>
    <div className="brain-orbit orbit-a" /><div className="brain-orbit orbit-b" />
  </div>
}

function MindSynkMark({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className="ms-logo-svg" aria-hidden="true">
      <defs>
        <linearGradient id="msBrainGrad" x1="4" y1="8" x2="44" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#35c2ff" />
          <stop offset="50%" stopColor="#9b5cff" />
          <stop offset="100%" stopColor="#ff5ca8" />
        </linearGradient>
      </defs>
      <path d="M23 11c-2-3.5-7.5-3.5-9.5 0-3.5.3-6 3.5-5.5 7-2.8 1.8-3.6 5.6-1.8 8.3-1.2 3.2.5 6.8 3.7 7.8.7 3.6 4.4 5.9 8 4.8 1.6 1.9 4.5 1.9 5.1-.5V11Z" stroke="url(#msBrainGrad)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M25 11c2-3.5 7.5-3.5 9.5 0 3.5.3 6 3.5 5.5 7 2.8 1.8 3.6 5.6 1.8 8.3 1.2 3.2-.5 6.8-3.7 7.8-.7 3.6-4.4 5.9-8 4.8-1.6 1.9-4.5 1.9-5.1-.5V11Z" stroke="url(#msBrainGrad)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14.5 19c2 0 3.2 1.2 3.2 3s-1.5 2.5-3 2.5M14 29c2.5-.5 4.2 1 4.2 3.2M33.5 19c-2 0-3.2 1.2-3.2 3s1.5 2.5 3 2.5M34 29c-2.5-.5-4.2 1-4.2 3.2" stroke="url(#msBrainGrad)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function Landing({ profile }) {
  const { L } = useLang()
  const displayName = profile?.name || L('Explore', 'ప్రొఫైల్')
  const modeCards = [
    {
      key: 'mind',
      tone: 'pink',
      to: '/app/mind-test',
      title: L('Mind Match', 'మైండ్ మ్యాచ్'),
      subtitle: L('Find the same thoughts!', 'ఒకే రకమైన ఆలోచనలను కనుగొనండి!'),
      icon: 'brain',
    },
    {
      key: 'puzzle',
      tone: 'blue',
      to: '/app/games?game=puzzle',
      title: L('Puzzle Synk', 'పజిల్ సింక్'),
      subtitle: L('Solve & Connect!', 'పరిష్కరించండి & కనెక్ట్ అవ్వండి!'),
      icon: 'puzzle',
    },
    {
      key: 'memory',
      tone: 'purple',
      to: '/app/games?game=memory',
      title: L('Memory Synk', 'మెమరీ సింక్'),
      subtitle: L('Remember & Win!', 'గుర్తుంచుకోండి & గెలవండి!'),
      icon: 'memory',
    },
    {
      key: 'quick',
      tone: 'green',
      to: '/app/games?game=quick',
      title: L('Quick Synk', 'క్విక్ సింక్'),
      subtitle: L('Think Fast!', 'వేగంగా ఆలోచించండి!'),
      icon: 'quick',
    },
  ]
  const barItems = [
    { to: '/app/leaderboard', Icon: Trophy, color: 'gold', label: L('Score High', 'అత్యధిక స్కోర్') },
    { to: '/app/rooms', Icon: Users, color: 'violet', label: L('Play Together', 'కలిసి ఆడండి') },
    { to: '/app/achievements', Icon: BarChart3, color: 'cyan', label: L('Track Progress', 'పురోగతి చూడండి') },
    { to: '/app/dashboard', Icon: Star, color: 'gold', label: L('Be a Synk Master', 'సింక్ మాస్టర్ అవ్వండి') },
  ]
  return <main className="ms-landing">
    <div className="ms-bg-wrap" aria-hidden="true">
      <img src="/assets/mindsynk-hero.jpg" alt="" className="ms-hero-img" />
      <div className="ms-hero-vignette" />
      <div className="ms-corner-brain"><BrainCircuit size={140} strokeWidth={1.1} /></div>
      <div className="ms-corner-pad"><Gamepad2 size={126} strokeWidth={1.25} /></div>
    </div>

    <div className="ms-shell">
      <header className="ms-header">
        <Link to="/" className="ms-brand">
          <span className="ms-brand-icon"><MindSynkMark size={40} /></span>
          <span className="ms-brand-text">
            <strong>Mind <span>Synk</span></strong>
            <small>{L('Think • Connect • Win', 'ఆలోచించండి • కలవండి • గెలవండి')}</small>
          </span>
        </Link>
        <div className="ms-header-actions">
          <LangToggle />
          <Link to="/app/profile" className="ms-profile-pill">
            <AvatarCircle avatar={profile?.avatar} name={displayName} size={30} className="ms-profile-avatar-wrap" />
            <span className="ms-profile-name">{displayName}</span>
            <ChevronDown size={15} />
          </Link>
          <Link to="/app/settings" className="ms-icon-btn" aria-label={L('Settings', 'సెట్టింగ్స్')}>
            <Settings size={18} />
          </Link>
        </div>
      </header>

      <section className="ms-hero-stage">
        <div className="ms-script ms-script-left" aria-hidden="true">
          <span>{L('Connect Your Mind...', 'మీ మనసును కలపండి...')}</span>
          <i />
        </div>
        <div className="ms-hero-center">
          <h1 className="ms-hero-title">Mind <span>Synk</span></h1>
          <p className="ms-hero-sub">{L(<>Are you ready to sync<br />your mind?</>, <>మీ మనసును సింక్<br />చేయడానికి సిద్ధమా?</>)}</p>
          <span className="ms-sub-line" aria-hidden="true" />
          <Link to="/app/arena" className="ms-start-btn">
            <span className="ms-play-tri"><Play size={16} fill="currentColor" /></span>
            <span>{L('Start Game', 'ఆట ప్రారంభించండి')}</span>
            <ChevronRight size={19} strokeWidth={2.6} />
          </Link>
        </div>
        <div className="ms-script ms-script-right" aria-hidden="true">
          <span>{L('Find Your Synk...', 'మీ సింక్‌ను కనుగొనండి...')} <Heart size={19} className="ms-script-heart" /></span>
        </div>
      </section>

      <section className="ms-cards-grid" aria-label={L('Game modes', 'గేమ్ మోడ్‌లు')}>
        {modeCards.map(card => (
          <Link to={card.to} key={card.key} className={`ms-mode-card ms-tone-${card.tone}`}>
            <span className="ms-card-icon">
              {card.icon === 'brain' && <BrainCircuit size={38} strokeWidth={1.8} />}
              {card.icon === 'puzzle' && <span className="ms-puzzle-duo"><Puzzle size={29} className="p-blue" /><Puzzle size={25} className="p-gold" /></span>}
              {card.icon === 'memory' && <span className="ms-memory-duo"><Layers size={31} /><Star size={14} fill="currentColor" className="m-star" /></span>}
              {card.icon === 'quick' && <Zap size={38} fill="currentColor" strokeWidth={1.4} />}
            </span>
            <h2>{card.title}</h2>
            <p>{card.subtitle}</p>
            <span className="ms-play-pill">{L('Play Now', 'ఇప్పుడే ఆడండి')} <ArrowRight size={14} /></span>
          </Link>
        ))}
      </section>

      <nav className="ms-bottom-bar" aria-label={L('Highlights', 'ప్రధానాంశాలు')}>
        {barItems.map(({ to, Icon, color, label }) => (
          <Link to={to} key={to} className="ms-bar-item">
            <span className={`ms-bar-icon ms-bar-${color}`}><Icon size={19} strokeWidth={2.1} /></span>
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      <footer className="ms-mini-footer">
        <Link to="/login">{L('Log in', 'లాగిన్')}</Link>
        <span>·</span>
        <Link to="/register">{L('Create account', 'ఖాతా సృష్టించండి')}</Link>
        <span>·</span>
        <Link to="/app/privacy">{L('Privacy & safety', 'గోప్యత & భద్రత')}</Link>
        <span className="ms-footer-note">{L('Local demo · No actual thought reading', 'స్థానిక డెమో · ఆలోచనలను చదవదు')}</span>
      </footer>
    </div>
  </main>
}

function AuthPage({ register = false, setProfile }) {
  const { L } = useLang()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  function submit(event) {
    event.preventDefault()
    const savedName = register && name.trim() ? name.trim() : email.split('@')[0] || L('Alex', 'అలెక్స్')
    setProfile(current => ({ ...current, name: savedName, email }))
    navigate('/app/dashboard')
  }
  return <main className="auth-page">
    <div className="auth-visual">
      <Link to="/" className="auth-back"><ArrowLeft size={16} /> {L('Back to MindSynk', 'MindSynk‌కు తిరిగి వెళ్లండి')}</Link>
      <div className="auth-orb"><BrainScene /></div>
      <div className="auth-visual-copy"><Pill tone="purple">{L('Think. Play. Grow.', 'ఆలోచించండి. ఆడండి. ఎదగండి.')}</Pill><h2>{L(<>People are a<br /><span>beautiful puzzle.</span></>, <>మనుషులు ఒక<br /><span>అందమైన పజిల్.</span></>)}</h2><p>{L('A Smarter You with MindSynk.', 'MindSynk‌తో మరింత తెలివైన మీరు.')}</p></div>
      <div className="auth-micro">{L('LOCAL DEMO · NO LIVE PLAYERS', 'స్థానిక డెమో · లైవ్ ప్లేయర్లు లేరు')}</div>
    </div>
    <div className="auth-form-wrap">
      <div className="auth-form-inner">
        <div className="auth-lang"><LangToggle /></div>
        <Brand compact />
        <div className="auth-title">
          <div className="eyebrow">{register ? L('Create your space', 'మీ స్థలాన్ని సృష్టించండి') : L('Welcome back', 'తిరిగి స్వాగతం')}</div>
          <h1>{register ? L('Join the connection.', 'అనుసంధానంలో చేరండి.') : L('Pick up where you left off.', 'ఆపిన చోటు నుండి కొనసాగించండి.')}</h1>
          <p>{register ? L('A few details and your next shared story can begin.', 'కొన్ని వివరాలు చాలు, మీ తదుపరి ఉమ్మడి కథ మొదలవుతుంది.') : L('Sign in to explore your MindSynk space.', 'మీ MindSynk స్థలాన్ని అన్వేషించడానికి సైన్ ఇన్ చేయండి.')}</p>
        </div>
        <form onSubmit={submit} className="auth-form">
          {register && <label>{L('Your name', 'మీ పేరు')}<input required value={name} onChange={e => setName(e.target.value)} placeholder={L('What should we call you?', 'మిమ్మల్ని ఏమని పిలవాలి?')} /></label>}
          <label>{L('Email address', 'ఈమెయిల్ చిరునామా')}<input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
          <label>{L('Password', 'పాస్‌వర్డ్')}<div className="password-wrap"><input required minLength="6" type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder={L('At least 6 characters', 'కనీసం 6 అక్షరాలు')} /><button type="button" aria-label={show ? L('Hide password', 'పాస్‌వర్డ్ దాచు') : L('Show password', 'పాస్‌వర్డ్ చూపించు')} onClick={() => setShow(!show)}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
          <Button type="submit" className="auth-submit">{register ? L('Create account', 'ఖాతా సృష్టించండి') : L('Continue', 'కొనసాగించండి')} <ArrowRight size={16} /></Button>
        </form>
        <div className="auth-divider"><span />{L('or', 'లేదా')}<span /></div>
        <Button variant="secondary" className="auth-submit" onClick={() => navigate('/app/dashboard')}>{L('Explore as a guest', 'అతిథిగా అన్వేషించండి')}</Button>
        <p className="auth-switch">{register ? L('Already have a space?', 'ఇప్పటికే ఖాతా ఉందా?') : L('New around here?', 'ఇక్కడికి కొత్తా?')} <Link to={register ? '/login' : '/register'}>{register ? L('Log in', 'లాగిన్ చేయండి') : L('Create an account', 'ఖాతా సృష్టించండి')}</Link></p>
        <div className="auth-local-note"><ShieldCheck size={15} /> {L('This preview uses local browser data. No account is sent to a server.', 'ఈ ప్రివ్యూ స్థానిక బ్రౌజర్ డేటాను ఉపయోగిస్తుంది. ఏ ఖాతా సర్వర్‌కు పంపబడదు.')}</div>
      </div>
    </div>
  </main>
}

function AppShell({ children, page, profile, unreadCount = 0 }) {
  const { lang, L } = useLang()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const q = search.toLowerCase()
  const groups = navGroups
    .map(group => ({
      ...group,
      items: group.items.filter(item => `${item[1].en} ${item[1].te} ${group.label.en} ${group.label.te}`.toLowerCase().includes(q)),
    }))
    .filter(group => group.items.length)
  const fallbackName = L('Alex Morgan', 'అలెక్స్ మోర్గన్')
  const displayName = profile.name || fallbackName
  const currentTitle = pageTitles[page]?.[lang] || 'MindSynk'
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-top"><Brand /><button className="close-menu" onClick={() => setMobileOpen(false)} aria-label={L('Close menu', 'మెనూ మూసివేయి')}><X size={18} /></button></div>
      <div className="sidebar-search"><Search size={15} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder={L('Find a space...', 'స్థలాన్ని వెతకండి...')} /></div>
      <div className="sidebar-nav">{groups.map(group => <div className="nav-group" key={group.label.en}><span className="nav-label">{group.label[lang]}</span>{group.items.map(([slug, title, Icon]) => <NavLink key={slug} to={`/app/${slug}`} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={17} strokeWidth={1.9} /><span>{title[lang]}</span>{slug === 'notifications' && unreadCount > 0 && <i className="nav-badge" />}</NavLink>)}</div>)}</div>
      <div className="sidebar-bottom"><div className="demo-status"><span className="demo-led" /><div><b>{L('Demo environment', 'డెమో వాతావరణం')}</b><small>{L('Local mode · no live players', 'స్థానిక మోడ్ · లైవ్ ప్లేయర్లు లేరు')}</small></div><MoreHorizontal size={16} /></div><button className="profile-mini" onClick={() => navigate('/app/profile')}><AvatarCircle avatar={profile.avatar} name={displayName} size={30} /><span><b>{displayName}</b><small>{L('Mind explorer', 'మైండ్ అన్వేషకుడు')}</small></span><ChevronDown size={15} /></button></div>
    </aside>
    <button className={`mobile-scrim ${mobileOpen ? 'visible' : ''}`} aria-label={L('Close navigation', 'నావిగేషన్ మూసివేయి')} onClick={() => setMobileOpen(false)} />
    <div className="app-main">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label={L('Open navigation', 'నావిగేషన్ తెరువు')}><Menu size={20} /></button>
        <div className="breadcrumb"><span>MindSynk</span><ChevronRight size={14} /><b>{currentTitle}</b></div>
        <div className="topbar-actions">
          <LangToggle />
          <span className="connection-mode"><span className="demo-led" /> {L('LOCAL PREVIEW', 'స్థానిక ప్రివ్యూ')}</span>
          <NavLink to="/app/notifications" className="top-icon" aria-label={L('Notifications', 'నోటిఫికేషన్లు')}><Bell size={18} />{unreadCount > 0 && <i />}</NavLink>
          <NavLink to="/app/settings" className="top-icon" aria-label={L('Settings', 'సెట్టింగ్స్')}><Settings size={18} /></NavLink>
          <button className="top-avatar-btn" onClick={() => navigate('/app/profile')} aria-label={L('Profile', 'ప్రొఫైల్')}><AvatarCircle avatar={profile.avatar} name={displayName} size={28} /></button>
        </div>
      </header>
      <main className="page-content"><AnimatePresence mode="wait"><motion.div key={page} className="page-transition" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.2 }}>{children}</motion.div></AnimatePresence></main>
      <footer className="app-footer"><span>{L('MindSynk compares answers you choose to share. It does not read thoughts or measure scientific compatibility.', 'MindSynk మీరు పంచుకోవడానికి ఎంచుకున్న సమాధానాలను మాత్రమే పోల్చుతుంది. ఇది ఆలోచనలను చదవదు లేదా శాస్త్రీయ అనుకూలతను కొలవదు.')}</span><Link to="/app/privacy">{L('Privacy & safety', 'గోప్యత & భద్రత')} <ArrowRight size={12} /></Link></footer>
    </div>
  </div>
}

function Dashboard({ profile, matching, answers, interests, navigate, completedChallenges }) {
  const { L } = useLang()
  const answeredCount = Object.keys(answers).length
  const pct = Math.min(100, Math.round((answeredCount / 18) * 100))
  return <>
    <div className="welcome-row"><div><div className="eyebrow">{L('THINK. PLAY. GROW.', 'ఆలోచించండి. ఆడండి. ఎదగండి.')}</div><h1>{L('Hey', 'హాయ్')} {profile.name || L('Alex', 'అలెక్స్')} <span className="wave">✦</span></h1><p>{L('Know Your Mind • Play • Reflect • Grow', 'మీ మనసును తెలుసుకోండి • ఆడండి • ఆలోచించండి • ఎదగండి')}</p></div><Button variant="secondary" icon={CalendarDays} onClick={() => navigate('/app/daily-challenges')}>{L('Daily challenge', 'రోజువారీ సవాలు')} <span className="button-count">01</span></Button></div>
    <div className="dashboard-hero"><div className="dashboard-hero-copy"><Pill tone="purple"><SparklesIcon size={12} /> {L('YOUR CONNECTION SNAPSHOT', 'మీ కనెక్షన్ చిత్రం')}</Pill><h2>{L(<>Find a little<br />common ground.</>, <>కొంచెం ఉమ్మడి<br />భావాన్ని కనుగొనండి.</>)}</h2><p>{L('Share a few answers and see what kind of wavelength you’re on.', 'కొన్ని సమాధానాలను పంచుకుని మీరు ఏ తరంగంలో ఉన్నారో చూడండి.')}</p><div className="hero-progress"><div><span>{L('Your match profile', 'మీ మ్యాచ్ ప్రొఫైల్')}</span><b>{pct}%</b></div><div className="progress-track"><span style={{ width: `${pct}%` }} /></div><small>{L(`${answeredCount} of 18 starter prompts answered`, `18 ప్రారంభ ప్రశ్నల్లో ${answeredCount} సమాధానాలు ఇవ్వబడ్డాయి`)}</small></div><Button onClick={() => navigate('/app/mind-test')} icon={Zap}>{L('Continue your mind test', 'మైండ్ టెస్ట్ కొనసాగించండి')} <ArrowRight size={15} /></Button></div><div className="dashboard-hero-brain"><BrainScene /><div className="brain-label brain-label-one"><span className="label-pip cyan" /> {L('Shared curiosity', 'ఉమ్మడి కుతూహలం')}</div><div className="brain-label brain-label-two"><span className="label-pip purple" /> {L('Open possibilities', 'తెరిచిన అవకాశాలు')}</div><div className="brain-ring-tag"><Orbit size={13} /> {L('MIND / 01', 'మైండ్ / 01')}</div></div><div className="hero-bottom-note"><span className="hero-bottom-mark"><Activity size={15} /></span><span><b>{L('Designed for real connection', 'నిజమైన అనుసంధానం కోసం రూపొందించబడింది')}</b><small>{L('Every match starts with answers you choose to share.', 'ప్రతి మ్యాచ్ మీరు పంచుకునే సమాధానాలతోనే మొదలవుతుంది.')}</small></span><ArrowDownRight size={16} /></div></div>
    <div className="stat-grid"><StatCard icon={Orbit} label={L('Latest sample match', 'తాజా నమూనా మ్యాచ్')} value={`${matching.total}%`} caption={L('With Nova · demo profile', 'నోవాతో · డెమో ప్రొఫైల్')} color="purple" /><StatCard icon={Heart} label={L('Shared interests', 'ఉమ్మడి ఆసక్తులు')} value={matching.commonInterests.length} caption={L('With Nova · sample profile', 'నోవాతో · నమూనా ప్రొఫైల్')} color="pink" /><StatCard icon={Target} label={L('Challenges done', 'పూర్తి చేసిన సవాళ్లు')} value={`${completedChallenges.length} / 7`} caption={L('This week', 'ఈ వారం')} color="cyan" /><StatCard icon={Zap} label={L('Explorer XP', 'అన్వేషకుడి XP')} value={120 + completedChallenges.length * 20} caption={L('Level 03 · curious mind', 'స్థాయి 03 · కుతూహల మనసు')} color="yellow" /></div>
    <div className="dashboard-lower"><Card className="next-step-card"><div className="card-heading"><div><div className="eyebrow">{L('YOUR NEXT STEP', 'మీ తదుపరి అడుగు')}</div><h3>{L('Make the first move', 'మొదటి అడుగు వేయండి')}</h3></div><span className="heading-icon"><Compass size={18} /></span></div><div className="next-step-list"><button onClick={() => navigate('/app/interests')}><span className="step-num">01</span><span><b>{L('Pick your interests', 'మీ ఆసక్తులను ఎంచుకోండి')}</b><small>{L('Let your people find a starting point', 'మీ వ్యక్తులకు ఒక ప్రారంభ బిందువును ఇవ్వండి')}</small></span><span className="step-state">{interests.length ? <Check size={15} /> : <ChevronRight size={17} />}</span></button><button onClick={() => navigate('/app/personality-quiz')}><span className="step-num">02</span><span><b>{L('Set your social style', 'మీ సామాజిక శైలిని సెట్ చేయండి')}</b><small>{L('Four quick sliders, no labels', 'నాలుగు సులభ స్లైడర్లు, ఎలాంటి లేబుల్స్ లేవు')}</small></span><span className="step-state"><ChevronRight size={17} /></span></button><button onClick={() => navigate('/app/rooms')}><span className="step-num">03</span><span><b>{L('Play a prompt together', 'కలిసి ఒక ప్రశ్న ఆడండి')}</b><small>{L('Room for 2–10 people', '2–10 మందికి రూమ్')}</small></span><span className="step-state"><ChevronRight size={17} /></span></button></div></Card><Card className="featured-room-card"><div className="featured-room-art"><div className="room-stars" /><span className="room-orbit room-orbit-one" /><span className="room-orbit room-orbit-two" /><span className="room-art-center"><Users size={25} /></span><div className="room-art-badge"><span className="demo-led" /> {L('SAMPLE ROOM', 'నమూనా రూమ్')}</div></div><div className="featured-room-copy"><Pill tone="cyan">{L('Prompt room', 'ప్రాంప్ట్ రూమ్')}</Pill><h3>{L('What makes a place feel like home?', 'ఒక ప్రదేశాన్ని ఇల్లులా అనిపించేలా చేసేది ఏమిటి?')}</h3><p>{L('A low-pressure question to see what comes up.', 'ఏమి వస్తుందో చూసేందుకు ఒక సులభమైన ప్రశ్న.')}</p><Button variant="secondary" onClick={() => navigate('/app/games')}>{L('Explore games', 'గేమ్స్ అన్వేషించండి')} <ArrowRight size={14} /></Button></div></Card></div>
  </>
}

function QuestionCard({ question, value, onChange, index }) {
  const { lang, L } = useLang()
  const options = question.options || answerOptions[question.kind]
  const categoryText = question.categoryLabel?.[lang] || question.category
  const promptText = question.promptLabel?.[lang] || question.prompt
  return <Card className="question-card"><div className="question-number">{L('PROMPT', 'ప్రశ్న')} {String(index + 1).padStart(2, '0')} <span>· {categoryText}</span></div><h3>{promptText}</h3>{question.kind === 'open' ? <textarea value={value || ''} onChange={event => onChange(event.target.value)} placeholder={L('Write what comes naturally…', 'సహజంగా అనిపించినది రాయండి…')} rows={3} /> : <div className="choice-row">{options.map(option => { const optVal = typeof option === 'string' ? option : option.value; const optLabel = getOptionLabel(option, lang); return <button key={optVal} className={`choice-option ${value === optVal ? 'selected' : ''}`} onClick={() => onChange(optVal)}><span className="choice-dot">{value === optVal && <i />}</span>{optLabel}</button> })}</div>}<div className="question-note"><LockKeyhole size={13} /> {L('Your answer is only used for this demo comparison.', 'మీ సమాధానం ఈ డెమో పోలికకు మాత్రమే ఉపయోగించబడుతుంది.')}</div></Card>
}

function MindTest({ answers, setAnswers, navigate }) {
  const { L } = useLang()
  const questions = sampleQuestions.slice(0, 6)
  const complete = questions.every(question => answers[question.id])
  return <><SectionTitle eyebrow={L('MIND TEST · 01 / 03', 'మైండ్ టెస్ట్ · 01 / 03')} title={L('A few things on your mind.', 'మీ మనసులో ఉన్న కొన్ని విషయాలు.')} subtitle={L('Answer independently. You’ll see the comparison after you finish.', 'స్వతంత్రంగా సమాధానం ఇవ్వండి. పూర్తయ్యాక పోలికను చూడవచ్చు.')} action={<Pill tone="green"><span className="live-dot" /> {L('6 prompts · about 2 min', '6 ప్రశ్నలు · సుమారు 2 నిమి')}</Pill>} /><div className="test-layout"><div className="question-stack">{questions.map((question, index) => <QuestionCard key={question.id} question={question} value={answers[question.id]} index={index} onChange={value => setAnswers(current => ({ ...current, [question.id]: value }))} />)}<Card className="test-submit"><span><ShieldCheck size={17} /><b>{L('Answers reveal after you finish', 'పూర్తయ్యాక సమాధానాలు కనిపిస్తాయి')}</b><small>{L('Comparison uses a clearly marked sample profile.', 'పోలిక స్పష్టంగా గుర్తించిన నమూనా ప్రొఫైల్‌ను ఉపయోగిస్తుంది.')}</small></span><Button onClick={() => navigate('/app/ai-analysis')} disabled={!complete}>{L('See my analysis', 'నా విశ్లేషణ చూడండి')} <ArrowRight size={15} /></Button></Card></div><aside className="test-aside"><Card className="test-progress-card"><span className="aside-symbol"><BrainCircuit size={21} /></span><div className="eyebrow">{L('YOUR PACE', 'మీ వేగం')}</div><h3>{L(<>Answer honestly.<br />There’s no score to beat.</>, <>నిజాయితీగా సమాధానం ఇవ్వండి.<br />ఇక్కడ గెలవాల్సిన స్కోర్ లేదు.</>)}</h3><p>{L('MindSynk is a conversation starter, not a test of who you are.', 'MindSynk సంభాషణ ప్రారంభించేది మాత్రమే, మిమ్మల్ని పరీక్షించేది కాదు.')}</p><div className="step-indicator"><span className="step-active">01</span><i /><span>02</span><i /><span>03</span></div><div className="step-captions"><span>{L('Answer', 'సమాధానం')}</span><span>{L('Compare', 'పోలిక')}</span><span>{L('Connect', 'అనుసంధానం')}</span></div></Card><Card className="aside-tip"><span className="tip-icon"><SparklesIcon size={16} /></span><div><b>{L('Good to know', 'తెలుసుకోవడం మంచిది')}</b><p>{L('Skip anything you don’t want to answer. Unanswered sections are left out of the calculation.', 'సమాధానం ఇవ్వకూడదు అనుకున్నవి దాటేయండి. సమాధానం లేని విభాగాలను లెక్కింపులో కలపము.')}</p></div></Card></aside></div></>
}

function ThoughtQuestions({ answers, setAnswers }) {
  const { lang, L } = useLang()
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const categories = useMemo(() => {
    const seen = new Map()
    questionBank.forEach(q => { if (!seen.has(q.category)) seen.set(q.category, q.categoryLabel) })
    return [['all', { en: 'All prompts', te: 'అన్ని ప్రశ్నలు' }], ...seen.entries()]
  }, [])
  const ql = query.toLowerCase()
  const questions = questionBank.filter(question =>
    (category === 'all' || question.category === category) &&
    `${question.promptLabel.en} ${question.promptLabel.te}`.toLowerCase().includes(ql)
  ).slice(0, 20)
  return <><SectionTitle eyebrow={L('YOUR PROMPT LIBRARY', 'మీ ప్రశ్నల గ్రంథాలయం')} title={L('Follow a thought.', 'ఒక ఆలోచనను అనుసరించండి.')} subtitle={L(`${questionBank.length} prompts across 14 categories. Save only the answers you want to share.`, `14 విభాగాలలో ${questionBank.length} ప్రశ్నలు. మీరు పంచుకోవాలనుకునే సమాధానాలనే సేవ్ చేయండి.`)} /><Card className="library-tools"><div className="search-field"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder={L('Search prompts…', 'ప్రశ్నలను వెతకండి…')} /></div><div className="select-wrap"><select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(([key, label]) => <option key={key} value={key}>{label[lang]}</option>)}</select><ChevronDown size={15} /></div></Card><div className="prompt-library">{questions.map((question, index) => <QuestionCard key={question.id} question={question} index={index} value={answers[question.id]} onChange={value => setAnswers(current => ({ ...current, [question.id]: value }))} />)}</div>{questions.length === 0 && <Card className="empty-state">{L('No prompts found. Try a different phrase or category.', 'ప్రశ్నలు కనుగొనబడలేదు. వేరే పదం లేదా విభాగాన్ని ప్రయత్నించండి.')}</Card>}</>
}

function InterestSelection({ interests, setInterests }) {
  const { lang, L } = useLang()
  const toggle = id => setInterests(current => {
    const normalized = current.map(normalizeInterestId)
    return normalized.includes(id) ? normalized.filter(item => item !== id) : [...normalized, id]
  })
  return <><SectionTitle eyebrow={L('YOUR INTEREST PROFILE', 'మీ ఆసక్తుల ప్రొఫైల్')} title={L('What lights you up?', 'మిమ్మల్ని ఏది ఉత్సాహపరుస్తుంది?')} subtitle={L('Choose as many as you like. These can help start a connection, never define one.', 'మీకు నచ్చినన్ని ఎంచుకోండి. ఇవి కనెక్షన్‌కు ప్రారంభం కావచ్చు, కానీ మిమ్మల్ని నిర్వచించవు.')} action={<Pill tone="purple">{L(`${interests.length} selected`, `${interests.length} ఎంచుకున్నారు`)}</Pill>} /><div className="interest-layout"><Card className="interest-picker"><div className="card-heading"><div><div className="eyebrow">{L('PICK WHAT FEELS LIKE YOU', 'మీలా అనిపించేవి ఎంచుకోండి')}</div><h3>{L('Curiosity comes in many forms.', 'కుతూహలం ఎన్నో రూపాల్లో ఉంటుంది.')}</h3></div><Compass size={18} className="muted-icon" /></div><div className="interest-grid">{interestCatalog.map((item, index) => { const picked = interests.includes(item.id); return <button key={item.id} onClick={() => toggle(item.id)} className={`interest-chip ${picked ? 'picked' : ''}`}><span className="interest-symbol">{['✳','◌','⌁','✧','◈'][index % 5]}</span>{item[lang]}{picked && <Check size={14} />}</button> })}</div><div className="interest-footer"><span><ShieldCheck size={15} /> {L('You can edit or hide interests any time.', 'మీరు ఆసక్తులను ఎప్పుడైనా సవరించవచ్చు లేదా దాచవచ్చు.')}</span><Pill tone="cyan">{interests.length} / 20</Pill></div></Card><Card className="interest-suggest"><div className="suggest-glow"><SparklesIcon size={19} /></div><div className="eyebrow">{L('A LITTLE INSPIRATION', 'చిన్న ప్రేరణ')}</div><h3>{L('Start with what you already love.', 'మీకు ఇప్పటికే ఇష్టమైనవాటితో మొదలుపెట్టండి.')}</h3><p>{L('Someone may connect with you over a favorite album, a new trail, or the joy of figuring something out together.', 'ఇష్టమైన ఆల్బమ్, కొత్త ట్రయల్ లేదా కలిసి ఏదైనా సాధించే ఆనందం ద్వారా ఎవరైనా మీతో కనెక్ట్ కావచ్చు.')}</p><div className="suggest-tags">{[[L('Shared curiosity', 'ఉమ్మడి కుతూహలం')], [L('Room to explore', 'అన్వేషించే స్థలం')], [L('Common ground', 'సాధారణ అంశం')]].map(([item]) => <Pill key={item}>{item}</Pill>)}</div></Card></div></>
}

const traitCopy = [
  { name: { en: 'Social energy', te: 'సామాజిక శక్తి' }, low: { en: 'Quiet recharge', te: 'నిశ్శబ్దంగా రీఛార్జ్' }, high: { en: 'People recharge me', te: 'మనుషులతో రీఛార్జ్' }, hint: { en: 'How do you tend to recharge?', te: 'మీరు సాధారణంగా ఎలా రీఛార్జ్ అవుతారు?' } },
  { name: { en: 'Planning style', te: 'ప్రణాళికా శైలి' }, low: { en: 'Leave it open', te: 'స్వేచ్ఛగా వదిలేయండి' }, high: { en: 'Map it out', te: 'ముందే ప్లాన్ చేయండి' }, hint: { en: 'How do you like to approach plans?', te: 'ప్రణాళికలను మీరు ఎలా చూస్తారు?' } },
  { name: { en: 'New experiences', te: 'కొత్త అనుభవాలు' }, low: { en: 'Familiar feels good', te: 'పరిచయమైనవి బాగుంటాయి' }, high: { en: 'Try something new', te: 'కొత్తవి ప్రయత్నించాలి' }, hint: { en: 'How much do you enjoy novelty?', te: 'కొత్తదనాన్ని ఎంత ఇష్టపడతారు?' } },
  { name: { en: 'Conversation', te: 'సంభాషణ' }, low: { en: 'Listen first', te: 'ముందు వినండి' }, high: { en: 'Think out loud', te: 'బయటకు ఆలోచించండి' }, hint: { en: 'How do you usually join a conversation?', te: 'సంభాషణలో మీరు సాధారణంగా ఎలా కలుస్తారు?' } },
]
function PersonalityQuiz({ traits, setTraits }) {
  const { lang, L } = useLang()
  return <><SectionTitle eyebrow={L('PERSONALITY STYLE · JUST FOR FUN', 'వ్యక్తిత్వ శైలి · సరదా కోసం మాత్రమే')} title={L('How do you like to show up?', 'మీరు ఎలా ప్రవర్తించడానికి ఇష్టపడతారు?')} subtitle={L('There are no types or labels here. Just a few preferences to make matching feel more personal.', 'ఇక్కడ ఎలాంటి టైప్స్ లేదా లేబుల్స్ లేవు. మ్యాచింగ్ మరింత వ్యక్తిగతంగా ఉండటానికి కొన్ని ప్రాధాన్యతలు మాత్రమే.')} /><Card className="personality-card"><div className="personality-intro"><span className="personality-icon"><SparklesIcon size={20} /></span><div><h3>{L('Your style can change with the moment.', 'మీ శైలి సమయాన్ని బట్టి మారవచ్చు.')}</h3><p>{L('Move each slider toward what feels most like you today.', 'ఈరోజు మీకు దగ్గరగా అనిపించే వైపు ప్రతి స్లైడర్‌ను జరపండి.')}</p></div><Pill tone="green">{L('Not a diagnosis', 'ఇది నిర్ధారణ కాదు')}</Pill></div><div className="trait-list">{traitCopy.map((trait, index) => <div className="trait-row" key={trait.name.en}><div className="trait-heading"><span>{trait.name[lang]}</span><small>{trait.hint[lang]}</small></div><div className="trait-slider-line"><span>{trait.low[lang]}</span><input type="range" min="1" max="5" value={traits[index] ?? 3} onChange={event => setTraits(current => current.map((value, idx) => idx === index ? Number(event.target.value) : value))} /><span>{trait.high[lang]}</span></div></div>)}</div><div className="personality-bottom"><span><LockKeyhole size={14} /> {L('Compared after you set all four preferences.', 'నాలుగు ప్రాధాన్యతలను సెట్ చేశాకే పోల్చబడుతుంది.')}</span><Button variant="secondary" onClick={() => setTraits([null, null, null, null])}>{L('Reset preferences', 'ప్రాధాన్యతలను రీసెట్ చేయండి')}</Button></div></Card></>
}

function MatchBreakdown({ matching }) {
  const { L } = useLang()
  const available = matching.categories.filter(item => item.score != null)
  return <div className="breakdown-list">{matching.categories.map(item => <div className={`breakdown-row ${item.score == null ? 'unanswered' : ''}`} key={item.key}><div className="breakdown-top"><span>{item.label}</span>{item.score == null ? <small>{L('Not included · answer more prompts', 'చేర్చబడలేదు · మరిన్ని ప్రశ్నలకు సమాధానం ఇవ్వండి')}</small> : <b>{item.score}%</b>}</div><div className="progress-track"><span style={{ width: `${item.score ?? 0}%` }} /></div><small>{item.weight}% {L('weighting', 'వెయిటింగ్')}{item.score == null ? L(' · weight redistributed across answered categories', ' · సమాధానం ఇచ్చిన విభాగాలపై వెయిట్ పంచబడింది') : L(' · based on submitted answers', ' · ఇచ్చిన సమాధానాల ఆధారంగా')}</small></div>)}<div className="weight-note"><Activity size={14} /> {L(`${matching.availableWeight}% of category weight available · missing categories automatically reweighted`, `${matching.availableWeight}% విభాగ వెయిట్ అందుబాటులో ఉంది · లేని విభాగాలు ఆటోమేటిక్‌గా సర్దుబాటు చేయబడ్డాయి`)}</div>{!available.length && <p>{L('Answer a few prompts to calculate your match.', 'మీ మ్యాచ్‌ను లెక్కించడానికి కొన్ని ప్రశ్నలకు సమాధానం ఇవ్వండి.')}</p>}</div>
}

function Analysis({ matching, navigate }) {
  const { lang, L } = useLang()
  const tags = matching.commonInterests.length ? matching.commonInterests.map(id => getInterestLabel(id, lang)) : [L('Add interests to find overlap', 'సారూప్యతను కనుగొనడానికి ఆసక్తులను జోడించండి')]
  return <><SectionTitle eyebrow={L('LOCAL COMPARISON ENGINE', 'స్థానిక పోలిక ఇంజిన్')} title={L('Here’s how your answers line up.', 'మీ సమాధానాలు ఇలా కలుస్తున్నాయి.')} subtitle={L('A transparent comparison of voluntary answers. No AI service or live player is involved in this preview.', 'స్వచ్ఛంద సమాధానాల పారదర్శక పోలిక. ఈ ప్రివ్యూలో ఏ AI సేవ లేదా లైవ్ ప్లేయర్ పాల్గొనలేదు.')} action={<Pill tone="cyan"><Activity size={12} /> {L('LOCAL ANALYSIS', 'స్థానిక విశ్లేషణ')}</Pill>} /><div className="analysis-hero"><div className="analysis-score-wrap"><div className="analysis-score"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="51" className="score-track" /><circle cx="60" cy="60" r="51" className="score-progress" style={{ strokeDasharray: `${matching.total * 3.2} 320` }} /></svg><strong>{matching.total}<small>%</small></strong><span>{L('similarity', 'సారూప్యత')}</span></div></div><div className="analysis-copy"><Pill tone="purple"><SparklesIcon size={12} /> {L('SAMPLE PROFILE · NOVA', 'నమూనా ప్రొఫైల్ · నోవా')}</Pill><h2>{L(<>Some ideas seem<br />to travel together.</>, <>కొన్ని ఆలోచనలు కలిసి<br />ప్రయాణిస్తున్నాయి.</>)}</h2><p>{L('Your score reflects only the answers and interests currently saved in this browser. It’s a playful conversation starter, not a scientific measure of compatibility or actual thoughts.', 'మీ స్కోర్ ప్రస్తుతం ఈ బ్రౌజర్‌లో సేవ్ చేసిన సమాధానాలు మరియు ఆసక్తులనే చూపుతుంది. ఇది సరదా సంభాషణ ప్రారంభం మాత్రమే, శాస్త్రీయ అనుకూలత లేదా ఆలోచనల కొలమానం కాదు.')}</p><div className="analysis-tags">{tags.map(item => <Pill key={item}>{item}</Pill>)}</div><div className="analysis-actions"><Button onClick={() => navigate('/app/mind-results')}>{L('View match details', 'మ్యాచ్ వివరాలు చూడండి')} <ArrowRight size={15} /></Button><Button variant="secondary" onClick={() => navigate('/app/connection-room')}>{L('Explore sample connection', 'నమూనా కనెక్షన్‌ను అన్వేషించండి')}</Button></div></div></div><div className="analysis-columns"><Card><div className="card-heading"><div><div className="eyebrow">{L('SCORE BREAKDOWN', 'స్కోర్ విభజన')}</div><h3>{L('What makes up the number', 'ఈ సంఖ్య ఎలా వచ్చింది')}</h3></div><Activity size={18} className="muted-icon" /></div><MatchBreakdown matching={matching} /></Card><Card className="formula-card"><div className="eyebrow">{L('THE FORMULA', 'సూత్రం')}</div><h3>{L('Weights are shared across what you answered.', 'మీరు సమాధానం ఇచ్చిన వాటిపై వెయిట్స్ పంచబడతాయి.')}</h3><div className="formula-weights"><div><span>{L('Thought patterns', 'ఆలోచనా విధానం')}</span><b>40%</b></div><div><span>{L('Shared interests', 'ఉమ్మడి ఆసక్తులు')}</span><b>25%</b></div><div><span>{L('Personality style', 'వ్యక్తిత్వ శైలి')}</span><b>20%</b></div><div><span>{L('Written responses', 'వ్రాతపూర్వక సమాధానాలు')}</span><b>15%</b></div></div><div className="formula-foot"><ShieldCheck size={15} /> {L('A score is not a claim about the way two people think.', 'స్కోర్ అనేది ఇద్దరు వ్యక్తుల ఆలోచనా విధానానికి సంబంధించిన దావా కాదు.')}</div></Card></div></>
}

function MindResults({ matching, threshold, navigate }) {
  const { lang, L } = useLang()
  return <><SectionTitle eyebrow={L('MIND MATCH RESULT', 'మైండ్ మ్యాచ్ ఫలితం')} title={L('A shared starting point.', 'ఒక ఉమ్మడి ప్రారంభ బిందువు.')} subtitle={L('Practice comparison with a sample profile. No other player is connected.', 'నమూనా ప్రొఫైల్‌తో ప్రాక్టీస్ పోలిక. ఇతర ప్లేయర్ ఎవరూ కనెక్ట్ కాలేదు.')} action={<Pill tone="purple">{L('PRACTICE MATCH', 'ప్రాక్టీస్ మ్యాచ్')}</Pill>} /><div className="match-result-top"><Card className="match-person-card"><div className="match-person-backdrop" /><div className="person-avatar-wrap"><span className="person-avatar">{L('N', 'నో')}</span></div><div className="match-person-info"><div className="eyebrow">{L('SAMPLE PLAYER', 'నమూనా ప్లేయర్')}</div><h2>{L('Nova', 'నోవా')} <span>✦</span></h2><p>{L('“Collecting tiny moments and big questions.”', '“చిన్న క్షణాలను మరియు పెద్ద ప్రశ్నలను సేకరిస్తున్నాను.”')}</p><div className="match-person-tags">{SAMPLE_PROFILE.interests.slice(0, 3).map(item => <Pill key={item}>{getInterestLabel(item, lang)}</Pill>)}</div></div><div className="big-score"><b>{matching.total}%</b><small>{L('answer overlap', 'సమాధాన సారూప్యత')}</small></div><div className="match-person-actions"><Button onClick={() => navigate('/app/connection-room')} icon={MessageCircle}>{L('Open connection room', 'కనెక్షన్ రూమ్ తెరవండి')}</Button><Button variant="secondary" icon={Heart} onClick={() => navigate('/app/connection-room')}>{L('Request connection', 'కనెక్షన్ అభ్యర్థించండి')}</Button><Button variant="ghost" onClick={() => navigate('/app/celebration')}>{L('Replay match moment', 'మ్యాచ్ క్షణాన్ని మళ్లీ చూడండి')} <SparklesIcon size={14} /></Button></div></Card><Card className="match-threshold"><span className="threshold-icon"><Target size={17} /></span><div className="eyebrow">{L('YOUR MATCH PREFERENCE', 'మీ మ్యాచ్ ప్రాధాన్యత')}</div><h3>{L(`${threshold}% minimum match`, `${threshold}% కనీస మ్యాచ్`)}</h3><p>{L('You’ll be shown sample results at or above your preferred threshold.', 'మీరు ఎంచుకున్న పరిమితికి సమానంగా లేదా అంతకంటే ఎక్కువ ఉన్న నమూనా ఫలితాలు చూపబడతాయి.')}</p><Button variant="ghost" onClick={() => navigate('/app/settings')}>{L('Adjust preference', 'ప్రాధాన్యతను మార్చండి')} <ArrowRight size={14} /></Button></Card></div><div className="result-grid"><Card><div className="card-heading"><div><div className="eyebrow">{L('THE DETAILS', 'వివరాలు')}</div><h3>{L('Where you overlap', 'ఎక్కడ కలుస్తున్నారు')}</h3></div><Orbit size={18} className="muted-icon" /></div><MatchBreakdown matching={matching} /></Card><Card className="shared-card"><div className="card-heading"><div><div className="eyebrow">{L('COMMON GROUND', 'ఉమ్మడి అంశాలు')}</div><h3>{L('Good conversation starters', 'మంచి సంభాషణ ప్రారంభాలు')}</h3></div><MessageCircle size={18} className="muted-icon" /></div>{matching.commonInterests.length ? matching.commonInterests.map((interest, index) => <div className="shared-interest" key={interest}><span className="shared-interest-icon">{['✧','⌁','◈','✳'][index % 4]}</span><span><b>{getInterestLabel(interest, lang)}</b><small>{L('You both added this interest', 'మీరిద్దరూ ఈ ఆసక్తిని జోడించారు')}</small></span><ChevronRight size={15} /></div>) : <p className="empty-copy">{L('Pick a few interests to find a shared starting point.', 'ఉమ్మడి ప్రారంభ బిందువును కనుగొనడానికి కొన్ని ఆసక్తులను ఎంచుకోండి.')}</p>}<div className="different-note"><span><SparklesIcon size={15} /></span><p><b>{L('Different can be interesting.', 'భిన్నంగా ఉండటం ఆసక్తికరంగా ఉంటుంది.')}</b><br />{L('Your answers are independent; difference is part of the conversation.', 'మీ సమాధానాలు స్వతంత్రమైనవి; భేదాలు కూడా సంభాషణలో భాగమే.')}</p></div></Card></div><p className="science-note"><CircleHelp size={14} /> {L('MindSynk compares self-reported answers. This score is not scientific, does not reveal thoughts, and does not promise compatibility.', 'MindSynk స్వయం-సమర్పిత సమాధానాలను పోల్చుతుంది. ఈ స్కోర్ శాస్త్రీయమైనది కాదు, ఆలోచనలను వెల్లడించదు మరియు అనుకూలతకు హామీ ఇవ్వదు.')}</p></>
}

function Lobby({ navigate }) {
  const { L } = useLang()
  const rooms = [
    { id: 'little', title: L('The little things', 'చిన్న చిన్న విషయాలు'), category: L('Warm-up · 5 prompts', 'వార్మ్-అప్ · 5 ప్రశ్నలు'), players: L('Demo room', 'డెమో రూమ్'), icon: SparklesIcon, color: 'lilac' },
    { id: 'big', title: L('Big picture energy', 'పెద్ద ఆలోచనల శక్తి'), category: L('Thoughts · 8 prompts', 'ఆలోచనలు · 8 ప్రశ్నలు'), players: L('Demo room', 'డెమో రూమ్'), icon: Orbit, color: 'blue' },
    { id: 'friendly', title: L('Friendly competition', 'స్నేహపూర్వక పోటీ'), category: L('Mini game · Same Answer', 'మినీ గేమ్ · ఒకే సమాధానం'), players: L('Demo room', 'డెమో రూమ్'), icon: Swords, color: 'orange' },
  ]
  return <><SectionTitle eyebrow={L('MULTIPLAYER LOBBY', 'మల్టీప్లేయర్ లాబీ')} title={L('Find a room to think in.', 'ఆలోచించడానికి ఒక రూమ్ కనుగొనండి.')} subtitle={L('Rooms support 2–10 players. This preview runs locally; real-time multiplayer needs a connected server.', 'రూమ్స్ 2–10 మంది ప్లేయర్లకు మద్దతు ఇస్తాయి. ఈ ప్రివ్యూ స్థానికంగా నడుస్తుంది; లైవ్ మల్టీప్లేయర్‌కు కనెక్ట్ అయిన సర్వర్ అవసరం.')} action={<Button onClick={() => navigate('/app/create-room')} icon={Plus}>{L('Create a room', 'రూమ్ సృష్టించండి')}</Button>} /><div className="lobby-notice"><span className="demo-led" /><div><b>{L('Demo mode is on', 'డెమో మోడ్ ఆన్‌లో ఉంది')}</b><p>{L('Room cards below are examples. They are not live players or active online rooms.', 'కింది రూమ్ కార్డులు ఉదాహరణలు మాత్రమే. ఇవి లైవ్ ప్లేయర్లు లేదా ఆన్‌లైన్ రూమ్స్ కావు.')}</p></div><Button variant="ghost" onClick={() => navigate('/app/join-room')}>{L('Have a code? Join', 'కోడ్ ఉందా? చేరండి')} <ArrowRight size={14} /></Button></div><div className="room-card-grid">{rooms.map((room, index) => <Card className="room-card" key={room.id}><div className={`room-card-art ${room.color}`}><room.icon size={24} /><span>{String(index + 1).padStart(2, '0')}</span><i /><i /><i /></div><div className="room-card-content"><div className="room-category">{room.category}</div><h3>{room.title}</h3><div className="room-card-foot"><span><span className="demo-led" /> {room.players}</span><Button variant="secondary" onClick={() => navigate('/app/create-room')}>{L('Open demo', 'డెమో తెరవండి')} <ArrowRight size={13} /></Button></div></div></Card>)}</div><Card className="lobby-bottom"><div className="lobby-bottom-icon"><Users size={19} /></div><div><b>{L('Bring your own people', 'మీ వ్యక్తులను మీరే తీసుకురండి')}</b><p>{L('Create a private room and share the code with someone you know.', 'ప్రైవేట్ రూమ్ సృష్టించి, ఆ కోడ్‌ను మీకు తెలిసిన వారితో పంచుకోండి.')}</p></div><Button variant="secondary" onClick={() => navigate('/app/create-room')}>{L('Set up private room', 'ప్రైవేట్ రూమ్ ఏర్పాటు చేయండి')}</Button></Card></>
}

function CreateRoom() {
  const { L } = useLang()
  const [roomName, setRoomName] = useState('')
  const [capacity, setCapacity] = useState(4)
  const [privateRoom, setPrivateRoom] = useState(true)
  const [created, setCreated] = useState(null)
  const [copied, setCopied] = useState(false)
  const defaultName = L('A little common ground', 'కొంచెం ఉమ్మడి భావం')
  const shownName = roomName || defaultName
  const create = () => setCreated(Math.random().toString(36).slice(2, 8).toUpperCase())
  const copy = async () => { try { await navigator.clipboard.writeText(created || 'MIND-42'); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch { setCopied(true); setTimeout(() => setCopied(false), 1600) } }
  return <><SectionTitle eyebrow={L('ROOM SETUP', 'రూమ్ సెటప్')} title={L('Set the table.', 'వేదికను సిద్ధం చేయండి.')} subtitle={L('Choose a prompt and invite people you already feel good sharing with.', 'ఒక ప్రశ్నను ఎంచుకుని, పంచుకోవడానికి సౌకర్యంగా ఉండే వారిని ఆహ్వానించండి.')} /><div className="room-builder"><Card className="room-builder-form"><div className="eyebrow">{L('ROOM DETAILS', 'రూమ్ వివరాలు')}</div><label className="form-label">{L('Give your room a name', 'మీ రూమ్‌కు పేరు పెట్టండి')}<input value={roomName} onChange={event => setRoomName(event.target.value)} placeholder={defaultName} maxLength={42} /></label><div className="field-split"><label className="form-label">{L('Room access', 'రూమ్ యాక్సెస్')}<div className="segmented-control"><button className={privateRoom ? 'selected' : ''} onClick={() => setPrivateRoom(true)}><LockKeyhole size={14} /> {L('Private', 'ప్రైవేట్')}</button><button className={!privateRoom ? 'selected' : ''} onClick={() => setPrivateRoom(false)}><Globe2 size={14} /> {L('Public', 'పబ్లిక్')}</button></div></label><label className="form-label">{L('Group size', 'బృంద పరిమాణం')}<select value={capacity} onChange={event => setCapacity(Number(event.target.value))}>{[2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{L(`${n} players max`, `గరిష్టంగా ${n} మంది`)}</option>)}</select></label></div><label className="form-label">{L('Starting prompt', 'ప్రారంభ ప్రశ్న')}<select><option>{L('Curiosity warm-up · 5 questions', 'కుతూహల వార్మ్-అప్ · 5 ప్రశ్నలు')}</option><option>{L('Same Answer Challenge', 'ఒకే సమాధానం ఛాలెంజ్')}</option><option>{L('Personality preferences', 'వ్యక్తిత్వ ప్రాధాన్యతలు')}</option></select></label><div className="room-option"><span className="option-icon"><Mic size={16} /></span><span><b>{L('Voice and video stay off', 'వాయిస్ మరియు వీడియో ఆఫ్‌లో ఉంటాయి')}</b><small>{L('Players can opt in later, together.', 'ప్లేయర్లు తర్వాత కలిసి అంగీకరించి ఆన్ చేసుకోవచ్చు.')}</small></span><span className="toggle-switch" aria-label={L('Voice and video off', 'వాయిస్ మరియు వీడియో ఆఫ్')}><i /></span></div><Button onClick={create} icon={Plus}>{privateRoom ? L('Create private room', 'ప్రైవేట్ రూమ్ సృష్టించండి') : L('Create public room', 'పబ్లిక్ రూమ్ సృష్టించండి')} <ArrowRight size={15} /></Button></Card><div className="room-preview"><div className="room-preview-art"><div className="preview-stars" /><div className="preview-orb"><BrainCircuit size={38} /></div><span className="preview-curve" /><span className="preview-counter">2 — {capacity} {L('PLAYERS', 'ప్లేయర్లు')}</span></div><Card className="room-preview-details"><div className="eyebrow">{L('ROOM PREVIEW', 'రూమ్ ప్రివ్యూ')}</div><h3>{shownName}</h3><p>{L('Curiosity warm-up · 5 questions', 'కుతూహల వార్మ్-అప్ · 5 ప్రశ్నలు')}</p><div className="preview-meta"><span><LockKeyhole size={14} /> {privateRoom ? L('Private invite', 'ప్రైవేట్ ఆహ్వానం') : L('Public room', 'పబ్లిక్ రూమ్')}</span><span><Users size={14} /> {L(`Up to ${capacity}`, `గరిష్టంగా ${capacity}`)}</span></div>{created && <div className="created-code"><div><small>{L('YOUR DEMO ROOM CODE', 'మీ డెమో రూమ్ కోడ్')}</small><b>{created}</b></div><Button variant="secondary" icon={copied ? Check : Copy} onClick={copy}>{copied ? L('Copied', 'కాపీ అయింది') : L('Copy code', 'కోడ్ కాపీ చేయండి')}</Button></div>}<div className="preview-disclaimer"><ShieldCheck size={14} /> {L('The room is stored only in this browser. No one else can join in demo mode.', 'ఈ రూమ్ ఈ బ్రౌజర్‌లో మాత్రమే సేవ్ చేయబడుతుంది. డెమో మోడ్‌లో ఇతరులు చేరలేరు.')}</div></Card></div></div></>
}

function JoinRoom({ navigate }) {
  const { L } = useLang()
  const [code, setCode] = useState('')
  const [joined, setJoined] = useState(false)
  return <><SectionTitle eyebrow={L('JOIN A ROOM', 'రూమ్‌లో చేరండి')} title={L('Got an invite code?', 'ఆహ్వాన కోడ్ ఉందా?')} subtitle={L('Enter a code from someone you trust to open a room preview.', 'రూమ్ ప్రివ్యూను తెరవడానికి మీరు నమ్మే వ్యక్తి నుండి వచ్చిన కోడ్‌ను నమోదు చేయండి.')} /><Card className="join-card"><div className="join-symbol"><KeyRound size={24} /></div><div className="eyebrow">{L('ROOM CODE', 'రూమ్ కోడ్')}</div><h2>{L('Make it a shared moment.', 'ఇది ఒక ఉమ్మడి క్షణంగా మార్చండి.')}</h2><p>{L('Room codes are case-insensitive. Ask your host for the code if you don’t have it yet.', 'రూమ్ కోడ్స్ అక్షరాల పరిమాణంపై ఆధారపడవు. మీ దగ్గర కోడ్ లేకపోతే మీ హోస్ట్‌ను అడగండి.')}</p><label className="code-input-label">{L('Enter code', 'కోడ్ నమోదు చేయండి')}<input value={code} onChange={event => { setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 8)); setJoined(false) }} placeholder={L('e.g. MIND42', 'ఉదా: MIND42')} maxLength={8} /></label><Button className="join-button" disabled={code.length < 4} onClick={() => setJoined(true)}>{L('Preview room', 'రూమ్ ప్రివ్యూ చూడండి')} <ArrowRight size={15} /></Button>{joined && <div className="join-result"><span className="result-check"><Check size={17} /></span><div><b>{L('Demo room preview opened', 'డెమో రూమ్ ప్రివ్యూ తెరవబడింది')}</b><p>{L(`Code ${code} is shown as a local preview. It is not connected to a host or other players.`, `కోడ్ ${code} స్థానిక ప్రివ్యూగా చూపబడింది. ఇది హోస్ట్ లేదా ఇతర ప్లేయర్లకు కనెక్ట్ కాలేదు.`)}</p><Button variant="ghost" onClick={() => navigate('/app/mind-test')}>{L('Try a prompt locally', 'స్థానికంగా ప్రశ్నను ప్రయత్నించండి')} <ArrowRight size={14} /></Button></div></div>}<div className="join-safe"><ShieldCheck size={15} /> {L('Only join rooms shared with you. Never post private codes publicly.', 'మీతో పంచుకున్న రూమ్‌లలో మాత్రమే చేరండి. ప్రైవేట్ కోడ్స్‌ను బహిరంగంగా పోస్ట్ చేయకండి.')}</div></Card></>
}

function Games({ gamesPlayed, setGamesPlayed }) {
  const { L } = useLang()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialGame = searchParams.get('game')
  const validGameIds = ['same', 'word', 'guess', 'memory', 'quick', 'quiz', 'picture', 'puzzle']
  const [activeId, setActiveId] = useState(validGameIds.includes(initialGame) ? initialGame : null)
  const [picked, setPicked] = useState(null)
  const [round, setRound] = useState(1)
  const [counted, setCounted] = useState(false)
  useEffect(() => {
    const param = searchParams.get('game')
    if (param && validGameIds.includes(param)) setActiveId(param)
  }, [searchParams])
  const games = [
    ['same', L('Same Answer Challenge', 'ఒకే సమాధానం ఛాలెంజ్'), L('Guess the answer your match would choose.', 'మీ మ్యాచ్ ఏ సమాధానం ఎంచుకుంటుందో ఊహించండి.'), SparklesIcon, L('3 min', '3 నిమి')],
    ['word', L('Word Association', 'పద అనుబంధం'), L('Build a chain from one shared word.', 'ఒక ఉమ్మడి పదం నుండి గొలుసు కట్టండి.'), MessageCircle, L('2 min', '2 నిమి')],
    ['guess', L('Mind Guessing Game', 'మనసు ఊహించే ఆట'), L('Predict how someone else sees the moment.', 'ఇతరులు ఈ క్షణాన్ని ఎలా చూస్తారో ఊహించండి.'), BrainCircuit, L('4 min', '4 నిమి')],
    ['memory', L('Memory Challenge', 'జ్ఞాపకశక్తి సవాలు'), L('Remember the details you noticed together.', 'కలిసి గమనించిన వివరాలను గుర్తు చేసుకోండి.'), Eye, L('3 min', '3 నిమి')],
    ['quick', L('Quick Decision', 'త్వరిత నిర్ణయం'), L('Choose fast, compare what came naturally.', 'వేగంగా ఎంచుకోండి, సహజంగా వచ్చినదాన్ని పోల్చండి.'), Zap, L('1 min', '1 నిమి')],
    ['quiz', L('Brain Quiz', 'బ్రెయిన్ క్విజ్'), L('Trade answers on a curious little quiz.', 'ఆసక్తికరమైన చిన్న క్విజ్‌పై సమాధానాలు పంచుకోండి.'), CircleHelp, L('5 min', '5 నిమి')],
    ['picture', L('Picture Prediction', 'చిత్ర ఊహ'), L('Imagine what a scene might be hiding.', 'ఒక దృశ్యం ఏమి దాచుకుందో ఊహించండి.'), Eye, L('2 min', '2 నిమి')],
    ['puzzle', L('Team Puzzle', 'టీమ్ పజిల్'), L('Find the missing piece together.', 'కలిసి మిస్ అయిన భాగాన్ని కనుగొనండి.'), Blocks, L('6 min', '6 నిమి')],
  ]
  const active = games.find(g => g[0] === activeId)
  if (active) {
    const [, activeTitle] = active
    const prompts = {
      word: L('First word that comes to mind: “orbit”', 'మొదట మనసులోకి వచ్చే పదం: “కక్ష్య”'),
      quick: L('Choose quickly: a quiet morning or a late-night adventure?', 'వేగంగా ఎంచుకోండి: ప్రశాంత ఉదయమా లేక అర్ధరాత్రి సాహసమా?'),
      memory: L('Which detail do you remember first from a new place?', 'కొత్త ప్రదేశంలో మీకు మొదట గుర్తుండే వివరం ఏది?'),
      puzzle: L('What would you add to help a group get unstuck?', 'ఒక బృందం ఆగిపోయినప్పుడు సహాయపడటానికి మీరు ఏమి జోడిస్తారు?'),
      picture: L('A window lights up in a quiet street. What might be happening?', 'నిశ్శబ్ద వీధిలో ఒక కిటికీ వెలిగింది. అక్కడ ఏమి జరుగుతూ ఉండవచ్చు?'),
      quiz: L('Which planet is known for its rings?', 'వలయాలకు ప్రసిద్ధి చెందిన గ్రహం ఏది?'),
    }
    const promptText = prompts[activeId] || L('Nova is planning a free afternoon. What would they choose?', 'నోవా ఒక ఖాళీ మధ్యాహ్నాన్ని ప్లాన్ చేస్తున్నారు. వారు ఏమి ఎంచుకుంటారు?')
    const choices = activeId === 'quiz'
      ? [['saturn', L('Saturn', 'శని')], ['mars', L('Mars', 'అంగారకుడు')], ['venus', L('Venus', 'శుక్రుడు')]]
      : [['make', L('Make something', 'ఏదైనా తయారు చేయడం')], ['explore', L('Explore somewhere', 'ఎక్కడైనా అన్వేషించడం')], ['talk', L('Talk with a friend', 'స్నేహితుడితో మాట్లాడటం')]]
    return <><button className="back-link" onClick={() => { setActiveId(null); setPicked(null); setCounted(false); setSearchParams({}) }}><ArrowLeft size={15} /> {L('All mini games', 'అన్ని మినీ గేమ్స్')}</button><SectionTitle eyebrow={L(`ROUND ${String(round).padStart(2, '0')} · LOCAL PRACTICE`, `రౌండ్ ${String(round).padStart(2, '0')} · స్థానిక ప్రాక్టీస్`)} title={activeTitle} subtitle={L('Practice mode uses a sample answer. There’s no other player in this room.', 'ప్రాక్టీస్ మోడ్ నమూనా సమాధానాన్ని ఉపయోగిస్తుంది. ఈ రూమ్‌లో ఇతర ప్లేయర్లు లేరు.')} /><Card className="play-panel"><span className="play-game-icon"><Gamepad2 size={23} /></span><Pill tone="cyan">{L('SAMPLE PROFILE · NOVA', 'నమూనా ప్రొఫైల్ · నోవా')}</Pill><h2>{promptText}</h2><div className="play-choices">{choices.map(([key, label], index) => <button key={key} className={`play-choice ${picked === key ? 'picked' : ''}`} onClick={() => { setPicked(key); if (!counted) { setGamesPlayed(current => current + 1); setCounted(true) } }}><span>{String.fromCharCode(65 + index)}</span>{label}</button>)}</div>{picked && <div className="round-feedback"><SparklesIcon size={16} /><span><b>{L('Good choice.', 'మంచి ఎంపిక.')}</b> {L('Nova’s sample answer was “Make something”.', 'నోవా నమూనా సమాధానం “ఏదైనా తయారు చేయడం”.')} {picked === 'make' ? L('You found an overlap!', 'మీరు సారూప్యతను కనుగొన్నారు!') : L('Different answers can lead to a better conversation.', 'భిన్న సమాధానాలు మరింత మంచి సంభాషణకు దారితీస్తాయి.')}</span></div>}<div className="play-panel-footer"><span><ShieldCheck size={14} /> {L('Demo answers are clearly marked', 'డెమో సమాధానాలు స్పష్టంగా గుర్తించబడ్డాయి')}</span><Button variant="secondary" onClick={() => { setRound(round + 1); setPicked(null); setCounted(false) }}>{L('Next round', 'తదుపరి రౌండ్')} <ArrowRight size={14} /></Button></div></Card></>
  }
  return <><SectionTitle eyebrow={L('PLAY TOGETHER', 'కలిసి ఆడండి')} title={L('A game for every wavelength.', 'ప్రతి తరంగానికి ఒక ఆట.')} subtitle={L('All games can be played with a matched friend. Try a local practice round below.', 'అన్ని ఆటలను మ్యాచ్ అయిన స్నేహితుడితో ఆడవచ్చు. కింద స్థానిక ప్రాక్టీస్ రౌండ్ ప్రయత్నించండి.')} action={<Pill tone="cyan"><span className="demo-led" /> {L('Practice mode', 'ప్రాక్టీస్ మోడ్')}</Pill>} /><div className="game-grid">{games.map(([id, title, copy, Icon, time], index) => <Card key={id} className="game-card"><div className={`game-card-top game-tone-${index % 4}`}><span><Icon size={22} /></span><small>{time}</small><i className="game-orb" /><i className="game-orb second" /></div><div className="game-card-info"><div className="eyebrow">{index < 2 ? L('CONNECTION GAME', 'కనెక్షన్ గేమ్') : index < 5 ? L('QUICK PLAY', 'త్వరిత ఆట') : L('GROUP GAME', 'గ్రూప్ గేమ్')}</div><h3>{title}</h3><p>{copy}</p><Button variant="secondary" onClick={() => setActiveId(id)}>{L('Try a round', 'ఒక రౌండ్ ప్రయత్నించండి')} <ArrowRight size={14} /></Button></div></Card>)}</div><p className="science-note"><Users size={14} /> {L('Live synchronized play requires a multiplayer server; demo rounds use sample responses.', 'లైవ్ ఆటలకు మల్టీప్లేయర్ సర్వర్ అవసరం; డెమో రౌండ్లు నమూనా సమాధానాలను ఉపయోగిస్తాయి.')}</p></>
}

function Activities() {
  const { L } = useLang()
  const [invites, setInvites] = useState({})
  const activities = [
    ['photo', L('Public photo walk', 'పబ్లిక్ ఫోటో వాక్'), L('Try a small creative prompt at a busy public spot.', 'రద్దీగా ఉండే బహిరంగ ప్రదేశంలో చిన్న సృజనాత్మక ప్రాంప్ట్ ప్రయత్నించండి.'), Map, L('60–90 min', '60–90 నిమి'), L('Bring a friend. Share locations only if you both choose.', 'స్నేహితుడిని తీసుకురండి. ఇద్దరూ ఎంచుకుంటేనే లొకేషన్ పంచుకోండి.')],
    ['skill', L('Learn a tiny skill', 'చిన్న నైపుణ్యం నేర్చుకోండి'), L('Swap a 15-minute lesson on something you enjoy.', 'మీకు ఇష్టమైన విషయంపై 15 నిమిషాల పాఠాన్ని ఇచ్చిపుచ్చుకోండి.'), WandSparkles, L('15 min', '15 నిమి'), L('Online or in a place you both agree on.', 'ఆన్‌లైన్‌లో లేదా ఇద్దరూ అంగీకరించిన ప్రదేశంలో.')],
    ['game', L('Community game night', 'కమ్యూనిటీ గేమ్ నైట్'), L('Find a local public event or host a group puzzle.', 'స్థానిక పబ్లిక్ ఈవెంట్‌ను కనుగొనండి లేదా గ్రూప్ పజిల్ నిర్వహించండి.'), Gamepad2, L('1–2 hours', '1–2 గంటలు'), L('Group activities can feel more comfortable.', 'గ్రూప్ కార్యకలాపాలు మరింత సౌకర్యంగా అనిపించవచ్చు.')],
    ['quest', L('Creative side quest', 'సృజనాత్మక సైడ్ క్వెస్ట్'), L('Make a tiny collage, playlist, or story together.', 'కలిసి ఒక చిన్న కొలాజ్, ప్లేలిస్ట్ లేదా కథను తయారు చేయండి.'), Music2, L('30 min', '30 నిమి'), L('No need to share personal details.', 'వ్యక్తిగత వివరాలను పంచుకోవాల్సిన అవసరం లేదు.')],
  ]
  return <><SectionTitle eyebrow={L('OPTIONAL OFFLINE IDEAS', 'ఐచ్ఛిక ఆఫ్‌లైన్ ఆలోచనలు')} title={L('Take a connection somewhere.', 'కనెక్షన్‌ను మరో అడుగు ముందుకు తీసుకెళ్లండి.')} subtitle={L('Ideas are suggestions, never automatic invitations. Choose a public setting and make your own safety plan.', 'ఇవి సూచనలు మాత్రమే, ఆటోమేటిక్ ఆహ్వానాలు కావు. బహిరంగ ప్రదేశాన్ని ఎంచుకుని మీ భద్రతా ప్రణాళికను వేసుకోండి.')} action={<Pill tone="green"><ShieldCheck size={12} /> {L('Your choice, always', 'ఎప్పుడూ మీ ఎంపికే')}</Pill>} /><div className="activity-grid">{activities.map(([id, title, copy, Icon, time, note], index) => <Card className="activity-card" key={id}><div className={`activity-art activity-art-${index}`}><Icon size={24} /><span>{L('IDEA', 'ఆలోచన')} / 0{index + 1}</span></div><div className="activity-content"><div className="activity-meta"><span><CalendarDays size={13} /> {time}</span><Pill>{index % 2 ? L('Creative', 'సృజనాత్మకం') : L('Public-friendly', 'పబ్లిక్-ఫ్రెండ్లీ')}</Pill></div><h3>{title}</h3><p>{copy}</p><small className="activity-safety"><Shield size={13} /> {note}</small><Button variant="secondary" onClick={() => setInvites(current => ({ ...current, [id]: !current[id] }))}>{invites[id] ? <><Check size={14} /> {L('Saved for later', 'తర్వాత కోసం సేవ్ చేయబడింది')}</> : <>{L('Save idea', 'ఆలోచన సేవ్ చేయండి')} <ArrowRight size={14} /></>}</Button></div></Card>)}</div><div className="safety-banner"><ShieldCheck size={18} /><div><b>{L('Meet on your terms.', 'మీ నిబంధనల ప్రకారమే కలవండి.')}</b><span>{L('Meet publicly, tell someone you trust, keep your own transport, and leave whenever you want. Precise location is never shared by MindSynk.', 'బహిరంగంగా కలవండి, మీరు నమ్మే వారికి చెప్పండి, మీ స్వంత రవాణా ఉంచుకోండి మరియు ఎప్పుడైనా వెళ్లిపోవచ్చు. ఖచ్చితమైన లొకేషన్‌ను MindSynk ఎప్పుడూ పంచుకోదు.')}</span></div><Link to="/app/privacy">{L('Safety options', 'భద్రతా ఎంపికలు')} <ArrowRight size={13} /></Link></div></>
}

function MindMap() {
  const { L } = useLang()
  const [selectedId, setSelectedId] = useState('you')
  const nodes = [
    ['you', L('You', 'మీరు'), 50, 50, 'main'],
    ['music', L('Music', 'సంగీతం'), 26, 25, 'interest'],
    ['nova', L('Nova', 'నోవా'), 74, 27, 'person'],
    ['design', L('Design', 'డిజైన్'), 82, 68, 'interest'],
    ['hiking', L('Hiking', 'హైకింగ్'), 29, 77, 'interest'],
    ['games', L('Indie games', 'ఇండీ గేమ్స్'), 54, 86, 'interest'],
    ['photo', L('Photography', 'ఫోటోగ్రఫీ'), 10, 52, 'interest'],
  ]
  const selectedNode = nodes.find(n => n[0] === selectedId) || nodes[0]
  return <><SectionTitle eyebrow={L('YOUR SHARED UNIVERSE', 'మీ ఉమ్మడి విశ్వం')} title={L('A little world of common ground.', 'ఉమ్మడి అంశాల చిన్న ప్రపంచం.')} subtitle={L('An illustrative view of your sample profile and selected interests. No global player locations are shown.', 'మీ నమూనా ప్రొఫైల్ మరియు ఎంచుకున్న ఆసక్తుల దృష్టాంత వీక్షణ. ప్రపంచ ప్లేయర్ లొకేషన్లు చూపబడవు.')} action={<Pill tone="cyan"><Globe2 size={12} /> {L('SAMPLE GRAPH', 'నమూనా గ్రాఫ్')}</Pill>} /><Card className="mind-map-card"><div className="mind-map-head"><div><div className="eyebrow">{L('LOCAL CONNECTION MAP', 'స్థానిక కనెక్షన్ మ్యాప్')}</div><h3>{L('Ideas make their own constellations.', 'ఆలోచనలు తమ స్వంత నక్షత్రమండలాలను ఏర్పరుస్తాయి.')}</h3></div><span className="map-legend"><i /> {L('Your profile', 'మీ ప్రొఫైల్')} <i className="legend-interest" /> {L('Interest', 'ఆసక్తి')} <i className="legend-person" /> {L('Sample player', 'నమూనా ప్లేయర్')}</span></div><div className="map-canvas"><div className="map-gridlines" /><svg className="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none">{nodes.slice(1).map(([id, , x, y]) => <line key={id} x1="50" y1="50" x2={x} y2={y} className={id === 'nova' ? 'line-player' : 'line-interest'} style={{ opacity: selectedId === id || selectedId === 'you' ? 0.7 : 0.22 }} />)}<line x1="74" y1="27" x2="82" y2="68" className="line-player" /><line x1="26" y1="25" x2="10" y2="52" className="line-interest" /></svg>{nodes.map(([id, name, x, y, type], idx) => <button key={id} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => setSelectedId(id)} className={`map-node node-${type} ${selectedId === id ? 'node-selected' : ''}`}><span>{type === 'main' ? L('A', 'మీ') : type === 'person' ? L('N', 'నో') : ['♪','✧','⌁','◈','✳'][idx % 5]}</span><small>{name}</small></button>)}<div className="map-center-caption"><Orbit size={14} /> {L('THE COMMON GROUND', 'ఉమ్మడి భూమిక')}</div></div><div className="map-selection"><span className="selection-icon"><SparklesIcon size={15} /></span><span><b>{selectedNode[1]}</b><small>{selectedId === 'nova' ? L('Sample profile · 3 shared interests', 'నమూనా ప్రొఫైల్ · 3 ఉమ్మడి ఆసక్తులు') : selectedId === 'you' ? L('Your profile · visible to you', 'మీ ప్రొఫైల్ · మీకు మాత్రమే కనిపిస్తుంది') : L('Interest on your profile', 'మీ ప్రొఫైల్‌లోని ఆసక్తి')}</small></span><span className="map-selection-note"><ShieldCheck size={13} /> {L('No precise locations', 'ఖచ్చితమైన లొకేషన్లు లేవు')}</span></div></Card></>
}

function Profile({ profile, setProfile, interests, navigate }) {
  const { lang, L } = useLang()
  const [saved, setSaved] = useState(false)
  const fileRef = useRef(null)
  const displayName = profile.name || L('Alex Morgan', 'అలెక్స్ మోర్గన్')
  const onPhotoChange = event => {
    const file = event.target.files?.[0]
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => setProfile(current => ({ ...current, avatar: { photo: String(reader.result) } }))
    reader.readAsDataURL(file)
  }
  return <><SectionTitle eyebrow={L('USER PROFILE', 'యూజర్ ప్రొఫైల్')} title={L('Your story, your say.', 'మీ కథ, మీ మాట.')} subtitle={L('Pick an avatar or upload a profile photo. Only saved locally in this browser.', 'అవతార్ ఎంచుకోండి లేదా ప్రొఫైల్ ఫోటో అప్‌లోడ్ చేయండి. ఈ బ్రౌజర్‌లో మాత్రమే సేవ్ అవుతుంది.')} action={<Pill tone="green"><Eye size={12} /> {L('Preview', 'ప్రివ్యూ')}</Pill>} /><div className="profile-layout"><Card className="profile-editor"><div className="profile-editor-top"><AvatarCircle avatar={profile.avatar} name={displayName} size={58} /><div><Pill tone="purple">{L('LEVEL 03 · CURIOUS MIND', 'స్థాయి 03 · కుతూహల మనసు')}</Pill><h2>{displayName}</h2><p>{L('MindSynk explorer since today', 'ఈరోజు నుండి MindSynk అన్వేషకుడు')}</p></div><Button variant="secondary" icon={Eye} onClick={() => navigate('/app/mind-results')}>{L('Preview match card', 'మ్యాచ్ కార్డు ప్రివ్యూ')}</Button></div><div className="avatar-picker-block"><div className="avatar-picker-head"><div><div className="eyebrow">{L('PROFILE PICTURE & AVATAR', 'ప్రొఫైల్ ఫోటో & అవతార్')}</div><small>{L('Choose a preset or upload your own photo.', 'అవతార్ ఎంచుకోండి లేదా మీ ఫోటో అప్‌లోడ్ చేయండి.')}</small></div><div className="avatar-upload-actions"><input ref={fileRef} type="file" accept="image/*" hidden onChange={onPhotoChange} /><Button variant="secondary" icon={Upload} onClick={() => fileRef.current?.click()}>{L('Upload photo', 'ఫోటో అప్‌లోడ్')}</Button>{profile.avatar?.photo && <Button variant="ghost" onClick={() => setProfile(current => ({ ...current, avatar: { preset: 'violet' } }))}>{L('Remove', 'తొలగించు')}</Button>}</div></div><div className="avatar-preset-row">{AVATAR_PRESETS.map(p => <button type="button" key={p.id} className={`avatar-preset-btn ${profile.avatar?.preset === p.id && !profile.avatar?.photo ? 'active' : ''}`} style={{ background: p.bg }} onClick={() => setProfile(current => ({ ...current, avatar: { preset: p.id } }))} aria-label={p.id}>{p.emoji}</button>)}</div></div><div className="profile-fields"><label className="form-label">{L('Display name', 'ప్రదర్శన పేరు')}<input value={profile.name || ''} onChange={event => setProfile(current => ({ ...current, name: event.target.value }))} placeholder={L('Your name', 'మీ పేరు')} /></label><label className="form-label">{L('A little about you', 'మీ గురించి కొంత')}<textarea rows={4} maxLength={180} value={profile.bio || ''} onChange={event => setProfile(current => ({ ...current, bio: event.target.value }))} placeholder={L('What are you curious about lately?', 'ఈ మధ్య మీరు దేని గురించి కుతూహలంగా ఉన్నారు?')} /></label><label className="form-label">{L('Pronouns', 'సర్వనామాలు')} <select value={profile.pronouns || ''} onChange={event => setProfile(current => ({ ...current, pronouns: event.target.value }))}><option value="">{L('Prefer not to say', 'చెప్పకూడదు అనుకుంటున్నాను')}</option><option value="she / her">{L('she / her', 'ఆమె')}</option><option value="he / him">{L('he / him', 'అతను')}</option><option value="they / them">{L('they / them', 'వారు')}</option><option value="Use my name">{L('Use my name', 'నా పేరునే వాడండి')}</option></select></label></div><div className="profile-interest-preview"><div><div className="eyebrow">{L('INTERESTS YOU’VE CHOSEN', 'మీరు ఎంచుకున్న ఆసక్తులు')}</div><small>{L('These are optional conversation starters.', 'ఇవి ఐచ్ఛిక సంభాషణ ప్రారంభాలు.')}</small></div><div>{interests.length ? interests.slice(0, 4).map(item => <Pill key={item}>{getInterestLabel(item, lang)}</Pill>) : <span className="empty-copy">{L('None selected yet', 'ఇంకా ఏవీ ఎంచుకోలేదు')}</span>}<Button variant="ghost" onClick={() => navigate('/app/interests')}>{L('Edit', 'సవరించండి')} <ArrowRight size={13} /></Button></div></div><div className="profile-save"><span>{saved && <><CheckCircle2 size={15} /> {L('Saved on this device', 'ఈ పరికరంలో సేవ్ అయింది')}</>}</span><Button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2200) }}>{L('Save profile', 'ప్రొఫైల్ సేవ్ చేయండి')}</Button></div></Card><Card className="profile-side"><span className="profile-side-symbol"><ShieldCheck size={19} /></span><div className="eyebrow">{L('YOUR VISIBILITY', 'మీ దృశ్యమానత')}</div><h3>{L('You are in control.', 'నియంత్రణ మీ చేతిలోనే ఉంది.')}</h3><p>{L('Profile details are only stored in this browser preview. Contact details and precise location are never added automatically.', 'ప్రొఫైల్ వివరాలు ఈ బ్రౌజర్ ప్రివ్యూలో మాత్రమే సేవ్ చేయబడతాయి. సంప్రదింపు వివరాలు మరియు ఖచ్చితమైన లొకేషన్ ఎప్పుడూ ఆటోమేటిక్‌గా జోడించబడవు.')}</p><button onClick={() => navigate('/app/privacy')}>{L('Safety centre', 'భద్రతా కేంద్రం')} <ArrowRight size={14} /></button></Card></div></>
}

function ConnectionRoom({ matching, navigate, friends, setFriends, blocked, setBlocked }) {
  const { lang, L } = useLang()
  const [menuOpen, setMenuOpen] = useState(false)
  const [showSafety, setShowSafety] = useState(false)
  const isFriend = friends.map(normalizePerson).includes('Nova')
  const isBlocked = blocked.map(normalizePerson).includes('Nova')
  const commonLabels = matching.commonInterests.map(id => getInterestLabel(id, lang))
  return <><SectionTitle eyebrow={L('CONNECTION ROOM · DEMO', 'కనెక్షన్ రూమ్ · డెమో')} title={L('A shared space, not a promise.', 'ఉమ్మడి స్థలం, హామీ కాదు.')} subtitle={L('This room features a sample player profile. There is no live connection behind it.', 'ఈ రూమ్ నమూనా ప్లేయర్ ప్రొఫైల్‌ను చూపుతుంది. దీని వెనుక లైవ్ కనెక్షన్ లేదు.')} action={<Pill tone="purple"><span className="demo-led" /> {L('SAMPLE PLAYER', 'నమూనా ప్లేయర్')}</Pill>} /><Card className="connection-banner"><span className="connection-avatar">{L('N', 'నో')}</span><div><div className="eyebrow">{L('YOU’RE EXPLORING A MATCH WITH', 'మీరు మ్యాచ్‌ను అన్వేషిస్తున్నారు')}</div><h2>{L('Nova', 'నోవా')} <span>· {matching.total}% {L('answer overlap', 'సమాధాన సారూప్యత')}</span></h2><p>{commonLabels.length ? L(`Both added ${commonLabels.join(', ')} to the sample profile.`, `నమూనా ప్రొఫైల్‌లో ఇద్దరూ ${commonLabels.join(', ')} జోడించారు.`) : L('Both added a few curious answers to the sample profile.', 'నమూనా ప్రొఫైల్‌లో ఇద్దరూ కొన్ని ఆసక్తికర సమాధానాలు జోడించారు.')}</p></div><div className="connection-menu-wrap"><button className="circle-icon-button" onClick={() => setMenuOpen(!menuOpen)}><MoreHorizontal size={19} /></button>{menuOpen && <div className="popup-menu"><button onClick={() => { setShowSafety(true); setMenuOpen(false) }}><Flag size={14} /> {L('Report sample profile', 'నమూనా ప్రొఫైల్‌ను రిపోర్ట్ చేయండి')}</button><button onClick={() => { setBlocked(current => { const norm = current.map(normalizePerson); return norm.includes('Nova') ? norm.filter(n => n !== 'Nova') : [...norm, 'Nova'] }); setMenuOpen(false) }}><Shield size={14} /> {isBlocked ? L('Unblock profile', 'ప్రొఫైల్ అన్‌బ్లాక్ చేయండి') : L('Block profile', 'ప్రొఫైల్ బ్లాక్ చేయండి')}</button></div>}</div></Card>{isBlocked ? <Card className="blocked-state"><Shield size={22} /><h3>{L('Sample profile blocked', 'నమూనా ప్రొఫైల్ బ్లాక్ చేయబడింది')}</h3><p>{L('You can unblock the sample profile from the menu above.', 'పై మెనూ నుండి మీరు నమూనా ప్రొఫైల్‌ను అన్‌బ్లాక్ చేయవచ్చు.')}</p></Card> : <div className="connection-columns"><Card className="connection-main"><div className="connection-intro"><span className="connection-wave"><AudioLines size={22} /></span><div><div className="eyebrow">{L('A GOOD FIRST MESSAGE', 'మంచి మొదటి సందేశం')}</div><h3>{L('Start with something you both chose.', 'మీరిద్దరూ ఎంచుకున్న దానితో మొదలుపెట్టండి.')}</h3></div></div><div className="starter-message"><span className="starter-quote">“</span><div><small>{L('SHARED INTEREST', 'ఉమ్మడి ఆసక్తి')} · {commonLabels[0] || L('CURIOSITY', 'కుతూహలం')}</small><p>{L('What’s something you’ve been wanting to try lately?', 'ఈ మధ్య మీరు ప్రయత్నించాలని అనుకుంటున్న విషయం ఏమిటి?')}</p></div><Button variant="ghost" onClick={() => navigate('/app/live-chat')}>{L('Use this', 'దీన్ని వాడండి')} <ArrowRight size={13} /></Button></div><div className="connection-cta"><Button onClick={() => navigate('/app/live-chat')} icon={MessageCircle}>{L('Open live chat demo', 'లైవ్ చాట్ డెమో తెరవండి')}</Button><Button variant="secondary" onClick={() => setFriends(current => { const norm = current.map(normalizePerson); return norm.includes('Nova') ? norm.filter(name => name !== 'Nova') : [...norm, 'Nova'] })}>{isFriend ? <><Check size={15} /> {L('Friend request sent', 'ఫ్రెండ్ రిక్వెస్ట్ పంపబడింది')}</> : <><Heart size={15} /> {L('Send friend request', 'ఫ్రెండ్ రిక్వెస్ట్ పంపండి')}</>}</Button></div><div className="consent-note"><LockKeyhole size={15} /><span><b>{L('Contact details stay private.', 'సంప్రదింపు వివరాలు ప్రైవేట్‌గా ఉంటాయి.')}</b> {L('Any personal information would need clear, mutual consent.', 'ఏ వ్యక్తిగత సమాచారమైనా స్పష్టమైన, పరస్పర అంగీకారంతోనే పంచుకోవాలి.')}</span></div></Card><Card className="connection-side"><div className="eyebrow">{L('MATCH SNAPSHOT', 'మ్యాచ్ చిత్రం')}</div><div className="connection-score"><b>{matching.total}%</b><small>{L('similarity', 'సారూప్యత')}</small></div><p>{L('Based on answers you voluntarily submitted.', 'మీరు స్వచ్ఛందంగా ఇచ్చిన సమాధానాల ఆధారంగా.')}</p><div className="connection-interest-list">{(commonLabels.length ? commonLabels : [L('Answer more prompts', 'మరిన్ని ప్రశ్నలకు సమాధానం ఇవ్వండి')]).map(item => <span key={item}><span className="interest-bullet" />{item}</span>)}</div><button className="connection-detail-link" onClick={() => navigate('/app/mind-results')}>{L('Full match breakdown', 'పూర్తి మ్యాచ్ విభజన')} <ArrowRight size={14} /></button></Card></div>}<div className="connection-safety-row"><ShieldCheck size={16} /><span>{L('It’s okay to pause, leave, or block a connection at any time.', 'ఎప్పుడైనా ఆగడం, వెళ్లిపోవడం లేదా బ్లాక్ చేయడం పూర్తిగా ఓకే.')}</span><button onClick={() => setShowSafety(!showSafety)}>{L('Safety options', 'భద్రతా ఎంపికలు')} <ChevronRight size={14} /></button></div>{showSafety && <Card className="report-panel"><div><Flag size={17} /><b>{L('Report this sample card', 'ఈ నమూనా కార్డును రిపోర్ట్ చేయండి')}</b><span>{L('In a connected service, reports go to a moderation team. This preview records nothing.', 'లైవ్ సేవలో, రిపోర్టులు మోడరేషన్ బృందానికి వెళ్తాయి. ఈ ప్రివ్యూ ఏదీ రికార్డ్ చేయదు.')}</span></div><Button variant="secondary" onClick={() => setShowSafety(false)}>{L('Close', 'మూసివేయండి')}</Button></Card>}</>
}

function Chat({ messages, setMessages, blockedIds, chatPersonId, setChatPersonId, onOpenGift, onNotify, navigate, profile }) {
  const { lang, L } = useLang()
  const [message, setMessage] = useState('')
  const [pendingImage, setPendingImage] = useState('')
  const [notice, setNotice] = useState('')
  const bottom = useRef(null)
  const fileRef = useRef(null)
  const person = DEMO_PEOPLE.find(p => p.id === chatPersonId) || DEMO_PEOPLE[0]
  const blocked = blockedIds.includes(person.id)
  const thread = messages.filter(m => !m.peer || m.peer === person.id)
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [messages, chatPersonId])
  const starter = L('What does a perfect slow morning look like to you?', 'మీకు పరిపూర్ణమైన ప్రశాంత ఉదయం ఎలా ఉంటుంది?')
  const handleImage = event => {
    const file = event.target.files?.[0]
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => setPendingImage(String(reader.result))
    reader.readAsDataURL(file)
    event.target.value = ''
  }
  const send = event => {
    event.preventDefault()
    if (!message.trim() && !pendingImage) return
    setMessages(current => [...current, {
      from: 'you',
      peer: person.id,
      text: message.trim(),
      image: pendingImage || undefined,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }])
    setMessage('')
    setPendingImage('')
    setNotice(L(`Saved locally. ${person.name.en} is a sample profile; no message was sent online.`, `స్థానికంగా సేవ్ చేయబడింది. ${person.name.te} ఒక నమూనా ప్రొఫైల్; ఏ సందేశం ఆన్‌లైన్‌కు పంపబడలేదు.`))
    onNotify({
      icon: 'message',
      link: 'live-chat',
      title: { en: `Message saved for ${person.name.en}`, te: `${person.name.te} కోసం సందేశం సేవ్ అయింది` },
      copy: { en: pendingImage ? 'Image message saved locally.' : 'Text message saved locally.', te: pendingImage ? 'చిత్ర సందేశం స్థానికంగా సేవ్ అయింది.' : 'టెక్స్ట్ సందేశం స్థానికంగా సేవ్ అయింది.' },
    })
  }
  return <><SectionTitle eyebrow={L('PRIVATE CHAT · TEXT & IMAGES', 'ప్రైవేట్ చాట్ · టెక్స్ట్ & చిత్రాలు')} title={L('Let the conversation wander.', 'సంభాషణను సహజంగా సాగనివ్వండి.')} subtitle={L('Send text messages, images, or virtual gifts in this local preview.', 'ఈ స్థానిక ప్రివ్యూలో టెక్స్ట్ సందేశాలు, చిత్రాలు లేదా వర్చువల్ బహుమతులు పంపండి.')} action={<Pill tone="cyan"><span className="demo-led" /> {L('OFFLINE PREVIEW', 'ఆఫ్‌లైన్ ప్రివ్యూ')}</Pill>} /><div className="chat-peer-strip">{DEMO_PEOPLE.map(p => <button type="button" key={p.id} className={`chat-peer-chip ${p.id === person.id ? 'active' : ''}`} onClick={() => setChatPersonId(p.id)}><span className="chat-peer-av" style={{ background: p.gradient }}>{p.initial[lang]}</span><span>{p.name[lang]}</span></button>)}</div><Card className="chat-card"><div className="chat-head"><span className="chat-avatar" style={{ background: person.gradient }}>{person.initial[lang]}</span><div><b>{person.name[lang]} <small>{L('Sample profile', 'నమూనా ప్రొఫైల్')}</small></b><span><span className="demo-led" /> {L('Not connected', 'కనెక్ట్ కాలేదు')}</span></div><div className="chat-head-actions"><button className="circle-icon-button" title={L('Send virtual gift', 'బహుమతి పంపండి')} onClick={() => onOpenGift(person.id)}><Gift size={17} /></button><button className="circle-icon-button" title={L('Voice call', 'వాయిస్ కాల్')} onClick={() => navigate('/app/voice-video')}><PhoneCall size={16} /></button><button className="circle-icon-button" title={L('Video call', 'వీడియో కాల్')} onClick={() => navigate('/app/voice-video')}><Video size={17} /></button><button className="circle-icon-button" title={L('Safety centre', 'భద్రతా కేంద్రం')} onClick={() => navigate('/app/privacy')}><Shield size={17} /></button></div></div><div className="chat-thread">{blocked ? <div className="chat-block-note"><Shield size={19} /> {L('This sample profile is blocked. Messages are hidden.', 'ఈ నమూనా ప్రొఫైల్ బ్లాక్ చేయబడింది. సందేశాలు దాచబడ్డాయి.')}</div> : <>{thread.map((item, index) => <div className={`chat-message ${item.from === 'you' ? 'from-you' : 'from-nova'}`} key={`${index}-${item.time || ''}`}>{item.from === 'you' ? <AvatarCircle avatar={profile.avatar} name={profile.name || L('Y', 'మీ')} size={28} /> : <span className="message-avatar" style={{ background: person.gradient, color: '#fff' }}>{person.initial[lang]}</span>}<div className="message-content"><small>{item.from === 'you' ? L('You', 'మీరు') : `${person.name[lang]} · ${L('sample', 'నమూనా')}`}</small>{item.image && <img src={item.image} alt={L('Shared attachment', 'పంపిన చిత్రం')} className="chat-img-bubble" />}{item.text && <p>{item.text}</p>}<time>{item.time || '10:18'}</time></div></div>)}<div ref={bottom} /></>}</div><div className="chat-prompt"><SparklesIcon size={15} /><span><b>{L('Conversation starter', 'సంభాషణ ప్రారంభం')}</b> {starter}</span><button onClick={() => setMessage(starter)}>{L('Use prompt', 'ప్రాంప్ట్ వాడండి')} <ArrowRight size={12} /></button></div>{pendingImage && <div className="chat-pending-img"><img src={pendingImage} alt={L('Preview', 'ప్రివ్యూ')} /><button type="button" className="circle-icon-button" onClick={() => setPendingImage('')} aria-label={L('Remove image', 'చిత్రం తొలగించు')}><X size={14} /></button></div>}<form className="chat-composer" onSubmit={send}><input ref={fileRef} type="file" accept="image/*" hidden onChange={handleImage} /><button type="button" className="circle-icon-button chat-attach-btn" onClick={() => fileRef.current?.click()} disabled={blocked} title={L('Attach image', 'చిత్రం జోడించండి')} aria-label={L('Attach image', 'చిత్రం జోడించండి')}><ImagePlus size={17} /></button><button type="button" className="circle-icon-button chat-attach-btn" onClick={() => onOpenGift(person.id)} disabled={blocked} title={L('Send gift', 'బహుమతి పంపండి')} aria-label={L('Send gift', 'బహుమతి పంపండి')}><Gift size={17} /></button><input value={message} onChange={event => setMessage(event.target.value)} placeholder={blocked ? L('Unblock the profile to write', 'రాయడానికి ప్రొఫైల్‌ను అన్‌బ్లాక్ చేయండి') : L('Write a message…', 'సందేశం రాయండి…')} disabled={blocked} /><button type="submit" disabled={blocked || (!message.trim() && !pendingImage)} aria-label={L('Send message', 'సందేశం పంపండి')}><Send size={17} /></button></form>{notice && <div className="chat-notice"><CircleHelp size={14} />{notice}<button onClick={() => setNotice('')}><X size={14} /></button></div>}</Card></>
}

function VoiceVideo() {
  const { L } = useLang()
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [mode, setMode] = useState('voice')
  const [preview, setPreview] = useState(false)
  const [micOn, setMicOn] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState('')
  const stop = () => {
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    setPreview(false)
    setMicOn(false)
    setSeconds(0)
  }
  useEffect(() => { if (preview && videoRef.current && streamRef.current) videoRef.current.srcObject = streamRef.current }, [preview])
  useEffect(() => () => streamRef.current?.getTracks().forEach(track => track.stop()), [])
  useEffect(() => {
    if (!preview && !micOn) return
    const timer = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(timer)
  }, [preview, micOn])
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  async function startVideo() {
    setError('')
    try { const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false }); streamRef.current = stream; setPreview(true); setMode('video') }
    catch { setError(L('Camera access was not available. You can still explore the room controls without enabling it.', 'కెమెరా యాక్సెస్ అందుబాటులో లేదు. దాన్ని ఆన్ చేయకుండానే మీరు రూమ్ నియంత్రణలను అన్వేషించవచ్చు.')) }
  }
  async function toggleMic() {
    setError('')
    if (micOn) { stop(); return }
    try { const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false }); streamRef.current = stream; setMicOn(true) }
    catch { setError(L('Microphone access was not available in this browser.', 'ఈ బ్రౌజర్‌లో మైక్రోఫోన్ యాక్సెస్ అందుబాటులో లేదు.')) }
  }
  return <><SectionTitle eyebrow={L('VOICE & VIDEO CALLS', 'వాయిస్ & వీడియో కాల్స్')} title={L('Be heard or seen when you choose.', 'మీరు ఎంచుకున్నప్పుడే మాట్లాడండి లేదా కనిపించండి.')} subtitle={L('Live calls require a connected friend and mutual consent. Preview controls only access your own device.', 'లైవ్ కాల్స్‌కు కనెక్ట్ అయిన స్నేహితుడు మరియు పరస్పర అంగీకారం అవసరం. ప్రివ్యూ మీ స్వంత పరికరాన్ని మాత్రమే యాక్సెస్ చేస్తుంది.')} action={<Pill tone="green"><LockKeyhole size={12} /> {preview || micOn ? `${mm}:${ss}` : L('Off by default', 'డిఫాల్ట్‌గా ఆఫ్')}</Pill>} /><div className="call-mode-tabs"><button type="button" className={mode === 'voice' ? 'selected' : ''} onClick={() => setMode('voice')}><PhoneCall size={15} /> {L('Voice call', 'వాయిస్ కాల్')}</button><button type="button" className={mode === 'video' ? 'selected' : ''} onClick={() => setMode('video')}><Video size={15} /> {L('Video call', 'వీడియో కాల్')}</button></div><div className="call-layout"><Card className="call-stage"><div className="call-stage-head"><span><span className="demo-led" /> {mode === 'voice' ? L('VOICE SETUP', 'వాయిస్ సెటప్') : L('VIDEO SETUP', 'వీడియో సెటప్')}</span><span>{preview || micOn ? `${L('Preview active', 'ప్రివ్యూ ఆన్')} · ${mm}:${ss}` : L('Waiting for mutual opt-in', 'పరస్పర అంగీకారం కోసం వేచి ఉంది')}</span></div><div className="call-tiles"><div className="call-tile remote-tile"><div className="remote-orbit">{mode === 'voice' ? <PhoneCall size={27} /> : <AudioLines size={27} />}</div><span>{L('Nova · sample profile', 'నోవా · నమూనా ప్రొఫైల్')}</span><small>{L('Not connected', 'కనెక్ట్ కాలేదు')}</small><div className="tile-status"><span className="demo-led" /> {L('Preview only', 'ప్రివ్యూ మాత్రమే')}</div></div><div className={`call-tile local-tile ${preview ? 'video-on' : ''}`}>{preview ? <video ref={videoRef} autoPlay playsInline muted /> : <span className="local-avatar">{micOn ? <Mic size={24} /> : L('A', 'మీ')}</span>}<span>{L('You · local preview', 'మీరు · స్థానిక ప్రివ్యూ')}</span><small>{preview ? L('Camera preview active', 'కెమెరా ప్రివ్యూ ఆన్‌లో ఉంది') : micOn ? L('Mic preview active', 'మైక్ ప్రివ్యూ ఆన్‌లో ఉంది') : L('Off', 'ఆఫ్')}</small><div className="tile-status"><span className={`demo-led ${preview || micOn ? 'led-live' : ''}`} /> {preview || micOn ? L('On this device', 'ఈ పరికరంలో') : L('Private', 'ప్రైవేట్')}</div></div></div><div className="call-controls"><button onClick={toggleMic}>{micOn ? <Mic size={17} /> : <MicOff size={17} />}<span>{micOn ? L('Mute mic', 'మ్యూట్') : L('Voice test', 'వాయిస్ టెస్ట్')}</span></button><button onClick={preview ? stop : startVideo}><Video size={17} /><span>{preview ? L('Stop camera', 'కెమెరా ఆపండి') : L('Camera preview', 'కెమెరా ప్రివ్యూ')}</span></button><button onClick={() => setError(L('Only local setup controls are available until a real connection service is configured.', 'నిజమైన కనెక్షన్ సేవ కాన్ఫిగర్ చేసే వరకు స్థానిక సెటప్ నియంత్రణలే అందుబాటులో ఉంటాయి.'))}><Headphones size={17} /><span>{L('Audio setup', 'ఆడియో సెటప్')}</span></button><Button variant="danger" onClick={stop}>{L('End preview', 'ముగించండి')}</Button></div>{error && <div className="call-error"><CircleHelp size={14} />{error}<button onClick={() => setError('')}><X size={13} /></button></div>}</Card><Card className="call-privacy"><div className="eyebrow">{L('CALL CHECKLIST', 'కాల్ చెక్‌లిస్ట్')}</div><h3>{L('Consent stays in the room.', 'అంగీకారం ఎప్పుడూ రూమ్‌లో ఉంటుంది.')}</h3>{[[L('Mutual opt-in', 'పరస్పర అంగీకారం'), L('Each person chooses to join audio or video.', 'ఆడియో లేదా వీడియోలో చేరాలా అని ప్రతి ఒక్కరూ ఎంచుకుంటారు.')], [L('Local preview', 'స్థానిక ప్రివ్యూ'), L('Only your own device is shown here.', 'ఇక్కడ మీ స్వంత పరికరం మాత్రమే చూపబడుతుంది.')], [L('Contact details', 'సంప్రదింపు వివరాలు'), L('Never shared automatically.', 'ఎప్పుడూ ఆటోమేటిక్‌గా పంచుకోబడవు.')], [L('Leave any time', 'ఎప్పుడైనా వెళ్లవచ్చు'), L('You can stop the preview with one click.', 'ఒకే క్లిక్‌తో ప్రివ్యూను ఆపవచ్చు.')]].map(([title, text]) => <div className="privacy-check" key={title}><span><Check size={13} /></span><p><b>{title}</b><small>{text}</small></p></div>)}</Card></div></>
}

function DailyChallenges({ completedChallenges, setCompletedChallenges }) {
  const { L } = useLang()
  const challenges = [
    L('Answer a question you have never thought about.', 'మీరు ఎప్పుడూ ఆలోచించని ప్రశ్నకు సమాధానం ఇవ్వండి.'),
    L('Share a song that fits your current mood.', 'ప్రస్తుతం మీ మూడ్‌కు సరిపోయే పాటను పంచుకోండి.'),
    L('Take a photo of a color you noticed today.', 'ఈరోజు మీరు గమనించిన ఒక రంగు ఫోటో తీయండి.'),
    L('Ask a friend what they are curious about.', 'స్నేహితుడిని వారు దేని గురించి కుతూహలంగా ఉన్నారో అడగండి.'),
    L('Try a two-minute breathing reset.', 'రెండు నిమిషాల శ్వాస రీసెట్ ప్రయత్నించండి.'),
    L('Make something from whatever is nearby.', 'దగ్గరలో ఉన్న వాటితో ఏదైనా సృష్టించండి.'),
    L('Learn one new thing from a person around you.', 'మీ చుట్టూ ఉన్న ఒకరి నుండి కొత్త విషయం నేర్చుకోండి.'),
  ]
  const days = [L('TODAY', 'ఈరోజు'), L('TUE', 'మంగళ'), L('WED', 'బుధ'), L('THU', 'గురు'), L('FRI', 'శుక్ర'), L('SAT', 'శని'), L('SUN', 'ఆది')]
  const done = index => completedChallenges.includes(index)
  const toggle = index => setCompletedChallenges(current => current.includes(index) ? current.filter(item => item !== index) : [...current, index])
  return <><SectionTitle eyebrow={L('DAILY CHALLENGES', 'రోజువారీ సవాళ్లు')} title={L('A tiny nudge toward something new.', 'కొత్తదాని వైపు ఒక చిన్న అడుగు.')} subtitle={L('These prompts are optional and personal. No streak pressure, no public check-in.', 'ఈ ప్రాంప్ట్లు ఐచ్ఛికం మరియు వ్యక్తిగతం. ఎలాంటి ఒత్తిడి లేదా బహిరంగ చెక్-ఇన్ లేదు.')} action={<Pill tone="purple"><Zap size={12} /> {L('+20 XP each', 'ఒక్కో దానికి +20 XP')}</Pill>} /><Card className="challenge-feature"><div className="challenge-feature-art"><span className="challenge-sun" /><span className="challenge-orbit" /><SparklesIcon size={25} /></div><div><div className="eyebrow">{L('TODAY’S LITTLE CHALLENGE', 'ఈరోజు చిన్న సవాలు')}</div><h2>{L('Ask a friend what they’re curious about.', 'స్నేహితుడిని వారు దేని గురించి కుతూహలంగా ఉన్నారో అడగండి.')}</h2><p>{L('A good question can make an ordinary moment feel a little more open.', 'ఒక మంచి ప్రశ్న సాధారణ క్షణాన్ని కొంచెం మరింత విశాలంగా మార్చగలదు.')}</p><Button onClick={() => toggle(3)} icon={done(3) ? Check : SparklesIcon}>{done(3) ? L('Challenge complete', 'సవాలు పూర్తయింది') : L('Mark as complete', 'పూర్తయినట్లు గుర్తించండి')}</Button></div></Card><div className="challenge-list-heading"><h3>{L('This week', 'ఈ వారం')}</h3><span>{L(`${completedChallenges.length} of 7 completed`, `7లో ${completedChallenges.length} పూర్తయ్యాయి`)}</span></div><div className="challenge-list">{challenges.map((challenge, index) => <Card className={`challenge-row ${done(index) ? 'challenge-done' : ''}`} key={index}><span className="challenge-day">{days[index]}</span><span className="challenge-row-text"><b>{challenge}</b><small>{done(index) ? L('Nice work · +20 XP', 'చాలా బాగుంది · +20 XP') : L('A little curiosity goes a long way', 'కొంచెం కుతూహలం చాలా దూరం తీసుకెళ్తుంది')}</small></span><button className={`challenge-check ${done(index) ? 'checked' : ''}`} onClick={() => toggle(index)}>{done(index) ? <Check size={16} /> : <Plus size={16} />}</button></Card>)}</div></>
}

function Friends({ friends, setFriends, navigate }) {
  const { L } = useLang()
  const [tab, setTab] = useState('all')
  const names = friends.map(normalizePerson)
  return <><SectionTitle eyebrow={L('YOUR PEOPLE', 'మీ వ్యక్తులు')} title={L('Connections, at your pace.', 'అనుసంధానాలు, మీ వేగంతో.')} subtitle={L('Only mutual requests belong here. Sample profiles are clearly marked while you explore.', 'పరస్పర అభ్యర్థనలు మాత్రమే ఇక్కడ ఉంటాయి. మీరు అన్వేషించేటప్పుడు నమూనా ప్రొఫైళ్లు స్పష్టంగా గుర్తించబడతాయి.')} action={<Button variant="secondary" onClick={() => navigate('/app/mind-results')} icon={SparklesIcon}>{L('Explore a sample match', 'నమూనా మ్యాచ్ చూడండి')}</Button>} /><div className="friends-tabs">{[['all', L('All', 'అన్నీ')], ['requests', L('Requests', 'అభ్యర్థనలు')], ['discover', L('Discover', 'కనుగొనండి')]].map(([key, label]) => <button key={key} className={tab === key ? 'selected' : ''} onClick={() => setTab(key)}>{label}{key === 'requests' && <span>0</span>}</button>)}</div>{tab === 'discover' ? <Card className="friends-empty"><div className="friends-empty-icon"><Users size={21} /></div><h3>{L('Discover at your own pace.', 'మీ వేగంతో కనుగొనండి.')}</h3><p>{L('MindSynk does not list pretend online players. Explore a sample profile to preview a connection flow.', 'MindSynk నకిలీ ఆన్‌లైన్ ప్లేయర్లను చూపించదు. కనెక్షన్ ఫ్లోను ప్రివ్యూ చేయడానికి నమూనా ప్రొఫైల్‌ను చూడండి.')}</p><Button onClick={() => navigate('/app/mind-results')}>{L('View sample match', 'నమూనా మ్యాచ్ చూడండి')} <ArrowRight size={14} /></Button></Card> : tab === 'requests' ? <Card className="friends-empty"><div className="friends-empty-icon"><Heart size={20} /></div><h3>{L('No pending requests.', 'పెండింగ్ అభ్యర్థనలు లేవు.')}</h3><p>{L('Requests would appear when both people choose to connect.', 'ఇద్దరూ కనెక్ట్ కావాలని ఎంచుకున్నప్పుడు అభ్యర్థనలు కనిపిస్తాయి.')}</p></Card> : names.length ? names.map(name => <Card className="friend-row" key={name}><span className="person-avatar friend-avatar">{name === 'Nova' ? L('N', 'నో') : name[0]}</span><div><b>{name === 'Nova' ? L('Nova', 'నోవా') : name}</b><small>{L('Sample profile · request sent locally', 'నమూనా ప్రొఫైల్ · స్థానికంగా రిక్వెస్ట్ పంపబడింది')}</small></div><Pill tone="cyan">{L('Pending', 'పెండింగ్')}</Pill><Button variant="secondary" onClick={() => navigate('/app/connection-room')}>{L('Open room', 'రూమ్ తెరవండి')}</Button><button className="circle-icon-button" onClick={() => setFriends(current => current.map(normalizePerson).filter(friend => friend !== name))}><X size={15} /></button></Card>) : <Card className="friends-empty"><div className="friends-empty-icon"><Heart size={20} /></div><h3>{L('Your next favorite person could be one good question away.', 'మీ తదుపరి ఇష్టమైన వ్యక్తి ఒక మంచి ప్రశ్న దూరంలో ఉండవచ్చు.')}</h3><p>{L('Build your answer profile, then preview the connection flow. No contact details are shared without mutual consent.', 'మీ సమాధాన ప్రొఫైల్‌ను నిర్మించి కనెక్షన్ ఫ్లోను ప్రివ్యూ చేయండి. పరస్పర అంగీకారం లేకుండా ఏ సంప్రదింపు వివరాలూ పంచుకోబడవు.')}</p><Button onClick={() => navigate('/app/mind-test')}>{L('Answer a few questions', 'కొన్ని ప్రశ్నలకు సమాధానం ఇవ్వండి')} <ArrowRight size={14} /></Button></Card>}</>
}

function Leaderboard() {
  const { L } = useLang()
  const navigate = useNavigate()
  const [range, setRange] = useState('week')
  const entries = [
    ['kai', L('Kai', 'కై'), 2380, L('Curiosity collector', 'కుతూహల సేకరణదారు')],
    ['mira', L('Mira', 'మీరా'), 2110, L('Team puzzle ace', 'టీమ్ పజిల్ విజేత')],
    ['jo', L('Jo', 'జో'), 1930, L('Question architect', 'ప్రశ్నల శిల్పి')],
    ['you', L('You', 'మీరు'), 120, L('Mind explorer', 'మైండ్ అన్వేషకుడు')],
    ['ari', L('Ari', 'ఆరి'), 1040, L('Kind connection', 'దయగల అనుసంధానం')],
    ['sol', L('Sol', 'సోల్'), 890, L('Quick thinker', 'త్వరిత ఆలోచనపరుడు')],
  ].sort((a, b) => b[2] - a[2])
  return <><SectionTitle eyebrow={L('COMMUNITY SPARKS · SAMPLE DATA', 'కమ్యూనిటీ మెరుపులు · నమూనా డేటా')} title={L('A little friendly momentum.', 'చిన్న స్నేహపూర్వక ఉత్సాహం.')} subtitle={L('Every name and score here is illustrative. No real players or rankings are represented.', 'ఇక్కడి ప్రతి పేరు మరియు స్కోర్ ఉదాహరణ మాత్రమే. నిజమైన ప్లేయర్లు లేదా ర్యాంకింగ్స్ కాదు.')} action={<div className="select-wrap"><select value={range} onChange={event => setRange(event.target.value)}><option value="week">{L('This week', 'ఈ వారం')}</option><option value="month">{L('This month', 'ఈ నెల')}</option><option value="all">{L('All time', 'మొత్తం')}</option></select><ChevronDown size={15} /></div>} /><div className="leaderboard-layout"><Card className="leaderboard-card"><div className="leaderboard-heading"><span>{L('RANK', 'ర్యాంక్')}</span><span>{L('PLAYER', 'ప్లేయర్')}</span><span>XP</span><span>{L('BADGE', 'బ్యాడ్జ్')}</span></div>{entries.map(([id, name, xp, badge], index) => <div className={`leaderboard-row ${id === 'you' ? 'your-row' : ''}`} key={id}><span className={`rank-number ${index < 3 ? 'top-rank' : ''}`}>{String(index + 1).padStart(2, '0')}</span><span className="leader-player"><span className={`leader-avatar leader-avatar-${index % 4}`}>{name[0]}</span><span><b>{name}</b><small>{id === 'you' ? L('Your local profile', 'మీ స్థానిక ప్రొఫైల్') : L('Sample player', 'నమూనా ప్లేయర్')}</small></span></span><b className="leader-xp">{xp.toLocaleString()} <small>XP</small></b><span className="leader-badge">✦ {badge}</span></div>)}</Card><Card className="leader-side"><span className="leader-trophy"><Crown size={23} /></span><div className="eyebrow">{L('A DIFFERENT KIND OF WIN', 'భిన్నమైన విజయం')}</div><h3>{L('Connection has no podium.', 'అనుసంధానానికి పోడియం ఉండదు.')}</h3><p>{L('XP comes from showing up, exploring prompts, and trying new games. It is not a measure of a person’s value or compatibility.', 'హాజరు కావడం, ప్రశ్నలను అన్వేషించడం మరియు కొత్త ఆటలు ప్రయత్నించడం ద్వారా XP వస్తుంది. ఇది మనిషి విలువకు లేదా అనుకూలతకు కొలమానం కాదు.')}</p><Button variant="secondary" onClick={() => navigate('/app/daily-challenges')}>{L('Earn a little XP', 'కొంచెం XP సంపాదించండి')} <ArrowRight size={14} /></Button></Card></div></>
}

function Achievements({ completedChallenges, answers, interests, messages, gamesPlayed }) {
  const { L } = useLang()
  const cats = new Set(Object.keys(answers).map(id => questionById[id]?.category).filter(Boolean)).size
  const achievements = [
    [L('First Thoughts', 'మొదటి ఆలోచనలు'), L('Answer your first prompt', 'మీ మొదటి ప్రశ్నకు సమాధానం ఇవ్వండి'), CircleHelp, Object.keys(answers).length > 0, `${Object.keys(answers).length ? 1 : 0} / 1`],
    [L('Curiosity Circuit', 'కుతూహల వలయం'), L('Explore three prompt categories', 'మూడు ప్రశ్నల విభాగాలను అన్వేషించండి'), Orbit, cats >= 3, `${Math.min(3, cats)} / 3`],
    [L('Shared Frequencies', 'ఉమ్మడి తరంగాలు'), L('Add your first interests', 'మీ మొదటి ఆసక్తులను జోడించండి'), Heart, interests.length > 0, `${interests.length ? 1 : 0} / 1`],
    [L('Friendly Fire', 'స్నేహపూర్వక పోరు'), L('Try a game round', 'ఒక గేమ్ రౌండ్ ప్రయత్నించండి'), Gamepad2, false, '0 / 1'],
    [L('Daily Spark', 'రోజువారీ మెరుపు'), L('Complete 3 small challenges', '3 చిన్న సవాళ్లను పూర్తి చేయండి'), Zap, completedChallenges.length >= 3, `${Math.min(completedChallenges.length, 3)} / 3`],
    [L('Conversation Starter', 'సంభాషణ ప్రారంభకుడు'), L('Send a first message', 'మొదటి సందేశాన్ని పంపండి'), MessageCircle, messages.length > 2, `${messages.length > 2 ? 1 : 0} / 1`],
    [L('Open Door', 'తెరిచిన తలుపు'), L('Create your first room', 'మీ మొదటి రూమ్ సృష్టించండి'), Users, false, '0 / 1'],
    [L('Thoughtful Pause', 'ఆలోచనాత్మక విరామం'), L('Review your privacy settings', 'మీ గోప్యతా సెట్టింగ్స్ సమీక్షించండి'), ShieldCheck, false, '0 / 1'],
    [L('Practice Player', 'ప్రాక్టీస్ ప్లేయర్'), L('Finish a local mini-game round', 'స్థానిక మినీ-గేమ్ రౌండ్ పూర్తి చేయండి'), Gamepad2, gamesPlayed > 0, `${gamesPlayed ? 1 : 0} / 1`],
  ]
  const unlocked = achievements.filter(item => item[3]).length
  return <><SectionTitle eyebrow={L('MILESTONES', 'మైలురాళ్లు')} title={L('Little things worth celebrating.', 'జరుపుకోదగ్గ చిన్న విషయాలు.')} subtitle={L('Progress is for your own journey. Achievements do not measure compatibility or popularity.', 'పురోగతి మీ స్వంత ప్రయాణం కోసమే. సాధనలు అనుకూలతను లేదా ప్రాచుర్యాన్ని కొలవవు.')} action={<Pill tone="purple"><Award size={12} /> {L('LEVEL 03', 'స్థాయి 03')}</Pill>} /><div className="achievement-summary"><span className="achievement-summary-icon"><Crown size={19} /></span><div><div className="eyebrow">{L('YOUR JOURNEY SO FAR', 'ఇప్పటివరకు మీ ప్రయాణం')}</div><b>{L(`${unlocked} of ${achievements.length} milestones unlocked`, `${achievements.length}లో ${unlocked} మైలురాళ్లు తెరుచుకున్నాయి`)}</b><div className="progress-track"><span style={{ width: `${unlocked / achievements.length * 100}%` }} /></div></div><span className="summary-xp">120 + {completedChallenges.length * 20}<small>{L('EXPLORER XP', 'అన్వేషకుడి XP')}</small></span></div><div className="achievement-grid">{achievements.map(([title, desc, Icon, earned, progress], index) => <Card className={`achievement-card ${earned ? 'earned' : 'locked'}`} key={index}><span className={`achievement-icon achievement-color-${index % 4}`}><Icon size={18} /></span><span className="achievement-status">{earned ? <CheckCircle2 size={16} /> : <LockKeyhole size={15} />}</span><div className="eyebrow">{earned ? L('UNLOCKED', 'అన్‌లాక్ అయింది') : L('IN PROGRESS', 'ప్రగతిలో ఉంది')}</div><h3>{title}</h3><p>{desc}</p><div className="achievement-progress"><span>{progress}</span>{earned ? <span>{L('Complete', 'పూర్తి')}</span> : <span>{L('Keep exploring', 'అన్వేషిస్తూ ఉండండి')}</span>}</div></Card>)}</div></>
}

const NOTIF_ICONS = { sparkles: SparklesIcon, target: Target, shield: Shield, heart: Heart, message: MessageCircle, gift: Gift }
function Notifications({ notifications, setNotifications }) {
  const { lang, L } = useLang()
  const navigate = useNavigate()
  const markAll = () => setNotifications(current => current.map(i => ({ ...i, read: true })))
  return <><SectionTitle eyebrow={L('NOTIFICATIONS', 'నోటిఫికేషన్లు')} title={L('Nothing slips by.', 'ఏదీ మిస్ అవ్వదు.')} subtitle={L('Receive updates for messages, friend requests, gifts, and Synk Radio activity (stored locally).', 'సందేశాలు, ఫ్రెండ్ రిక్వెస్ట్లు, బహుమతులు మరియు సింక్ రేడియో అప్‌డేట్లు ఇక్కడ కనిపిస్తాయి (స్థానికంగా సేవ్ చేయబడతాయి).')} action={<Button variant="secondary" onClick={markAll} icon={Check}>{L('Mark all read', 'అన్నీ చదివినట్లు గుర్తించండి')}</Button>} /><div className="notification-list">{notifications.map((item, index) => { const Icon = NOTIF_ICONS[item.icon] || Bell; return <Card className={`notification-row ${item.read ? 'notification-read' : ''}`} key={item.id}><span className={`notification-symbol notification-symbol-${index % 3}`}><Icon size={17} /></span><div className="notification-copy"><b>{item.title[lang]}</b><p>{item.copy[lang]}</p><small>{item.time[lang]} · {L('MindSynk preview', 'MindSynk ప్రివ్యూ')}</small></div>{!item.read && <i className="unread-dot" />}<button className="notification-open" onClick={() => { setNotifications(current => current.map(n => n.id === item.id ? { ...n, read: true } : n)); navigate(`/app/${item.link}`) }}><ArrowRight size={15} /></button></Card> })}</div><Card className="notification-preferences"><span><Bell size={17} /></span><div><b>{L('Choose what you hear about.', 'మీరు ఏమి వినాలనుకుంటున్నారో ఎంచుకోండి.')}</b><p>{L('You can tune reminders in settings. Notifications never reveal someone’s location or private information.', 'సెట్టింగ్స్‌లో రిమైండర్లను మార్చుకోవచ్చు. నోటిఫికేషన్లు ఎప్పుడూ ఎవరి లొకేషన్ లేదా ప్రైవేట్ వివరాలను చూపించవు.')}</p></div><button onClick={() => navigate('/app/settings')}>{L('Notification settings', 'నోటిఫికేషన్ సెట్టింగ్స్')} <ArrowRight size={13} /></button></Card></>
}

function SettingsPage({ threshold, setThreshold }) {
  const { L } = useLang()
  const navigate = useNavigate()
  const [prefs, setPrefs] = useStoredState('prefs', { reduceMotion: false, promptReminders: true, matchUpdates: true, sound: false, profileDiscoverable: false })
  const [saved, setSaved] = useState(false)
  const toggle = key => setPrefs(current => ({ ...current, [key]: !current[key] }))
  const options = [
    ['reduceMotion', L('Reduce motion', 'యానిమేషన్లు తగ్గించండి'), L('Use fewer animated transitions.', 'తక్కువ యానిమేటెడ్ ట్రాన్సిషన్లు వాడండి.')],
    ['promptReminders', L('Daily prompt reminders', 'రోజువారీ ప్రశ్న రిమైండర్లు'), L('A gentle nudge to explore a new question.', 'కొత్త ప్రశ్నను అన్వేషించడానికి సున్నితమైన గుర్తు.')],
    ['matchUpdates', L('Match updates', 'మ్యాచ్ అప్‌డేట్లు'), L('Let me know when I have a new local comparison.', 'కొత్త స్థానిక పోలిక ఉన్నప్పుడు తెలియజేయండి.')],
    ['sound', L('Interface sounds', 'ఇంటర్‌ఫేస్ శబ్దాలు'), L('Subtle sound cues for game interactions.', 'గేమ్ ఇంటరాక్షన్లకు మృదువైన సౌండ్ క్యూలు.')],
    ['profileDiscoverable', L('Show my profile in discovery', 'డిస్కవరీలో నా ప్రొఫైల్ చూపించు'), L('Keep your profile out of discovery until you opt in.', 'మీరు అంగీకరించే వరకు ప్రొఫైల్‌ను బయట చూపించవద్దు.')],
  ]
  return <><SectionTitle eyebrow={L('YOUR EXPERIENCE', 'మీ అనుభవం')} title={L('Set things to your rhythm.', 'అన్నీ మీ లయకు తగ్గట్టు సెట్ చేయండి.')} subtitle={L('Preferences are saved on this device in the demo.', 'డెమోలో ప్రాధాన్యతలు ఈ పరికరంలో సేవ్ చేయబడతాయి.')} action={<Button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000) }}>{saved ? <><Check size={15} /> {L('Saved', 'సేవ్ అయింది')}</> : L('Save settings', 'సెట్టింగ్స్ సేవ్ చేయండి')}</Button>} /><div className="settings-layout"><div className="settings-main"><Card className="settings-options"><div className="eyebrow">{L('LANGUAGE / భాష', 'భాష / LANGUAGE')}</div><div className="settings-lang-row"><span><b>{L('Display language', 'ప్రదర్శన భాష')}</b><small>{L('Switch anytime between English and Telugu.', 'ఎప్పుడైనా ఇంగ్లీష్ మరియు తెలుగు మధ్య మారండి.')}</small></span><LangToggle /></div></Card><Card className="threshold-card"><div className="settings-card-head"><span className="settings-icon"><Target size={17} /></span><div><h3>{L('Preferred match similarity', 'ఇష్టపడే మ్యాచ్ సారూప్యత')}</h3><p>{L('Choose the minimum score you would like to see in a comparison.', 'పోలికలో మీరు చూడాలనుకునే కనీస స్కోర్‌ను ఎంచుకోండి.')}</p></div></div><div className="threshold-slider"><input type="range" min="40" max="95" step="5" value={threshold} onChange={event => setThreshold(Number(event.target.value))} /><div><span>40%</span><b>{threshold}% <small>{L('minimum', 'కనీసం')}</small></b><span>95%</span></div></div><small className="settings-footnote">{L('Scores are based only on available answer categories and are not scientific compatibility measures.', 'స్కోర్లు అందుబాటులో ఉన్న సమాధాన విభాగాలపై మాత్రమే ఆధారపడతాయి, శాస్త్రీయ అనుకూలత కొలమానాలు కావు.')}</small></Card><Card className="settings-options"><div className="eyebrow">{L('PREFERENCES', 'ప్రాధాన్యతలు')}</div>{options.map(([key, title, detail]) => <div className="settings-toggle-row" key={key}><span><b>{title}</b><small>{detail}</small></span><button className={`toggle-switch ${prefs[key] ? 'on' : ''}`} onClick={() => toggle(key)} aria-label={title}><i /></button></div>)}</Card><Card className="settings-account"><div className="settings-card-head"><span className="settings-icon"><KeyRound size={17} /></span><div><h3>{L('Account & device data', 'ఖాతా & పరికర డేటా')}</h3><p>{L('Clear this local preview’s saved data from your browser.', 'ఈ స్థానిక ప్రివ్యూ యొక్క సేవ్ చేసిన డేటాను మీ బ్రౌజర్ నుండి తొలగించండి.')}</p></div></div><Button variant="danger" onClick={() => { Object.keys(localStorage).filter(key => key.startsWith('mindsync:') && key !== 'mindsync:lang').forEach(key => localStorage.removeItem(key)); window.location.assign('/') }}>{L('Clear local demo data', 'స్థానిక డెమో డేటా తొలగించండి')}</Button></Card></div><Card className="settings-aside"><span className="settings-aside-mark"><ShieldCheck size={19} /></span><div className="eyebrow">{L('YOU’RE IN CONTROL', 'నియంత్రణ మీదే')}</div><h3>{L('Nothing here is locked in.', 'ఇక్కడ ఏదీ లాక్ కాలేదు.')}</h3><p>{L('Change your preferences whenever you want. You can leave any room, ignore any prompt, or turn off discoverability.', 'ఎప్పుడైనా మీ ప్రాధాన్యతలను మార్చుకోండి. ఏ రూమ్ నుండైనా బయటకు రావచ్చు, ఏ ప్రశ్ననైనా వదిలేయవచ్చు లేదా డిస్కవరీ ఆఫ్ చేయవచ్చు.')}</p><Button variant="ghost" onClick={() => navigate('/app/privacy')}>{L('Privacy & safety', 'గోప్యత & భద్రత')} <ArrowRight size={14} /></Button></Card></div></>
}

function Privacy({ blocked, setBlocked, reports, setReports, onNotify }) {
  const { lang, L } = useLang()
  const [settings, setSettings] = useStoredState('privacy', { answers: true, interests: true, location: false, calls: false })
  const [reportUser, setReportUser] = useState('Nova')
  const [reportReason, setReportReason] = useState('spam')
  const [reportNote, setReportNote] = useState('')
  const [reportSaved, setReportSaved] = useState(false)
  const toggle = key => setSettings(current => ({ ...current, [key]: !current[key] }))
  const submitReport = e => {
    e.preventDefault()
    const person = DEMO_PEOPLE.find(p => p.id === reportUser) || DEMO_PEOPLE[0]
    setReports(curr => [{ user: reportUser, reason: reportReason, note: reportNote.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }, ...curr])
    setReportNote('')
    setReportSaved(true)
    setTimeout(() => setReportSaved(false), 2600)
    onNotify({
      icon: 'shield',
      link: 'privacy',
      title: { en: `Report recorded for ${person.name.en}`, te: `${person.name.te}పై రిపోర్ట్ నమోదైంది` },
      copy: { en: 'Saved locally — a live service sends this to moderation.', te: 'స్థానికంగా సేవ్ అయింది — లైవ్ సేవలో మోడరేషన్ బృందానికి వెళ్తుంది.' },
    })
  }
  const items = [
    ['answers', L('Answer visibility', 'సమాధానాల దృశ్యమానత'), L('Answers are used only in comparisons you choose to view.', 'మీరు చూడటానికి ఎంచుకున్న పోలికల్లోనే సమాధానాలు వాడబడతాయి.')],
    ['interests', L('Interest visibility', 'ఆసక్తుల దృశ్యమానత'), L('You can hide interests from profile cards at any time.', 'ప్రొఫైల్ కార్డుల నుండి ఆసక్తులను ఎప్పుడైనా దాచవచ్చు.')],
    ['location', L('Location sharing', 'లొకేషన్ షేరింగ్'), L('Precise location is never shared automatically.', 'ఖచ్చితమైన లొకేషన్ ఎప్పుడూ ఆటోమేటిక్‌గా పంచుకోబడదు.'), true],
    ['calls', L('Voice and video', 'వాయిస్ మరియు వీడియో'), L('Calls require an optional, mutual opt-in.', 'కాల్స్‌కు ఐచ్ఛిక, పరస్పర అంగీకారం అవసరం.'), true],
  ]
  const normBlocked = [...new Set(blocked.map(normalizePerson))]
  return <><SectionTitle eyebrow={L('SAFETY CENTRE', 'భద్రతా కేంద్రం')} title={L('Your boundaries come first.', 'మీ హద్దులే ముందు.')} subtitle={L('Report or block users, and control what you share. Everything here runs locally in preview mode.', 'వినియోగదారులను రిపోర్ట్ లేదా బ్లాక్ చేయండి మరియు మీరు ఏమి పంచుకోవాలో నియంత్రించండి.')} action={<Pill tone="green"><ShieldCheck size={12} /> {L('YOU’RE IN CONTROL', 'నియంత్రణ మీదే')}</Pill>} /><div className="privacy-layout"><div className="privacy-main"><Card className="privacy-controls"><div className="card-heading"><div><div className="eyebrow">{L('SHARING CONTROLS', 'షేరింగ్ నియంత్రణలు')}</div><h3>{L('Choose what feels right.', 'మీకు సరైనదాన్ని ఎంచుకోండి.')}</h3></div><LockKeyhole size={18} className="muted-icon" /></div>{items.map(([key, title, desc, fixed]) => <div className="privacy-setting" key={key}><span className="privacy-setting-icon">{key === 'location' ? <Map size={15} /> : key === 'calls' ? <Video size={15} /> : key === 'answers' ? <BrainCircuit size={15} /> : <Heart size={15} />}</span><span><b>{title}</b><small>{desc}</small></span>{fixed ? <Pill tone="green">{L('Off by default', 'డిఫాల్ట్‌గా ఆఫ్')}</Pill> : <button onClick={() => toggle(key)} className={`toggle-switch ${settings[key] ? 'on' : ''}`} aria-label={title}><i /></button>}</div>)}</Card><Card className="privacy-block"><div className="card-heading"><div><div className="eyebrow">{L('REPORT A USER · DEMO', 'వినియోగదారుని రిపోర్ట్ చేయండి · డెమో')}</div><h3>{L('Submit a safety report', 'భద్రతా రిపోర్ట్ పంపండి')}</h3></div><Flag size={18} className="muted-icon" /></div><form className="report-form" onSubmit={submitReport}><div className="field-split"><label className="form-label">{L('User', 'వినియోగదారు')}<select value={reportUser} onChange={e => setReportUser(e.target.value)}>{DEMO_PEOPLE.map(p => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}</select></label><label className="form-label">{L('Reason', 'కారణం')}<select value={reportReason} onChange={e => setReportReason(e.target.value)}><option value="spam">{L('Spam or fake profile', 'స్పామ్ లేదా నకిలీ ప్రొఫైల్')}</option><option value="harassment">{L('Harassment or disrespect', 'వేధింపులు లేదా అగౌరవం')}</option><option value="inappropriate">{L('Inappropriate content', 'అనుచిత కంటెంట్')}</option><option value="other">{L('Other safety concern', 'ఇతర భద్రతా సమస్య')}</option></select></label></div><label className="form-label">{L('Details (optional)', 'వివరాలు (ఐచ్ఛికం)')}<textarea rows={2} value={reportNote} onChange={e => setReportNote(e.target.value)} placeholder={L('Tell us what happened…', 'ఏమి జరిగిందో చెప్పండి…')} /></label><div className="profile-save"><span>{reportSaved && <><CheckCircle2 size={15} /> {L('Demo report saved locally', 'డెమో రిపోర్ట్ స్థానికంగా సేవ్ అయింది')}</>}</span><Button type="submit" variant="danger" icon={Flag}>{L('Submit report', 'రిపోర్ట్ పంపండి')}</Button></div></form>{reports.length > 0 && <div className="report-history">{reports.slice(0, 3).map((r, i) => <div key={i} className="report-history-row"><b>{r.user}</b><span>{r.reason}</span><time>{r.time}</time></div>)}</div>}</Card><Card className="privacy-block"><div className="card-heading"><div><div className="eyebrow">{L('BLOCKED PROFILES', 'బ్లాక్ చేసిన ప్రొఫైళ్లు')}</div><h3>{L('Your block list', 'మీ బ్లాక్ జాబితా')}</h3></div><Shield size={18} className="muted-icon" /></div>{normBlocked.length ? normBlocked.map(name => { const p = DEMO_PEOPLE.find(item => item.id === name); return <div className="blocked-person" key={name}><span className="person-avatar mini">{p ? p.initial[lang] : name[0]}</span><span><b>{p ? p.name[lang] : name}</b><small>{L('Blocked in this browser', 'ఈ బ్రౌజర్‌లో బ్లాక్ చేయబడింది')}</small></span><Button variant="secondary" onClick={() => setBlocked(current => current.map(normalizePerson).filter(item => item !== name))}>{L('Unblock', 'అన్‌బ్లాక్')}</Button></div> }) : <p className="empty-copy">{L('No profiles blocked. If something feels off, you can block from Find Friends or any connection room.', 'ఏ ప్రొఫైళ్లూ బ్లాక్ చేయబడలేదు. ఏదైనా సరిగ్గా అనిపించకపోతే స్నేహితులను కనుగొనండి లేదా కనెక్షన్ రూమ్ నుండి బ్లాక్ చేయవచ్చు.')}</p>}</Card></div><div className="privacy-aside"><Card className="privacy-promise"><span className="privacy-large-icon"><ShieldCheck size={22} /></span><div className="eyebrow">{L('THE MINDSYNK PROMISE', 'MindSynk వాగ్దానం')}</div><h3>{L('You control what gets shared.', 'ఏమి పంచుకోవాలో మీరే నిర్ణయిస్తారు.')}</h3><ul><li><Check size={14} /> {L('Answers are voluntary', 'సమాధానాలు స్వచ్ఛందం')}</li><li><Check size={14} /> {L('Connections need consent', 'కనెక్షన్లకు అంగీకారం అవసరం')}</li><li><Check size={14} /> {L('Contact details stay private', 'సంప్రదింపు వివరాలు ప్రైవేట్')}</li><li><Check size={14} /> {L('Meetups are optional', 'మీట్-అప్‌లు ఐచ్ఛికం')}</li></ul></Card><Card className="privacy-report"><ShieldCheck size={17} /><div><b>{L('Need help fast?', 'త్వరగా సహాయం కావాలా?')}</b><p>{L('In production, Safety Centre reports go directly to a trained moderation team.', 'ప్రొడక్షన్‌లో, భద్రతా కేంద్రం రిపోర్టులు నేరుగా మోడరేషన్ బృందానికి వెళ్తాయి.')}</p></div></Card></div></div></>
}

function Admin() {
  const { L } = useLang()
  const navigate = useNavigate()
  const [range, setRange] = useState('7')
  return <><SectionTitle eyebrow={L('ADMIN STUDIO · PREVIEW DATA', 'అడ్మిన్ స్టూడియో · ప్రివ్యూ డేటా')} title={L('A healthier community, by design.', 'ఆరోగ్యకరమైన కమ్యూనిటీ, డిజైన్ నుండే.')} subtitle={L('Illustrative metrics only. This page is a UI preview; no real account data or moderation queue is connected.', 'ఉదాహరణ గణాంకాలు మాత్రమే. ఈ పేజీ UI ప్రివ్యూ; నిజమైన ఖాతాలు లేదా మోడరేషన్ క్యూ కనెక్ట్ కాలేదు.')} action={<div className="select-wrap"><select value={range} onChange={event => setRange(event.target.value)}><option value="7">{L('7 days', '7 రోజులు')}</option><option value="30">{L('30 days', '30 రోజులు')}</option><option value="90">{L('90 days', '90 రోజులు')}</option></select><ChevronDown size={15} /></div>} /><div className="admin-notice"><ShieldCheck size={17} /><span><b>{L('Privacy-first by default.', 'డిఫాల్ట్‌గా గోప్యతకు ప్రాధాన్యత.')}</b> {L('Counts below are sample values and do not represent real users.', 'కింది సంఖ్యలు నమూనా విలువలు మాత్రమే, నిజమైన వినియోగదారులు కాదు.')}</span><Pill tone="cyan">{L('SAMPLE DATA', 'నమూనా డేటా')}</Pill></div><div className="admin-stat-grid"><StatCard icon={Users} label={L('Active players', 'యాక్టివ్ ప్లేయర్లు')} value="2,840" caption={L('Illustrative · last 7 days', 'ఉదాహరణ · గత 7 రోజులు')} color="cyan" /><StatCard icon={Orbit} label={L('Matches made', 'జరిగిన మ్యాచ్‌లు')} value="1,206" caption={L('Illustrative sample', 'ఉదాహరణ నమూనా')} color="purple" /><StatCard icon={Shield} label={L('Reports reviewed', 'సమీక్షించిన రిపోర్టులు')} value="98%" caption={L('Example service metric', 'ఉదాహరణ సేవా కొలమానం')} color="green" /><StatCard icon={Activity} label={L('Room completion', 'రూమ్ పూర్తి శాతం')} value="76%" caption={L('Example service metric', 'ఉదాహరణ సేవా కొలమానం')} color="pink" /></div><div className="admin-grid"><Card className="admin-health"><div className="card-heading"><div><div className="eyebrow">{L('COMMUNITY HEALTH · EXAMPLE', 'కమ్యూనిటీ ఆరోగ్యం · ఉదాహరణ')}</div><h3>{L('Safety signals', 'భద్రతా సంకేతాలు')}</h3></div><ShieldCheck size={18} className="muted-icon" /></div>{[[L('Reports resolved within 24h', '24 గం.లో పరిష్కరించిన రిపోర్టులు'), 88], [L('Mutual connection acceptance', 'పరస్పర కనెక్షన్ అంగీకారం'), 72], [L('Rooms with clear consent settings', 'స్పష్టమైన అంగీకార సెట్టింగ్స్ ఉన్న రూమ్స్'), 94], [L('Player safety guide views', 'ప్లేయర్ భద్రతా గైడ్ వీక్షణలు'), 63]].map(([label, value]) => <div className="health-bar" key={label}><div><span>{label}</span><b>{value}%</b></div><div className="progress-track"><span style={{ width: `${value}%` }} /></div></div>)}</Card><Card className="admin-queue"><div className="card-heading"><div><div className="eyebrow">{L('MODERATION PREVIEW', 'మోడరేషన్ ప్రివ్యూ')}</div><h3>{L('Nothing in the demo queue', 'డెమో క్యూలో ఏమీ లేదు')}</h3></div><Flag size={18} className="muted-icon" /></div><div className="queue-empty"><span><ShieldCheck size={22} /></span><b>{L('Community review tools are not connected.', 'కమ్యూనిటీ సమీక్ష టూల్స్ కనెక్ట్ కాలేదు.')}</b><p>{L('A production version would provide access-controlled reports and an audit trail.', 'ప్రొడక్షన్ వెర్షన్‌లో యాక్సెస్-నియంత్రిత రిపోర్టులు మరియు ఆడిట్ ట్రైల్ ఉంటాయి.')}</p></div><Button variant="secondary" onClick={() => navigate('/app/privacy')}>{L('Review safety controls', 'భద్రతా నియంత్రణలను చూడండి')} <ArrowRight size={14} /></Button></Card></div></>
}

function MatchCelebration({ matching, navigate }) {
  const { L } = useLang()
  return <div className="celebration-page"><div className="celebration-particles">✧　·　✦　　·　✧　　✴　·　✦</div><div className="celebration-core"><span className="celebration-icon"><BrainCircuit size={34} /></span><div className="eyebrow">{L('SAMPLE MATCH FOUND', 'నమూనా మ్యాచ్ దొరికింది')}</div><h1>{L(<>Look at you,<br /><span>on the same wavelength.</span></>, <>అద్భుతం,<br /><span>ఒకే తరంగంపై ఉన్నారు.</span></>)}</h1><p>{L(`Your answers share a ${matching.total}% overlap with Nova’s sample profile.`, `మీ సమాధానాలు నోవా నమూనా ప్రొఫైల్‌తో ${matching.total}% సారూప్యత కలిగి ఉన్నాయి.`)}</p><div className="celebration-avatars"><span>{L('A', 'మీ')}</span><i><Heart size={18} fill="currentColor" /></i><span>{L('N', 'నో')}</span></div><div className="celebration-cta"><Button onClick={() => navigate('/app/connection-room')}>{L('Explore connection', 'కనెక్షన్ అన్వేషించండి')} <ArrowRight size={15} /></Button><Button variant="secondary" onClick={() => navigate('/app/dashboard')}>{L('Back to dashboard', 'డ్యాష్‌బోర్డ్‌కు తిరిగి')}</Button></div><small>{L('Sample profile · Not a scientific compatibility score', 'నమూనా ప్రొఫైల్ · శాస్త్రీయ అనుకూలత స్కోర్ కాదు')}</small></div></div>
}

function AppPage({
  page, profile, setProfile, answers, setAnswers, interests, setInterests, traits, setTraits,
  threshold, setThreshold, friends, setFriends, messages, setMessages, blocked, setBlocked,
  completedChallenges, setCompletedChallenges, gamesPlayed, setGamesPlayed, matching,
  demoCoins, setDemoCoins, sentGifts, onOpenGift, notifications, setNotifications, onNotify,
  reports, setReports, chatPersonId, setChatPersonId,
}) {
  const navigate = useNavigate()
  const blockedNorm = blocked.map(normalizePerson)
  if (page === 'dashboard') return <Dashboard {...{ profile, matching, answers, interests, navigate, completedChallenges }} />
  if (page === 'arena') return <GamingZone {...{ profile }} />
  if (page === 'mind-test') return <MindTest {...{ answers, setAnswers, navigate }} />
  if (page === 'thought-questions') return <ThoughtQuestions {...{ answers, setAnswers }} />
  if (page === 'interests') return <InterestSelection {...{ interests, setInterests }} />
  if (page === 'personality-quiz') return <PersonalityQuiz {...{ traits, setTraits }} />
  if (page === 'ai-analysis') return <Analysis {...{ matching, navigate }} />
  if (page === 'mind-results') return <MindResults {...{ matching, threshold, navigate }} />
  if (page === 'rooms') return <LiveRoomsHub {...{ navigate, onOpenGift }} />
  if (page === 'radio') return <SynkRadioPage {...{ onNotify }} />
  if (page === 'gifts') return <VirtualGiftsPage {...{ demoCoins, setDemoCoins, sentGifts, onOpenGift }} />
  if (page === 'create-room') return <CreateRoom />
  if (page === 'join-room') return <JoinRoom {...{ navigate }} />
  if (page === 'games') return <Games {...{ gamesPlayed, setGamesPlayed }} />
  if (page === 'activities') return <Activities />
  if (page === 'mind-map') return <MindMap />
  if (page === 'profile') return <Profile {...{ profile, setProfile, interests, navigate }} />
  if (page === 'connection-room') return <ConnectionRoom {...{ matching, navigate, friends, setFriends, blocked, setBlocked }} />
  if (page === 'live-chat') return <Chat {...{ messages, setMessages, blockedIds: blockedNorm, chatPersonId, setChatPersonId, onOpenGift, onNotify, navigate, profile }} />
  if (page === 'voice-video') return <VoiceVideo />
  if (page === 'daily-challenges') return <DailyChallenges {...{ completedChallenges, setCompletedChallenges }} />
  if (page === 'friends') return <FindFriendsHub {...{ answers, interests, traits, friends, setFriends, blocked, setBlocked, navigate, onOpenGift, onNotify, onSelectChatPerson: setChatPersonId }} />
  if (page === 'leaderboard') return <Leaderboard />
  if (page === 'achievements') return <Achievements {...{ completedChallenges, answers, interests, messages, gamesPlayed }} />
  if (page === 'notifications') return <Notifications {...{ notifications, setNotifications }} />
  if (page === 'settings') return <SettingsPage {...{ threshold, setThreshold }} />
  if (page === 'privacy') return <Privacy {...{ blocked, setBlocked, reports, setReports, onNotify }} />
  if (page === 'admin') return <Admin />
  return <Navigate to="/app/dashboard" replace />
}

const DEFAULT_NOTIFICATIONS = [
  { id: 'welcome-match', icon: 'sparkles', link: 'friends', read: false, title: { en: 'Find Friends & Smart Matching are live.', te: 'స్నేహితులను కనుగొనండి & స్మార్ట్ మ్యాచింగ్ సిద్ధంగా ఉన్నాయి.' }, copy: { en: 'Discover demo profiles that share your interests.', te: 'మీ ఆసక్తులు కలిసే డెమో ప్రొఫైళ్లను కనుగొనండి.' }, time: { en: 'Just now', te: 'ఇప్పుడే' } },
  { id: 'welcome-radio', icon: 'target', link: 'radio', read: false, title: { en: 'Synk Radio audio stages are open.', te: 'సింక్ రేడియో ఆడియో వేదికలు తెరిచాయి.' }, copy: { en: 'Preview live-style topic discussions in English & Telugu.', te: 'ఇంగ్లీష్ & తెలుగులో ఆడియో చర్చలను ప్రివ్యూ చేయండి.' }, time: { en: 'Today', te: 'ఈరోజు' } },
  { id: 'welcome-gifts', icon: 'gift', link: 'gifts', read: true, title: { en: 'You received 250 demo coins!', te: 'మీకు 250 డెమో కాయిన్స్ అందాయి!' }, copy: { en: 'Send virtual gifts to friends anytime.', te: 'స్నేహితులకు ఎప్పుడైనా వర్చువల్ బహుమతులు పంపండి.' }, time: { en: 'Yesterday', te: 'నిన్న' } },
]

function App() {
  const { lang, L } = useLang()
  const [profile, setProfile] = useStoredState('profile', { name: '', bio: '', email: '', avatar: { preset: 'violet' } })
  const [answers, setAnswers] = useStoredState('answers', {})
  const [rawInterests, setInterests] = useStoredState('interests', [])
  const interests = useMemo(() => [...new Set(rawInterests.map(normalizeInterestId))], [rawInterests])
  const [traits, setTraits] = useStoredState('traits', [null, null, null, null])
  const [threshold, setThreshold] = useStoredState('threshold', 65)
  const [friends, setFriends] = useStoredState('friends', [])
  const [blocked, setBlocked] = useStoredState('blocked', [])
  const [reports, setReports] = useStoredState('reports', [])
  const [demoCoins, setDemoCoins] = useStoredState('demo_coins', 250)
  const [sentGifts, setSentGifts] = useStoredState('sent_gifts', [])
  const [notifications, setNotifications] = useStoredState('notifications_feed', DEFAULT_NOTIFICATIONS)
  const [chatPersonId, setChatPersonId] = useState('Nova')
  const [giftTarget, setGiftTarget] = useState(null)
  const [giftToast, setGiftToast] = useState('')
  const [messages, setMessages] = useStoredState('messages', [
    { from: 'nova', peer: 'Nova', text: L('Hey Alex! I noticed we both picked curiosity as a favorite. What’s something you’ve been wanting to try?', 'హాయ్ అలెక్స్! మన ఇద్దరికీ కుతూహలం ఇష్టమని గమనించాను. ఈ మధ్య మీరు ప్రయత్నించాలని అనుకుంటున్న విషయం ఏమిటి?'), time: '10:18' },
    { from: 'you', peer: 'Nova', text: L('I’d love to find a new trail and take my camera along.', 'నా కెమెరాతో కొత్త ట్రయల్‌కు వెళ్లాలని ఉంది.'), time: '10:21' },
  ])
  const [completedChallenges, setCompletedChallenges] = useStoredState('completed', [])
  const [gamesPlayed, setGamesPlayed] = useStoredState('gamesPlayed', 0)
  const matching = useMemo(() => matchProfile({
    answers,
    sampleAnswers: getSampleAnswers(lang),
    questionById,
    interests,
    sampleInterests: SAMPLE_PROFILE.interests,
    traits,
    sampleTraits: SAMPLE_PROFILE.traits,
    lang,
  }), [answers, interests, traits, lang])

  const onNotify = payload => {
    setNotifications(curr => [
      { id: `${Date.now()}-${Math.random()}`, read: false, time: { en: 'Just now', te: 'ఇప్పుడే' }, ...payload },
      ...curr.slice(0, 19),
    ])
  }
  const onSendGift = ({ giftId, toId, note }) => {
    const gift = GIFT_CATALOG.find(g => g.id === giftId) || GIFT_CATALOG[0]
    const person = DEMO_PEOPLE.find(p => p.id === toId) || DEMO_PEOPLE[0]
    if (demoCoins < gift.cost) return
    setDemoCoins(c => c - gift.cost)
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setSentGifts(curr => [{ giftId, toId, note, time }, ...curr])
    setGiftToast(L(`${gift.emoji} Sent ${gift.name.en} to ${person.name.en}!`, `${gift.emoji} ${person.name.te}కి ${gift.name.te} పంపబడింది!`))
    setTimeout(() => setGiftToast(''), 2800)
    onNotify({
      icon: 'gift',
      link: 'gifts',
      title: { en: `Sent ${gift.name.en} to ${person.name.en}`, te: `${person.name.te}కి ${gift.name.te} పంపబడింది` },
      copy: { en: note || 'Demo gift sent locally.', te: note || 'డెమో బహుమతి స్థానికంగా పంపబడింది.' },
    })
  }
  const unreadCount = notifications.filter(n => !n.read).length

  return <>
    <Routes>
      <Route path="/" element={<Landing profile={profile} />} />
      <Route path="/login" element={<AuthPage setProfile={setProfile} />} />
      <Route path="/register" element={<AuthPage register setProfile={setProfile} />} />
      <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />
      <Route path="/app/:page" element={<AppRoute {...{ profile, setProfile, answers, setAnswers, interests, setInterests, traits, setTraits, threshold, setThreshold, friends, setFriends, messages, setMessages, blocked, setBlocked, completedChallenges, setCompletedChallenges, gamesPlayed, setGamesPlayed, matching, demoCoins, setDemoCoins, sentGifts, onOpenGift: setGiftTarget, notifications, setNotifications, onNotify, reports, setReports, chatPersonId, setChatPersonId, unreadCount }} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    {giftTarget && (
      <GiftPickerModal
        targetId={giftTarget}
        demoCoins={demoCoins}
        onClose={() => setGiftTarget(null)}
        onSendGift={onSendGift}
      />
    )}
    {giftToast && <div className="gift-toast">{giftToast}</div>}
  </>
}
function AppRoute(props) {
  const { page } = useParams()
  const navigate = useNavigate()
  const valid = Object.hasOwn(pageTitles, page)
  if (!valid) return <Navigate to="/app/dashboard" replace />
  if (page === 'celebration') return <AppShell page="mind-results" profile={props.profile} unreadCount={props.unreadCount}><MatchCelebration matching={props.matching} navigate={navigate} /></AppShell>
  return <AppShell page={page} profile={props.profile} unreadCount={props.unreadCount}><AppPage page={page} {...props} /></AppShell>
}

export default App
