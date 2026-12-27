import { useEffect, useRef, useState } from 'react'
import {
  BrainCircuit, Check, Copy, Crown, Flag, Gamepad2, Heart, KeyRound,
  LogOut, MessageCircle, Play, Plus, RefreshCw, Send, ShieldCheck,
  Sparkles, Users, Wifi, WifiOff,
} from 'lucide-react'
import { useLang } from '../lib/i18n.jsx'
import { getSocket, SERVER_URL } from '../services/socket.js'
import { MindMatch } from '../games/MindMatch.jsx'
import { MemorySync } from '../games/MemorySync.jsx'

export function GamingZone({ profile }) {
  const { L } = useLang()
  const socketRef = useRef(null)
  const [connected, setConnected] = useState(false)
  const [myId, setMyId] = useState('')
  const [publicRooms, setPublicRooms] = useState([])
  const [room, setRoom] = useState(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  // Create / Join form state
  const [playerName, setPlayerName] = useState(() => profile?.name || '')
  const [roomName, setRoomName] = useState('')
  const [game, setGame] = useState('mind-match')
  const [maxPlayers, setMaxPlayers] = useState(2)
  const [isPrivate, setIsPrivate] = useState(false)
  const [joinCode, setJoinCode] = useState('')
  const [chatText, setChatText] = useState('')
  const [reportedMsg, setReportedMsg] = useState('')
  const chatEndRef = useRef(null)

  const displayName = (playerName || profile?.name || L('Player', 'ప్లేయర్')).trim()

  useEffect(() => {
    const socket = getSocket()
    socketRef.current = socket

    const onConnect = () => {
      setConnected(true)
      setMyId(socket.id)
      setError('')
    }
    const onDisconnect = () => setConnected(false)
    const onRoomsList = list => setPublicRooms(Array.isArray(list) ? list : [])
    const onRoomUpdate = updated => setRoom(updated)

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('rooms:list', onRoomsList)
    socket.on('room:update', onRoomUpdate)

    if (socket.connected) onConnect()

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('rooms:list', onRoomsList)
      socket.off('room:update', onRoomUpdate)
    }
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [room?.chat?.length])

  const createRoom = (overrides = {}) => {
    const socket = socketRef.current
    if (!socket || !connected) {
      setError(L('Multiplayer server is offline.', 'మల్టీప్లేయర్ సర్వర్ ఆఫ్‌లైన్‌లో ఉంది.'))
      return
    }
    setError('')
    socket.emit('room:create', {
      playerName: displayName,
      roomName: overrides.roomName || roomName || (overrides.maxPlayers === 2 ? L('1-to-1 Synk Room', '1-టు-1 సింక్ రూమ్') : L('Group Synk Room', 'గ్రూప్ సింక్ రూమ్')),
      game: overrides.game || game,
      maxPlayers: overrides.maxPlayers ?? maxPlayers,
      isPrivate: overrides.isPrivate ?? isPrivate,
    }, res => {
      if (res?.ok) setRoom(res.room)
      else setError(res?.error || L('Could not create room', 'రూమ్ సృష్టించలేకపోయాం'))
    })
  }

  const joinRoomByCode = (codeVal, asSpectator = false) => {
    const socket = socketRef.current
    const clean = String(codeVal || joinCode).trim().toUpperCase()
    if (!clean) return
    setError('')
    socket.emit('room:join', { code: clean, playerName: displayName, asSpectator }, res => {
      if (res?.ok) {
        setRoom(res.room)
        setJoinCode('')
      } else {
        setError(res?.error || L('Room not found', 'రూమ్ కనుగొనబడలేదు'))
      }
    })
  }

  const leaveRoom = () => {
    if (room && socketRef.current) {
      socketRef.current.emit('room:leave', room.code)
    }
    setRoom(null)
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(room.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    }
  }

  const sendChat = e => {
    e.preventDefault()
    if (!chatText.trim() || !room) return
    socketRef.current.emit('chat:send', { code: room.code, text: chatText.trim() })
    setChatText('')
  }

  const reportHost = () => {
    const other = room.players.find(p => p.id !== myId) || room.players[0]
    socketRef.current.emit('safety:report', {
      code: room.code,
      targetName: other?.name || 'Unknown',
      reason: 'Reported from Gaming Zone room',
    }, () => {
      setReportedMsg(L('Report logged for moderation review.', 'రిపోర్ట్ మోడరేషన్ కోసం నమోదైంది.'))
      setTimeout(() => setReportedMsg(''), 2500)
    })
  }

  // Inside live multiplayer room
  if (room) {
    const isHost = room.hostId === myId
    const socket = socketRef.current
    return (
      <div className="gz-room-wrap">
        <div className="gz-room-top">
          <div>
            <div className="eyebrow">
              {room.mode === '1v1' ? L('1-TO-1 ARENA', '1-టు-1 ఎరీనా') : L('GROUP ARENA', 'గ్రూప్ ఎరీనా')}
              {' · '}
              {room.game === 'mind-match' ? L('MIND MATCH', 'మైండ్ మ్యాచ్') : L('MEMORY SYNC', 'మెమరీ సింక్')}
            </div>
            <h1>{room.name}</h1>
          </div>
          <div className="gz-room-actions">
            <button type="button" className="button button-secondary" onClick={copyCode}>
              {copied ? <Check size={14} /> : <Copy size={14} />} {room.code}
            </button>
            <button type="button" className="button button-secondary" onClick={reportHost}>
              <Flag size={14} /> {L('Report', 'రిపోర్ట్')}
            </button>
            <button type="button" className="button button-danger" onClick={leaveRoom}>
              <LogOut size={14} /> {L('Leave', 'బయటకు')}
            </button>
          </div>
        </div>
        {reportedMsg && <div className="gz-toast">{reportedMsg}</div>}

        <div className="gz-live-layout">
          <section className="card gz-stage-card">
            {room.phase === 'lobby' ? (
              <div className="gz-lobby-stage">
                <div className="gz-lobby-orb"><Gamepad2 size={38} /></div>
                <h2>{L('Waiting for players to sync in…', 'ప్లేయర్లు చేరే వరకు వేచి ఉన్నాం…')}</h2>
                <p>
                  {L(
                    `Share room code ${room.code} with a friend — or open another browser tab at this URL to play live!`,
                    `స్నేహితుడితో రూమ్ కోడ్ ${room.code} పంచుకోండి — లేదా మరొక బ్రౌజర్ ట్యాబ్ తెరిచి లైవ్ ఆడండి!`
                  )}
                </p>

                <div className="gz-game-switch">
                  <button
                    type="button"
                    disabled={!isHost}
                    className={`gz-switch-card ${room.game === 'mind-match' ? 'active' : ''}`}
                    onClick={() => isHost && setGame('mind-match')}
                  >
                    <Heart size={20} />
                    <b>{L('Mind Match', 'మైండ్ మ్యాచ్')}</b>
                    <small>{L('Predict each other’s answers', 'ఒకరి సమాధానాన్ని మరొకరు ఊహించండి')}</small>
                  </button>
                  <button
                    type="button"
                    disabled={!isHost}
                    className={`gz-switch-card ${room.game === 'memory-sync' ? 'active' : ''}`}
                    onClick={() => isHost && setGame('memory-sync')}
                  >
                    <BrainCircuit size={20} />
                    <b>{L('Memory Sync', 'మెమరీ సింక్')}</b>
                    <small>{L('3D card flip match battle', '3D కార్డుల జ్ఞాపకశక్తి ఆట')}</small>
                  </button>
                </div>

                {isHost ? (
                  <div className="gz-start-row">
                    <button
                      type="button"
                      className="button button-primary button-large"
                      onClick={() => socket.emit('game:start', { code: room.code, game: room.game })}
                    >
                      <Play size={16} fill="currentColor" /> {L('Start Mind Match', 'మైండ్ మ్యాచ్ ప్రారంభించండి')}
                    </button>
                    <button
                      type="button"
                      className="button button-secondary button-large"
                      onClick={() => socket.emit('game:start', { code: room.code, game: 'memory-sync' })}
                    >
                      <BrainCircuit size={16} /> {L('Start Memory Sync', 'మెమరీ సింక్ ప్రారంభించండి')}
                    </button>
                  </div>
                ) : (
                  <span className="pill pill-purple">{L('Waiting for host to start the match…', 'హోస్ట్ ఆటను ప్రారంభించే వరకు వేచి ఉండండి…')}</span>
                )}
              </div>
            ) : room.game === 'mind-match' ? (
              <MindMatch room={room} myId={myId} isHost={isHost} socket={socket} />
            ) : (
              <MemorySync room={room} myId={myId} isHost={isHost} socket={socket} />
            )}
          </section>

          <aside className="gz-side-col">
            <section className="card gz-players-card">
              <div className="eyebrow">{L('PLAYERS', 'ప్లేయర్లు')} ({room.players.length}/{room.maxPlayers})</div>
              <div className="gz-player-list">
                {room.players.map(p => (
                  <div className={`gz-player-row ${p.id === myId ? 'me' : ''}`} key={p.id}>
                    <span className="gz-p-avatar">{p.name.slice(0, 1).toUpperCase()}</span>
                    <div className="gz-p-info">
                      <b>
                        {p.name}
                        {p.isHost && <Crown size={12} className="gz-crown" />}
                      </b>
                      <small>{p.id === myId ? L('You', 'మీరు') : L('Connected', 'కనెక్ట్ అయ్యారు')}</small>
                    </div>
                    <span className="gz-p-score">{p.score} <small>pts</small></span>
                  </div>
                ))}
              </div>
              {isHost && room.phase !== 'lobby' && (
                <div className="gz-host-switch">
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => socket.emit('game:start', { code: room.code, game: room.game === 'mind-match' ? 'memory-sync' : 'mind-match' })}
                  >
                    <RefreshCw size={13} />
                    {room.game === 'mind-match' ? L('Switch to Memory Sync', 'మెమరీ సింక్‌కు మారండి') : L('Switch to Mind Match', 'మైండ్ మ్యాచ్‌కు మారండి')}
                  </button>
                </div>
              )}
            </section>

            <section className="card gz-chat-card">
              <div className="eyebrow"><MessageCircle size={11} /> {L('LIVE ROOM CHAT', 'లైవ్ రూమ్ చాట్')}</div>
              <div className="gz-chat-list">
                {room.chat.map(m => (
                  <div key={m.id} className={`gz-chat-msg ${m.system ? 'sys' : m.fromId === myId ? 'mine' : ''}`}>
                    {!m.system && <small>{m.fromName}</small>}
                    <span>{m.text}</span>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <div className="gz-quick-reacts">
                {['❤️', '🔥', '😂', '👏', '🧠'].map(e => (
                  <button key={e} type="button" onClick={() => socketRef.current.emit('chat:send', { code: room.code, text: e })}>{e}</button>
                ))}
              </div>
              <form className="gz-chat-form" onSubmit={sendChat}>
                <input
                  value={chatText}
                  onChange={e => setChatText(e.target.value)}
                  placeholder={L('Say hello…', 'హలో చెప్పండి…')}
                  maxLength={200}
                />
                <button type="submit" disabled={!chatText.trim()} aria-label={L('Send', 'పంపండి')}>
                  <Send size={15} />
                </button>
              </form>
            </section>
          </aside>
        </div>
      </div>
    )
  }

  // Gaming Zone Home / Lobby
  return (
    <div className="gz-home">
      <div className="section-title">
        <div>
          <div className="eyebrow">{L('MIND SYNK · 3D MULTIPLAYER GAMING ZONE', 'మైండ్ సింక్ · 3D మల్టీప్లేయర్ గేమింగ్ జోన్')}</div>
          <h1>{L('Connect Minds. Play Together.', 'మనసులను కలపండి. కలిసి ఆడండి.')}</h1>
          <p>{L('Real-time Socket.IO multiplayer rooms with server-validated scores for Mind Match & Memory Sync.', 'మైండ్ మ్యాచ్ & మెమరీ సింక్ కోసం సర్వర్-ధృవీకరించిన రియల్-టైమ్ Socket.IO మల్టీప్లేయర్ రూమ్స్.')}</p>
        </div>
        <span className={`pill ${connected ? 'pill-green' : 'pill-purple'}`}>
          {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
          {connected ? L('LIVE SERVER ONLINE', 'లైవ్ సర్వర్ ఆన్‌లైన్') : L('SERVER OFFLINE', 'సర్వర్ ఆఫ్‌లైన్')}
        </span>
      </div>

      {!connected && (
        <section className="card gz-offline-banner">
          <WifiOff size={18} />
          <div>
            <b>{L(`Cannot reach multiplayer server at ${SERVER_URL}`, `${SERVER_URL} సర్వర్‌ను చేరుకోలేకపోయాం`)}</b>
            <small>{L('Start it with: npm.cmd --prefix "c:\\Users\\ACER\\Desktop\\mood on\\server" start', 'దీనితో ప్రారంభించండి: cd server && npm start')}</small>
          </div>
        </section>
      )}
      {error && <div className="gz-error">{error}</div>}

      {/* Quick Launch Arena Cards */}
      <div className="gz-launch-grid">
        <section className="card gz-launch-card gz-pink">
          <Heart size={28} />
          <h3>{L('1-to-1 Arena', '1-టు-1 ఎరీనా')}</h3>
          <p>{L('Private Mind Match with one connected friend (2 players).', 'ఒక స్నేహితుడితో ప్రైవేట్ మైండ్ మ్యాచ్ (2 ప్లేయర్లు).')}</p>
          <button type="button" className="button button-primary" disabled={!connected} onClick={() => createRoom({ game: 'mind-match', maxPlayers: 2, isPrivate: false })}>
            <Play size={14} fill="currentColor" /> {L('Play Mind Match', 'మైండ్ మ్యాచ్ ఆడండి')}
          </button>
        </section>

        <section className="card gz-launch-card gz-cyan">
          <BrainCircuit size={28} />
          <h3>{L('Memory Sync Battle', 'మెమరీ సింక్ బ్యాటిల్')}</h3>
          <p>{L('Real-time 3D flip-card memory challenge (2–6 players).', 'రియల్-టైమ్ 3D కార్డ్-ఫ్లిప్ మెమరీ సవాలు (2–6 ప్లేయర్లు).')}</p>
          <button type="button" className="button button-primary" disabled={!connected} onClick={() => createRoom({ game: 'memory-sync', maxPlayers: 2, isPrivate: false })}>
            <Sparkles size={14} /> {L('Play Memory Sync', 'మెమరీ సింక్ ఆడండి')}
          </button>
        </section>

        <section className="card gz-launch-card gz-purple">
          <Users size={28} />
          <h3>{L('Group Arena', 'గ్రూప్ ఎరీనా')}</h3>
          <p>{L('Host a community room for 3–12 friends with live chat.', 'లైవ్ చాట్‌తో 3–12 మంది స్నేహితుల కోసం గ్రూప్ రూమ్.')}</p>
          <button type="button" className="button button-secondary" disabled={!connected} onClick={() => createRoom({ game: 'mind-match', maxPlayers: 6, isPrivate: false })}>
            <Plus size={14} /> {L('Create Group Room', 'గ్రూప్ రూమ్ సృష్టించండి')}
          </button>
        </section>
      </div>

      {/* Create & Join Panels */}
      <div className="gz-forms-grid">
        <section className="card gz-form-card">
          <div className="eyebrow">{L('CREATE CUSTOM ROOM', 'కస్టమ్ రూమ్ సృష్టించండి')}</div>
          <label className="form-label">
            {L('Your display name', 'మీ పేరు')}
            <input value={playerName} onChange={e => setPlayerName(e.target.value)} placeholder={profile?.name || L('Madhu', 'మధు')} maxLength={24} />
          </label>
          <label className="form-label">
            {L('Room name', 'రూమ్ పేరు')}
            <input value={roomName} onChange={e => setRoomName(e.target.value)} placeholder={L('Synk Squad Hangout', 'సింక్ స్క్వాడ్ రూమ్')} maxLength={36} />
          </label>
          <div className="field-split">
            <label className="form-label">
              {L('Game', 'గేమ్')}
              <select value={game} onChange={e => setGame(e.target.value)}>
                <option value="mind-match">{L('Mind Match (Signature)', 'మైండ్ మ్యాచ్')}</option>
                <option value="memory-sync">{L('Memory Sync (3D Cards)', 'మెమరీ సింక్')}</option>
              </select>
            </label>
            <label className="form-label">
              {L('Room size', 'రూమ్ పరిమాణం')}
              <select value={maxPlayers} onChange={e => setMaxPlayers(Number(e.target.value))}>
                <option value={2}>{L('1-to-1 (2 players)', '1-టు-1 (2 మంది)')}</option>
                <option value={6}>{L('Small group (6 max)', 'చిన్న గ్రూప్ (6)')}</option>
                <option value={12}>{L('Large group (12 max)', 'పెద్ద గ్రూప్ (12)')}</option>
              </select>
            </label>
          </div>
          <div className="gz-privacy-row">
            <label className="gz-check">
              <input type="checkbox" checked={isPrivate} onChange={e => setIsPrivate(e.target.checked)} />
              <span>{L('Private room (join by code only)', 'ప్రైవేట్ రూమ్ (కోడ్‌తో మాత్రమే చేరాలి)')}</span>
            </label>
          </div>
          <button type="button" className="button button-primary" disabled={!connected} onClick={() => createRoom()}>
            <Plus size={15} /> {L('Create Live Room', 'లైవ్ రూమ్ సృష్టించండి')}
          </button>
        </section>

        <section className="card gz-form-card">
          <div className="eyebrow">{L('JOIN BY ROOM CODE', 'రూమ్ కోడ్‌తో చేరండి')}</div>
          <label className="form-label">
            {L('Enter 6-character code', '6-అక్షరాల కోడ్ నమోదు చేయండి')}
            <input
              value={joinCode}
              onChange={e => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
              placeholder="SYNK42"
              className="gz-code-input"
              maxLength={6}
            />
          </label>
          <button
            type="button"
            className="button button-primary"
            disabled={!connected || joinCode.length < 4}
            onClick={() => joinRoomByCode(joinCode)}
          >
            <KeyRound size={15} /> {L('Join Room', 'రూమ్‌లో చేరండి')}
          </button>

          <div className="gz-public-head">
            <div className="eyebrow">{L('LIVE PUBLIC ROOMS', 'లైవ్ పబ్లిక్ రూమ్స్')} ({publicRooms.length})</div>
          </div>
          {publicRooms.length ? (
            <div className="gz-public-list">
              {publicRooms.map(r => (
                <div key={r.code} className="gz-public-row">
                  <div>
                    <b>{r.name}</b>
                    <small>{r.game === 'mind-match' ? L('Mind Match', 'మైండ్ మ్యాచ్') : L('Memory Sync', 'మెమరీ సింక్')} · {r.playerCount}/{r.maxPlayers} · {r.code}</small>
                  </div>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => joinRoomByCode(r.code, r.playerCount >= r.maxPlayers || r.phase !== 'lobby')}
                  >
                    {r.playerCount >= r.maxPlayers || r.phase !== 'lobby' ? L('Spectate', 'చూడండి') : L('Join', 'చేరండి')}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-copy">{L('No public rooms open yet. Create one to start a match!', 'ఇంకా పబ్లిక్ రూమ్స్ లేవు. ఆట మొదలుపెట్టడానికి ఒకటి సృష్టించండి!')}</p>
          )}
        </section>
      </div>

      <div className="mm-disclaimer">
        <ShieldCheck size={14} />
        <span>{L('Open two browser tabs at http://localhost:5173/app/arena to test real-time 1-to-1 multiplayer between two players immediately.', 'రియల్-టైమ్ మల్టీప్లేయర్ పరీక్షించడానికి http://localhost:5173/app/arena ను రెండు బ్రౌజర్ ట్యాబ్‌లలో తెరవండి.')}</span>
      </div>
    </div>
  )
}
