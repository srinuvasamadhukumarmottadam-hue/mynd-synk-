import { useMemo, useState } from 'react'
import {
  ArrowLeft, ArrowRight, Check, Coins, Gift, Hand, Headphones, Heart,
  MessageCircle, Mic, MicOff, Plus, Radio, Search, Send, Shield,
  ShieldCheck, Sparkles as SparklesIcon, Swords, Orbit, Users, Volume2, X,
} from 'lucide-react'
import { useLang } from '../lib/i18n.jsx'
import { getInterestLabel, questionById } from '../data/questions.js'
import { getSampleAnswers, matchProfile } from '../lib/matching.js'
import {
  AVATAR_PRESETS, DEMO_PEOPLE, GIFT_CATALOG, LANGUAGE_LABELS, LIVE_ROOMS, RADIO_ROOMS,
} from '../data/social.js'

const normalizePerson = name => (name === 'నోవా' ? 'Nova' : name)
const getPerson = id => DEMO_PEOPLE.find(p => p.id === id) || DEMO_PEOPLE[0]

export function AvatarCircle({ avatar, name = 'M', size = 40, className = '' }) {
  const initial = (name || 'M').slice(0, 1).toUpperCase()
  if (avatar?.photo) {
    return (
      <span className={`av-circle ${className}`} style={{ width: size, height: size }}>
        <img src={avatar.photo} alt={name} />
      </span>
    )
  }
  const preset = AVATAR_PRESETS.find(p => p.id === avatar?.preset)
  if (preset) {
    return (
      <span
        className={`av-circle ${className}`}
        style={{ width: size, height: size, background: preset.bg, fontSize: Math.round(size * 0.48) }}
      >
        {preset.emoji}
      </span>
    )
  }
  return (
    <span className={`av-circle av-default ${className}`} style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}>
      {initial}
    </span>
  )
}

export function GiftPickerModal({ targetId, demoCoins, onClose, onSendGift }) {
  const { lang, L } = useLang()
  const [selectedGift, setSelectedGift] = useState(GIFT_CATALOG[0].id)
  const [recipient, setRecipient] = useState(targetId || 'Nova')
  const [note, setNote] = useState('')
  const gift = GIFT_CATALOG.find(g => g.id === selectedGift) || GIFT_CATALOG[0]
  const canAfford = demoCoins >= gift.cost
  const person = getPerson(recipient)

  return (
    <div className="gift-modal-backdrop" onClick={onClose}>
      <div className="gift-modal card" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="gift-modal-head">
          <div>
            <div className="eyebrow">{L('VIRTUAL GIFTS · DEMO', 'వర్చువల్ బహుమతులు · డెమో')}</div>
            <h3>{L(`Send a gift to ${person.name.en}`, `${person.name.te}కి బహుమతి పంపండి`)}</h3>
          </div>
          <span className="coin-pill"><Coins size={14} /> {demoCoins}</span>
          <button type="button" className="circle-icon-button" onClick={onClose} aria-label={L('Close', 'మూసివేయి')}><X size={16} /></button>
        </div>

        <label className="form-label">
          {L('Recipient', 'స్వీకరించేవారు')}
          <select value={recipient} onChange={e => setRecipient(e.target.value)}>
            {DEMO_PEOPLE.map(p => (
              <option key={p.id} value={p.id}>{p.name[lang]}</option>
            ))}
          </select>
        </label>

        <div className="gift-picker-grid">
          {GIFT_CATALOG.map(item => (
            <button
              type="button"
              key={item.id}
              className={`gift-tile gift-tone-${item.tone} ${selectedGift === item.id ? 'selected' : ''}`}
              onClick={() => setSelectedGift(item.id)}
            >
              <span className="gift-emoji">{item.emoji}</span>
              <b>{item.name[lang]}</b>
              <small><Coins size={11} /> {item.cost}</small>
            </button>
          ))}
        </div>

        <label className="form-label">
          {L('Add a short note (optional)', 'చిన్న సందేశం (ఐచ్ఛికం)')}
          <input
            value={note}
            onChange={e => setNote(e.target.value)}
            maxLength={80}
            placeholder={L('Nice talking to you!', 'మీతో మాట్లాడటం బాగుంది!')}
          />
        </label>

        <div className="gift-modal-foot">
          <small>{L('Demo coins only — no real money used.', 'డెమో కాయిన్స్ మాత్రమే — నిజమైన డబ్బు ఉపయోగించబడదు.')}</small>
          <button
            type="button"
            className="button button-primary"
            disabled={!canAfford}
            onClick={() => {
              onSendGift({ giftId: gift.id, toId: recipient, note: note.trim() })
              onClose()
            }}
          >
            <Gift size={15} />
            {canAfford ? L(`Send ${gift.emoji} (${gift.cost})`, `${gift.emoji} పంపండి (${gift.cost})`) : L('Not enough coins', 'కాయిన్స్ సరిపోవు')}
          </button>
        </div>
      </div>
    </div>
  )
}

export function FindFriendsHub({
  answers, interests, traits, friends, setFriends, blocked, setBlocked,
  navigate, onOpenGift, onNotify, onSelectChatPerson,
}) {
  const { lang, L } = useLang()
  const [tab, setTab] = useState('discover')
  const [query, setQuery] = useState('')
  const [langFilter, setLangFilter] = useState('all')

  const normFriends = friends.map(normalizePerson)
  const normBlocked = blocked.map(normalizePerson)

  const scoredPeople = useMemo(() => {
    const sampleAns = getSampleAnswers(lang)
    return DEMO_PEOPLE
      .filter(p => !normBlocked.includes(p.id))
      .map(p => {
        const res = matchProfile({
          answers,
          sampleAnswers: sampleAns,
          questionById,
          interests,
          sampleInterests: p.interests,
          traits,
          sampleTraits: p.traits,
          lang,
        })
        return { ...p, matchPct: res.total, commonInterests: res.commonInterests }
      })
      .sort((a, b) => b.matchPct - a.matchPct)
  }, [answers, interests, traits, lang, normBlocked])

  const filtered = scoredPeople.filter(p => {
    if (langFilter !== 'all' && !p.languages.includes(langFilter)) return false
    if (!query.trim()) return true
    const ql = query.toLowerCase()
    const hay = `${p.name.en} ${p.name.te} ${p.tagline.en} ${p.tagline.te} ${p.interests.map(id => `${id} ${getInterestLabel(id, 'te')}`).join(' ')}`.toLowerCase()
    return hay.includes(ql)
  })

  const toggleFriend = person => {
    const already = normFriends.includes(person.id)
    setFriends(current => {
      const norm = current.map(normalizePerson)
      return norm.includes(person.id) ? norm.filter(id => id !== person.id) : [...norm, person.id]
    })
    if (!already) {
      onNotify({
        icon: 'heart',
        link: 'friends',
        title: {
          en: `Friend request sent to ${person.name.en}.`,
          te: `${person.name.te}కి ఫ్రెండ్ రిక్వెస్ట్ పంపబడింది.`,
        },
        copy: {
          en: 'Demo profile — saved locally in your browser.',
          te: 'డెమో ప్రొఫైల్ — మీ బ్రౌజర్‌లో స్థానికంగా సేవ్ అయింది.',
        },
      })
    }
  }

  return <>
    <div className="section-title">
      <div>
        <div className="eyebrow">{L('FIND FRIENDS & SMART MATCHING', 'స్నేహితులను కనుగొనండి & స్మార్ట్ మ్యాచింగ్')}</div>
        <h1>{L('Discover minds on your wavelength.', 'మీ తరంగంపై ఉండే వ్యక్తులను కనుగొనండి.')}</h1>
        <p>{L('Explore demo profiles sorted by smart interest similarity. Real live players require a connected server.', 'స్మార్ట్ ఆసక్తుల సారూప్యతతో క్రమబద్ధీకరించిన డెమో ప్రొఫైళ్లను అన్వేషించండి. నిజమైన లైవ్ ప్లేయర్లకు సర్వర్ అవసరం.')}</p>
      </div>
      <span className="pill pill-cyan"><span className="demo-led" /> {L('SMART MATCHING', 'స్మార్ట్ మ్యాచింగ్')}</span>
    </div>

    <div className="friends-tabs">
      <button className={tab === 'discover' ? 'selected' : ''} onClick={() => setTab('discover')}>
        {L('Discover', 'కనుగొనండి')} <span>{filtered.length}</span>
      </button>
      <button className={tab === 'all' ? 'selected' : ''} onClick={() => setTab('all')}>
        {L('My Friends', 'నా స్నేహితులు')} <span>{normFriends.length}</span>
      </button>
      <button className={tab === 'requests' ? 'selected' : ''} onClick={() => setTab('requests')}>
        {L('Requests', 'అభ్యర్థనలు')} <span>0</span>
      </button>
    </div>

    {tab === 'discover' && <>
      <section className="card library-tools">
        <div className="search-field">
          <Search size={16} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={L('Search people or interests…', 'వ్యక్తులను లేదా ఆసక్తులను వెతకండి…')}
          />
        </div>
        <div className="select-wrap">
          <select value={langFilter} onChange={e => setLangFilter(e.target.value)}>
            <option value="all">{L('All languages', 'అన్ని భాషలు')}</option>
            <option value="en">{L('English', 'ఇంగ్లీష్')}</option>
            <option value="te">{L('Telugu', 'తెలుగు')}</option>
            <option value="hi">{L('Hindi', 'హిందీ')}</option>
          </select>
        </div>
      </section>

      <div className="discover-grid">
        {filtered.map(person => {
          const isFriend = normFriends.includes(person.id)
          return (
            <section className="card discover-card" key={person.id}>
              <div className="discover-top">
                <span className="discover-avatar" style={{ background: person.gradient }}>{person.initial[lang]}</span>
                <div className="discover-meta">
                  <h3>{person.name[lang]}</h3>
                  <small><span className="demo-led" /> {person.mood[lang]}</small>
                </div>
                <span className="match-badge">
                  <b>{person.matchPct}%</b>
                  <small>{L('match', 'మ్యాచ్')}</small>
                </span>
              </div>
              <p className="discover-bio">{person.tagline[lang]}</p>
              <div className="discover-tags">
                {person.interests.slice(0, 4).map(intId => (
                  <span key={intId} className={`pill ${person.commonInterests.includes(intId) ? 'pill-cyan' : ''}`}>
                    {getInterestLabel(intId, lang)}
                  </span>
                ))}
              </div>
              <div className="discover-langs">
                {person.languages.map(code => (
                  <small key={code}>🌐 {LANGUAGE_LABELS[code]?.[lang] || code}</small>
                ))}
              </div>
              <div className="discover-actions">
                <button
                  type="button"
                  className={`button ${isFriend ? 'button-secondary' : 'button-primary'}`}
                  onClick={() => toggleFriend(person)}
                >
                  {isFriend ? <><Check size={14} /> {L('Added', 'జోడించబడింది')}</> : <><Heart size={14} /> {L('Connect', 'కనెక్ట్')}</>}
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => { onSelectChatPerson(person.id); navigate('/app/live-chat') }}
                  title={L('Private Chat', 'ప్రైవేట్ చాట్')}
                >
                  <MessageCircle size={14} /> {L('Chat', 'చాట్')}
                </button>
                <button
                  type="button"
                  className="circle-icon-button"
                  onClick={() => onOpenGift(person.id)}
                  title={L('Send gift', 'బహుమతి పంపండి')}
                  aria-label={L('Send gift', 'బహుమతి పంపండి')}
                >
                  <Gift size={15} />
                </button>
                <button
                  type="button"
                  className="circle-icon-button"
                  onClick={() => {
                    setBlocked(current => [...new Set([...current.map(normalizePerson), person.id])])
                    onNotify({
                      icon: 'shield',
                      link: 'privacy',
                      title: { en: `${person.name.en} moved to block list.`, te: `${person.name.te} బ్లాక్ జాబితాలో చేర్చబడ్డారు.` },
                      copy: { en: 'You can unblock anytime in Safety Centre.', te: 'భద్రతా కేంద్రంలో ఎప్పుడైనా అన్‌బ్లాక్ చేయవచ్చు.' },
                    })
                  }}
                  title={L('Block', 'బ్లాక్')}
                  aria-label={L('Block', 'బ్లాక్')}
                >
                  <Shield size={14} />
                </button>
              </div>
            </section>
          )
        })}
        {filtered.length === 0 && (
          <section className="card empty-state">{L('No matching profiles found. Try clearing filters.', 'సరిపోయే ప్రొఫైళ్లు దొరకలేదు. ఫిల్టర్లు తొలగించి చూడండి.')}</section>
        )}
      </div>
    </>}

    {tab === 'all' && (
      normFriends.length ? (
        <div className="friend-list-stack">
          {normFriends.map(id => {
            const p = getPerson(id)
            return (
              <section className="card friend-row" key={id}>
                <span className="discover-avatar" style={{ width: 40, height: 40, fontSize: 15, background: p.gradient }}>{p.initial[lang]}</span>
                <div>
                  <b>{p.name[lang]}</b>
                  <small>{L('Sample profile · saved locally', 'నమూనా ప్రొఫైల్ · స్థానికంగా సేవ్ అయింది')}</small>
                </div>
                <span className="pill pill-cyan">{L('Connected', 'కనెక్ట్ అయ్యారు')}</span>
                <button type="button" className="button button-secondary" onClick={() => { onSelectChatPerson(id); navigate('/app/live-chat') }}>
                  <MessageCircle size={14} /> {L('Chat', 'చాట్')}
                </button>
                <button type="button" className="circle-icon-button" onClick={() => onOpenGift(id)} title={L('Send gift', 'బహుమతి పంపండి')}>
                  <Gift size={15} />
                </button>
                <button type="button" className="circle-icon-button" onClick={() => setFriends(current => current.map(normalizePerson).filter(x => x !== id))}>
                  <X size={15} />
                </button>
              </section>
            )
          })}
        </div>
      ) : (
        <section className="card friends-empty">
          <div className="friends-empty-icon"><Heart size={20} /></div>
          <h3>{L('No friends added yet.', 'ఇంకా స్నేహితులు జోడించబడలేదు.')}</h3>
          <p>{L('Switch to Discover to connect with demo profiles that share your interests.', 'మీ ఆసక్తులు కలిసే డెమో ప్రొఫైళ్లతో కనెక్ట్ అవ్వడానికి కనుగొనండి ట్యాబ్‌కు వెళ్లండి.')}</p>
          <button type="button" className="button button-primary" onClick={() => setTab('discover')}>
            {L('Discover people', 'వ్యక్తులను కనుగొనండి')} <ArrowRight size={14} />
          </button>
        </section>
      )
    )}

    {tab === 'requests' && (
      <section className="card friends-empty">
        <div className="friends-empty-icon"><Heart size={20} /></div>
        <h3>{L('No pending requests.', 'పెండింగ్ అభ్యర్థనలు లేవు.')}</h3>
        <p>{L('Requests appear here when both people choose to connect.', 'ఇద్దరూ కనెక్ట్ కావాలని ఎంచుకున్నప్పుడు అభ్యర్థనలు ఇక్కడ కనిపిస్తాయి.')}</p>
      </section>
    )}
  </>
}

export function SynkRadioPage({ onNotify }) {
  const { lang, L } = useLang()
  const [activeRoomId, setActiveRoomId] = useState(null)
  const [muted, setMuted] = useState(true)
  const [handRaised, setHandRaised] = useState(false)
  const [reaction, setReaction] = useState('')

  const active = RADIO_ROOMS.find(r => r.id === activeRoomId)

  const sendReaction = emoji => {
    setReaction(emoji)
    setTimeout(() => setReaction(''), 1400)
  }

  if (active) {
    return <>
      <button type="button" className="back-link" onClick={() => { setActiveRoomId(null); setHandRaised(false); setMuted(true) }}>
        <ArrowLeft size={15} /> {L('All Synk Radio stages', 'అన్ని సింక్ రేడియో వేదికలు')}
      </button>
      <div className="section-title">
        <div>
          <div className="eyebrow">{L('SYNK RADIO · LIVE AUDIO PREVIEW', 'సింక్ రేడియో · లైవ్ ఆడియో ప్రివ్యూ')}</div>
          <h1>{active.title[lang]}</h1>
          <p>{active.topic[lang]}</p>
        </div>
        <span className="pill pill-green"><span className="live-dot" /> {active.listeners} {L('listening (demo)', 'వింటున్నారు (డెమో)')}</span>
      </div>

      <section className="card radio-stage">
        <div className="radio-stage-top">
          <div className="wave-bars" aria-hidden="true">
            <i /><i /><i /><i /><i /><i /><i />
          </div>
          <span>{L('Audio preview stage · No live mic stream is broadcast', 'ఆడియో ప్రివ్యూ వేదిక · లైవ్ మైక్ ప్రసారం లేదు')}</span>
          {reaction && <span className="radio-pop-reaction">{reaction}</span>}
        </div>

        <div className="radio-speakers-grid">
          {active.speakers.map((spId, idx) => {
            const p = getPerson(spId)
            const isHost = spId === active.host
            return (
              <div className={`radio-speaker ${idx === 0 ? 'speaking' : ''}`} key={spId}>
                <span className="radio-speaker-av" style={{ background: p.gradient }}>
                  {p.initial[lang]}
                  {idx === 0 && <i className="speaker-ring" />}
                </span>
                <b>{p.name[lang]}</b>
                <small>{isHost ? L('Host · demo', 'హోస్ట్ · డెమో') : L('Speaker · demo', 'స్పీకర్ · డెమో')}</small>
              </div>
            )
          })}
          <div className={`radio-speaker ${!muted ? 'speaking' : ''}`}>
            <span className="radio-speaker-av av-you">
              {L('Y', 'మీ')}
              {handRaised && <span className="hand-badge">✋</span>}
            </span>
            <b>{L('You', 'మీరు')}</b>
            <small>{handRaised ? L('Hand raised', 'చేయి ఎత్తారు') : muted ? L('Listener · muted', 'శ్రోత · మ్యూట్') : L('Mic ready (local)', 'మైక్ సిద్ధం')}</small>
          </div>
        </div>

        <div className="radio-controls">
          <button type="button" className={`button ${muted ? 'button-secondary' : 'button-primary'}`} onClick={() => setMuted(!muted)}>
            {muted ? <MicOff size={16} /> : <Mic size={16} />}
            {muted ? L('Unmute (preview)', 'అన్‌మ్యూట్ (ప్రివ్యూ)') : L('Mute', 'మ్యూట్')}
          </button>
          <button
            type="button"
            className={`button ${handRaised ? 'button-primary' : 'button-secondary'}`}
            onClick={() => {
              const next = !handRaised
              setHandRaised(next)
              if (next) {
                onNotify({
                  icon: 'target',
                  link: 'radio',
                  title: { en: `Raised hand in ${active.title.en}`, te: `${active.title.te}లో చేయి ఎత్తారు` },
                  copy: { en: 'Host controls need a real audio server.', te: 'హోస్ట్ నియంత్రణలకు లైవ్ ఆడియో సర్వర్ అవసరం.' },
                })
              }
            }}
          >
            <Hand size={16} /> {handRaised ? L('Lower hand', 'చేయి దించండి') : L('Raise hand', 'చేయి ఎత్తండి')}
          </button>
          <div className="radio-react-row">
            {['👏', '❤️', '🔥', '😂', '✨'].map(e => (
              <button type="button" key={e} className="circle-icon-button" onClick={() => sendReaction(e)}>{e}</button>
            ))}
          </div>
          <button type="button" className="button button-danger" onClick={() => setActiveRoomId(null)}>
            {L('Leave', 'బయటకు వెళ్లండి')}
          </button>
        </div>
      </section>
    </>
  }

  return <>
    <div className="section-title">
      <div>
        <div className="eyebrow">{L('SYNK RADIO · AUDIO DISCUSSIONS', 'సింక్ రేడియో · ఆడియో చర్చలు')}</div>
        <h1>{L('Tune into live audio hangouts.', 'లైవ్ ఆడియో చర్చలలో చేరండి.')}</h1>
        <p>{L('Inspired by group radio rooms — join thoughtful conversations, raise your hand, and react in real time. Stages below are demo previews.', 'గ్రూప్ రేడియో రూమ్‌ల స్ఫూర్తితో — ఆలోచనాత్మక చర్చలలో చేరండి, చేయి ఎత్తండి మరియు స్పందించండి. కిందివి డెమో ప్రివ్యూలు.')}</p>
      </div>
      <span className="pill pill-purple"><Radio size={12} /> {L('4 DEMO STAGES', '4 డెమో వేదికలు')}</span>
    </div>

    <div className="radio-grid">
      {RADIO_ROOMS.map(room => (
        <section className={`card radio-card radio-tone-${room.tone}`} key={room.id}>
          <div className="radio-card-head">
            <span className="pill pill-green"><span className="live-dot" /> {room.tag[lang]}</span>
            <small><Headphones size={13} /> {room.listeners}</small>
          </div>
          <h3>{room.title[lang]}</h3>
          <p>{room.topic[lang]}</p>
          <div className="radio-card-speakers">
            <div className="speaker-stack">
              {room.speakers.map(spId => {
                const p = getPerson(spId)
                return <span key={spId} style={{ background: p.gradient }}>{p.initial[lang]}</span>
              })}
            </div>
            <small>{L(`Hosted by ${getPerson(room.host).name.en}`, `హోస్ట్: ${getPerson(room.host).name.te}`)}</small>
          </div>
          <button
            type="button"
            className="button button-primary"
            onClick={() => {
              setActiveRoomId(room.id)
              onNotify({
                icon: 'sparkles',
                link: 'radio',
                title: { en: `Joined ${room.title.en}`, te: `${room.title.te}లో చేరారు` },
                copy: { en: 'Preview mode — connect an audio backend for real voice.', te: 'ప్రివ్యూ మోడ్ — నిజమైన వాయిస్‌కు ఆడియో బ్యాకెండ్ అవసరం.' },
              })
            }}
          >
            <Volume2 size={15} /> {L('Listen in', 'వినడానికి చేరండి')} <ArrowRight size={14} />
          </button>
        </section>
      ))}
    </div>
  </>
}

export function VirtualGiftsPage({ demoCoins, setDemoCoins, sentGifts, onOpenGift }) {
  const { lang, L } = useLang()
  return <>
    <div className="section-title">
      <div>
        <div className="eyebrow">{L('VIRTUAL GIFTS · DEMO WALLET', 'వర్చువల్ బహుమతులు · డెమో వాలెట్')}</div>
        <h1>{L('Send a spark to a friend.', 'స్నేహితుడికి చిన్న మెరుపు పంపండి.')}</h1>
        <p>{L('Celebrate shared answers, funny moments, or kind chats with playful virtual gifts. Uses demo coins only.', 'ఉమ్మడి సమాధానాలు, సరదా క్షణాలు లేదా మంచి చాట్‌లను వర్చువల్ బహుమతులతో జరుపుకోండి. డెమో కాయిన్స్ మాత్రమే.')}</p>
      </div>
      <div className="gift-wallet-bar">
        <span className="coin-pill"><Coins size={15} /> {demoCoins} {L('demo coins', 'డెమో కాయిన్స్')}</span>
        <button type="button" className="button button-secondary" onClick={() => setDemoCoins(c => c + 100)}>
          <Plus size={14} /> {L('+100 demo coins', '+100 డెమో కాయిన్స్')}
        </button>
      </div>
    </div>

    <div className="gift-shop-grid">
      {GIFT_CATALOG.map(gift => (
        <section className={`card gift-shop-card gift-tone-${gift.tone}`} key={gift.id}>
          <span className="gift-shop-emoji">{gift.emoji}</span>
          <h3>{gift.name[lang]}</h3>
          <p>{gift.note[lang]}</p>
          <div className="gift-shop-foot">
            <span className="coin-pill"><Coins size={13} /> {gift.cost}</span>
            <button type="button" className="button button-primary" onClick={() => onOpenGift('Nova')}>
              <Gift size={14} /> {L('Send gift', 'పంపండి')}
            </button>
          </div>
        </section>
      ))}
    </div>

    <section className="card gift-history-card">
      <div className="card-heading">
        <div>
          <div className="eyebrow">{L('RECENT ACTIVITY', 'ఇటీవలి కార్యకలాపాలు')}</div>
          <h3>{L('Gifts you sent', 'మీరు పంపిన బహుమతులు')}</h3>
        </div>
        <SparklesIcon size={18} className="muted-icon" />
      </div>
      {sentGifts.length ? (
        <div className="gift-history-list">
          {sentGifts.map((entry, idx) => {
            const g = GIFT_CATALOG.find(item => item.id === entry.giftId) || GIFT_CATALOG[0]
            const p = getPerson(entry.toId)
            return (
              <div className="gift-history-row" key={`${entry.time}-${idx}`}>
                <span className="gift-history-emoji">{g.emoji}</span>
                <div>
                  <b>{L(`${g.name.en} → ${p.name.en}`, `${g.name.te} → ${p.name.te}`)}</b>
                  <small>{entry.note || L('Sent locally in preview', 'ప్రివ్యూలో స్థానికంగా పంపబడింది')}</small>
                </div>
                <time>{entry.time}</time>
              </div>
            )
          })}
        </div>
      ) : (
        <p className="empty-copy">{L('No gifts sent yet. Pick one above to brighten a demo friend’s day!', 'ఇంకా బహుమతులు పంపలేదు. పైన ఒకదాన్ని ఎంచుకుని డెమో స్నేహితుడికి పంపండి!')}</p>
      )}
    </section>
  </>
}

export function LiveRoomsHub({ navigate, onOpenGift }) {
  const { lang, L } = useLang()
  const [activeRoomId, setActiveRoomId] = useState(null)
  const [roomMessages, setRoomMessages] = useState({})
  const [draft, setDraft] = useState('')
  const room = LIVE_ROOMS.find(r => r.id === activeRoomId)

  if (room) {
    const msgs = roomMessages[room.id] || [{ from: room.members[0], text: room.starter[lang], time: '10:20' }]
    const send = e => {
      e.preventDefault()
      if (!draft.trim()) return
      setRoomMessages(curr => ({
        ...curr,
        [room.id]: [...msgs, { from: 'you', text: draft.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }],
      }))
      setDraft('')
    }
    return <>
      <button type="button" className="back-link" onClick={() => setActiveRoomId(null)}>
        <ArrowLeft size={15} /> {L('All live rooms', 'అన్ని లైవ్ రూమ్స్')}
      </button>
      <div className="section-title">
        <div>
          <div className="eyebrow">{L('LIVE ROOM · GROUP PREVIEW', 'లైవ్ రూమ్ · గ్రూప్ ప్రివ్యూ')}</div>
          <h1>{room.title[lang]}</h1>
          <p>{room.category[lang]} · {L('Local demo room', 'స్థానిక డెమో రూమ్')}</p>
        </div>
        <button type="button" className="button button-secondary" onClick={() => onOpenGift(room.members[0])}>
          <Gift size={15} /> {L('Send gift', 'బహుమతి పంపండి')}
        </button>
      </div>
      <div className="live-room-layout">
        <section className="card chat-card" style={{ maxWidth: '100%' }}>
          <div className="chat-thread">
            {msgs.map((m, i) => {
              const isYou = m.from === 'you'
              const p = isYou ? null : getPerson(m.from)
              return (
                <div className={`chat-message ${isYou ? 'from-you' : 'from-nova'}`} key={i}>
                  <span className="message-avatar" style={p ? { background: p.gradient, color: '#fff' } : undefined}>
                    {isYou ? L('Y', 'మీ') : p.initial[lang]}
                  </span>
                  <div className="message-content">
                    <small>{isYou ? L('You', 'మీరు') : `${p.name[lang]} · ${L('demo', 'డెమో')}`}</small>
                    <p>{m.text}</p>
                    <time>{m.time}</time>
                  </div>
                </div>
              )
            })}
          </div>
          <form className="chat-composer" onSubmit={send}>
            <input value={draft} onChange={e => setDraft(e.target.value)} placeholder={L('Say something to the room…', 'రూమ్‌లో ఏదైనా చెప్పండి…')} />
            <button type="submit" disabled={!draft.trim()} aria-label={L('Send', 'పంపండి')}><Send size={17} /></button>
          </form>
        </section>
        <section className="card live-room-side">
          <div className="eyebrow">{L('IN THIS ROOM (DEMO)', 'ఈ రూమ్‌లో (డెమో)')}</div>
          <div className="room-members">
            {room.members.map(id => {
              const p = getPerson(id)
              return (
                <div className="room-member-row" key={id}>
                  <span className="discover-avatar" style={{ width: 32, height: 32, fontSize: 12, background: p.gradient }}>{p.initial[lang]}</span>
                  <span><b>{p.name[lang]}</b><small>{L('Sample participant', 'నమూనా సభ్యుడు')}</small></span>
                  <button type="button" className="circle-icon-button" onClick={() => onOpenGift(id)} title={L('Send gift', 'బహుమతి పంపండి')}><Gift size={14} /></button>
                </div>
              )
            })}
          </div>
          <div className="join-safe" style={{ marginTop: 14 }}><ShieldCheck size={14} /> {L('Real multiplayer rooms need a connected server.', 'నిజమైన మల్టీప్లేయర్ రూమ్‌లకు సర్వర్ అవసరం.')}</div>
        </section>
      </div>
    </>
  }

  return <>
    <div className="section-title">
      <div>
        <div className="eyebrow">{L('LIVE ROOMS · GROUP CONVERSATIONS', 'లైవ్ రూమ్స్ · గ్రూప్ సంభాషణలు')}</div>
        <h1>{L('Find a room to think in.', 'ఆలోచించడానికి ఒక రూమ్ కనుగొనండి.')}</h1>
        <p>{L('Rooms support 2–10 players. Step into a demo room to try group chat and reactions.', 'రూమ్స్ 2–10 మంది ప్లేయర్లకు మద్దతు ఇస్తాయి. గ్రూప్ చాట్ ప్రయత్నించడానికి డెమో రూమ్‌లోకి వెళ్లండి.')}</p>
      </div>
      <button type="button" className="button button-primary" onClick={() => navigate('/app/create-room')}><Plus size={15} /> {L('Create a room', 'రూమ్ సృష్టించండి')}</button>
    </div>
    <div className="lobby-notice">
      <span className="demo-led" />
      <div>
        <b>{L('Demo mode is on', 'డెమో మోడ్ ఆన్‌లో ఉంది')}</b>
        <p>{L('Room cards below are examples. They are not live online rooms.', 'కింది రూమ్ కార్డులు ఉదాహరణలు మాత్రమే. ఇవి ఆన్‌లైన్ రూమ్స్ కావు.')}</p>
      </div>
      <button type="button" className="button button-ghost" onClick={() => navigate('/app/join-room')}>{L('Have a code? Join', 'కోడ్ ఉందా? చేరండి')} <ArrowRight size={14} /></button>
    </div>
    <div className="room-card-grid">
      {LIVE_ROOMS.map((item, index) => {
        const Icon = index === 0 ? SparklesIcon : index === 1 ? Orbit : Swords
        return (
          <section className="card room-card" key={item.id}>
            <div className={`room-card-art ${item.color}`}><Icon size={24} /><span>{String(index + 1).padStart(2, '0')}</span><i /><i /><i /></div>
            <div className="room-card-content">
              <div className="room-category">{item.category[lang]}</div>
              <h3>{item.title[lang]}</h3>
              <div className="room-card-foot">
                <span><span className="demo-led" /> {item.members.length} {L('demo', 'డెమో')}</span>
                <button type="button" className="button button-secondary" onClick={() => setActiveRoomId(item.id)}>
                  {L('Enter room', 'రూమ్‌లోకి')} <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </section>
        )
      })}
    </div>
    <section className="card lobby-bottom">
      <div className="lobby-bottom-icon"><Users size={19} /></div>
      <div>
        <b>{L('Bring your own people', 'మీ వ్యక్తులను మీరే తీసుకురండి')}</b>
        <p>{L('Create a private room and share the code with someone you know.', 'ప్రైవేట్ రూమ్ సృష్టించి, ఆ కోడ్‌ను మీకు తెలిసిన వారితో పంచుకోండి.')}</p>
      </div>
      <button type="button" className="button button-secondary" onClick={() => navigate('/app/create-room')}>{L('Set up private room', 'ప్రైవేట్ రూమ్ ఏర్పాటు చేయండి')}</button>
    </section>
  </>
}
