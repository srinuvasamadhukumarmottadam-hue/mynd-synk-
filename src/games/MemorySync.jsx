import { RefreshCw, ShieldCheck, Trophy } from 'lucide-react'
import { useLang } from '../lib/i18n.jsx'

export function MemorySync({ room, myId, isHost, socket }) {
  const { L } = useLang()
  const ms = room.memorySync
  if (!ms) return null

  const turnPlayer = room.players.find(p => p.id === ms.turnPlayerId)
  const isMyTurn = room.players.length <= 1 || ms.turnPlayerId === myId
  const winners = room.players.filter(p => ms.winnerIds?.includes(p.id))

  const flip = uid => {
    if (ms.locked || !isMyTurn) return
    socket.emit('memory:flip', { code: room.code, uid })
  }

  return (
    <div className="msync-board-wrap">
      <div className="msync-hud">
        <span className={`pill ${isMyTurn ? 'pill-cyan' : 'pill-purple'}`}>
          {room.phase === 'results'
            ? L('MATCH COMPLETE', 'ఆట పూర్తయింది')
            : isMyTurn
              ? L('YOUR TURN · FLIP 2 CARDS', 'మీ వంతు · 2 కార్డులు తిప్పండి')
              : L(`${turnPlayer?.name || 'Player'}’s turn…`, `${turnPlayer?.name || 'ప్లేయర్'} వంతు…`)}
        </span>
        <span className="pill pill-green">
          {L(`${ms.matchedCount} / ${ms.totalPairs} pairs`, `${ms.totalPairs}లో ${ms.matchedCount} జతలు`)}
        </span>
      </div>

      {room.phase === 'results' && (
        <div className="msync-winner-banner">
          <Trophy size={22} color="#FACC15" />
          <div>
            <b>
              {winners.length > 1
                ? L(`Tie between ${winners.map(w => w.name).join(' & ')}!`, `${winners.map(w => w.name).join(' & ')} మధ్య టై!`)
                : L(`${winners[0]?.name || 'Winner'} wins!`, `${winners[0]?.name || 'విజేత'} గెలిచారు!`)}
            </b>
            <small>{L('+20 server-validated points per matched pair.', 'ప్రతి సరిపోలిన జతకు +20 పాయింట్లు.')}</small>
          </div>
          {isHost && (
            <button type="button" className="button button-primary" onClick={() => socket.emit('game:start', { code: room.code, game: 'memory-sync' })}>
              <RefreshCw size={14} /> {L('Rematch', 'మళ్లీ ఆడండి')}
            </button>
          )}
        </div>
      )}

      <div className="msync-grid">
        {ms.cards.map(card => (
          <button
            key={card.uid}
            type="button"
            className={`msync-card ${card.flipped ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}
            onClick={() => flip(card.uid)}
            disabled={card.flipped || card.matched || ms.locked || !isMyTurn || room.phase === 'results'}
            aria-label={card.flipped ? card.emoji : L('Hidden card', 'దాచిన కార్డు')}
          >
            <div className="msync-card-inner">
              <div className="msync-face msync-back">✦</div>
              <div className="msync-face msync-front">{card.emoji || ''}</div>
            </div>
          </button>
        ))}
      </div>

      <div className="mm-disclaimer">
        <ShieldCheck size={14} />
        <span>{L('Deck order, turns, and scores are managed securely by the Socket.IO server.', 'కార్డుల క్రమం, వంతులు మరియు స్కోర్లు Socket.IO సర్వర్ ద్వారా నియంత్రించబడతాయి.')}</span>
      </div>
    </div>
  )
}
