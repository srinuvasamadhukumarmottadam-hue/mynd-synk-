import { useState } from 'react'
import { Check, Crown, Heart, RefreshCw, ShieldCheck, Sparkles, X } from 'lucide-react'
import { useLang } from '../lib/i18n.jsx'

export function MindMatch({ room, myId, isHost, socket }) {
  const { lang, L } = useLang()
  const mm = room.mindMatch
  const questions = mm?.questions || []
  const [picks, setPicks] = useState(() => Array(questions.length).fill(null))
  const [submittedLocal, setSubmittedLocal] = useState(false)

  const isAnswerer = mm?.answererId === myId
  const alreadyGuessed = room.players.find(p => p.id === myId)?.submitted
  const allPicked = picks.length === questions.length && picks.every(v => v !== null)

  const submitAnswers = () => {
    if (!allPicked) return
    socket.emit('mindmatch:submit-answers', { code: room.code, answers: picks }, res => {
      if (res?.ok) setSubmittedLocal(true)
    })
  }

  const submitGuesses = () => {
    if (!allPicked) return
    socket.emit('mindmatch:submit-guesses', { code: room.code, guesses: picks }, res => {
      if (res?.ok) setSubmittedLocal(true)
    })
  }

  if (room.phase === 'results' && mm?.results) {
    const { answererName, hostAnswers, comparisons } = mm.results
    return (
      <div className="mm-results">
        <div className="mm-results-head">
          <Sparkles size={22} className="mm-spark" />
          <div>
            <div className="eyebrow">{L('MIND MATCH RESULTS · SERVER VERIFIED', 'మైండ్ మ్యాచ్ ఫలితాలు · సర్వర్ ధృవీకరణ')}</div>
            <h3>{L(`How well did everyone predict ${answererName}?`, `${answererName} సమాధానాలను ఎంత బాగా ఊహించారు?`)}</h3>
          </div>
          {isHost && (
            <button
              type="button"
              className="button button-primary"
              onClick={() => {
                setPicks(Array(questions.length).fill(null))
                setSubmittedLocal(false)
                socket.emit('game:start', { code: room.code, game: 'mind-match' })
              }}
            >
              <RefreshCw size={14} /> {L('Rematch', 'మళ్లీ ఆడండి')}
            </button>
          )}
        </div>

        <div className="mm-comp-grid">
          {comparisons.map(c => (
            <div className="mm-comp-card" key={c.playerId}>
              <div className="mm-comp-top">
                <span className="mm-badge-emoji">{c.badge.emoji}</span>
                <div className="mm-comp-info">
                  <b>{c.playerName}</b>
                  <span className="pill pill-purple">{c.badge[lang]}</span>
                </div>
                <strong className="mm-pct">{c.pct}%</strong>
              </div>
              <small>{L(`${c.matches} of ${c.total} answers matched · +${c.matches * 25} pts`, `${c.total}లో ${c.matches} సమాధానాలు కలిశాయి · +${c.matches * 25} పాయింట్లు`)}</small>
              <div className="mm-q-breakdown">
                {questions.map((q, idx) => {
                  const row = c.perQuestion[idx]
                  return (
                    <div key={q.id} className={`mm-q-row ${row.hit ? 'hit' : 'miss'}`}>
                      <span className="mm-hit-icon">{row.hit ? <Check size={12} /> : <X size={12} />}</span>
                      <div>
                        <b>{q.prompt[lang]}</b>
                        <small>
                          {answererName}: <em>{q.options[hostAnswers[idx]]?.[lang]}</em>
                          {' · '}
                          {c.playerName}: <em>{q.options[row.guess]?.[lang]}</em>
                        </small>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mm-disclaimer">
          <ShieldCheck size={14} />
          <span>{L('Scores are calculated on the server for fun gameplay — not a scientific compatibility measurement.', 'ఈ స్కోర్లు ఆట సరదా కోసం సర్వర్‌లో లెక్కించబడ్డాయి — శాస్త్రీయ అనుకూలత కొలమానం కాదు.')}</span>
        </div>
      </div>
    )
  }

  // Answering phase
  if (room.phase === 'answering') {
    if (!isAnswerer) {
      const hostName = room.players.find(p => p.id === mm?.answererId)?.name || 'Host'
      return (
        <div className="mm-waiting">
          <Heart size={36} className="mm-pulse-heart" />
          <h3>{L(`${hostName} is secretly answering 5 prompts…`, `${hostName} రహస్యంగా 5 ప్రశ్నలకు సమాధానం ఇస్తున్నారు…`)}</h3>
          <p>{L('Get ready! You will predict their answers next.', 'సిద్ధంగా ఉండండి! తర్వాత వారి సమాధానాలను మీరు ఊహించాలి.')}</p>
        </div>
      )
    }
    return (
      <div className="mm-play">
        <div className="mm-phase-bar">
          <span className="pill pill-pink"><Crown size={12} /> {L('STEP 1 · ANSWER SECRETLY', 'దశ 1 · రహస్యంగా సమాధానం ఇవ్వండి')}</span>
          <small>{L('Other players cannot see your picks until reveal.', 'ఇతరులకు మీ ఎంపికలు చివరి వరకు కనిపించవు.')}</small>
        </div>
        <div className="mm-q-list">
          {questions.map((q, qIdx) => (
            <div className="mm-q-card" key={q.id}>
              <h4>{String(qIdx + 1).padStart(2, '0')} · {q.prompt[lang]}</h4>
              <div className="mm-opts">
                {q.options.map((opt, optIdx) => (
                  <button
                    type="button"
                    key={optIdx}
                    className={`mm-opt ${picks[qIdx] === optIdx ? 'selected' : ''}`}
                    onClick={() => setPicks(curr => curr.map((v, i) => (i === qIdx ? optIdx : v)))}
                  >
                    {opt[lang]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button type="button" className="button button-primary button-large mm-submit" disabled={!allPicked} onClick={submitAnswers}>
          <Heart size={16} /> {L('Lock Secret Answers', 'సమాధానాలను లాక్ చేయండి')}
        </button>
      </div>
    )
  }

  // Guessing phase
  if (isAnswerer) {
    return (
      <div className="mm-waiting">
        <Sparkles size={34} className="mm-spark" />
        <h3>{L('Waiting for predictions…', 'అందరి ఊహల కోసం వేచి ఉన్నాం…')}</h3>
        <p>{L(`${mm.guessesCount} of ${mm.expectedGuessers} player(s) submitted predictions.`, `${mm.expectedGuessers} మందిలో ${mm.guessesCount} మంది ఊహలు పంపారు.`)}</p>
        {mm.guessesCount > 0 && (
          <button type="button" className="button button-primary" onClick={() => socket.emit('mindmatch:reveal', { code: room.code })}>
            {L('Reveal Results Now', 'ఇప్పుడే ఫలితాలు చూపించండి')}
          </button>
        )}
      </div>
    )
  }

  if (alreadyGuessed || submittedLocal) {
    return (
      <div className="mm-waiting">
        <Check size={34} color="#34D399" />
        <h3>{L('Predictions locked in!', 'మీ ఊహలు లాక్ అయ్యాయి!')}</h3>
        <p>{L(`${mm.guessesCount} of ${mm.expectedGuessers} player(s) submitted. Revealing soon…`, `${mm.expectedGuessers}లో ${mm.guessesCount} పూర్తయ్యాయి. త్వరలో ఫలితం…`)}</p>
      </div>
    )
  }

  const hostName = room.players.find(p => p.id === mm?.answererId)?.name || 'Host'
  return (
    <div className="mm-play">
      <div className="mm-phase-bar">
        <span className="pill pill-cyan"><Sparkles size={12} /> {L(`STEP 2 · PREDICT ${hostName.toUpperCase()}`, `దశ 2 · ${hostName}ని ఊహించండి`)}</span>
        <small>{L('Server calculates your Mind Match score when everyone finishes.', 'అందరూ పూర్తయ్యాక సర్వర్ మ్యాచ్ స్కోర్ లెక్కిస్తుంది.')}</small>
      </div>
      <div className="mm-q-list">
        {questions.map((q, qIdx) => (
          <div className="mm-q-card" key={q.id}>
            <h4>{String(qIdx + 1).padStart(2, '0')} · {q.prompt[lang]}</h4>
            <div className="mm-opts">
              {q.options.map((opt, optIdx) => (
                <button
                  type="button"
                  key={optIdx}
                  className={`mm-opt ${picks[qIdx] === optIdx ? 'selected' : ''}`}
                  onClick={() => setPicks(curr => curr.map((v, i) => (i === qIdx ? optIdx : v)))}
                >
                  {opt[lang]}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button type="button" className="button button-primary button-large mm-submit" disabled={!allPicked} onClick={submitGuesses}>
        <Sparkles size={16} /> {L('Submit Predictions', 'నా ఊహలను పంపండి')}
      </button>
    </div>
  )
}
