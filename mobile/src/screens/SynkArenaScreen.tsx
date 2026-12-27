import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Timer, Zap, Sparkles, ShieldCheck } from 'lucide-react-native';
import { Colors } from '../theme/colors';
import { useLang } from '../lib/i18n';
import {
  ARENA_QUESTIONS,
  AvatarConfig,
  DEMO_FRIENDS,
  EMOTION_CARDS,
  MEMORY_SYMBOLS,
} from '../data/mockData';
import { StylizedAvatar } from '../components/StylizedAvatar';
import { BrainLinkArc, GlassCard, GlowButton, ScreenBg } from '../components/UI';

type Mode = 'mind' | 'memory' | 'emotion' | 'quick';

interface SynkArenaScreenProps {
  userAvatar: AvatarConfig;
  userName: string;
  onGainXp: (amount: number, achievementId?: string) => void;
}

export function SynkArenaScreen({ userAvatar, userName, onGainXp }: SynkArenaScreenProps) {
  const { lang, L } = useLang();
  const [mode, setMode] = useState<Mode>('mind');
  const [qIdx, setQIdx] = useState(0);
  const [energy, setEnergy] = useState(40);
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(15);
  const [feedback, setFeedback] = useState<string>('');
  const [memorySeq, setMemorySeq] = useState<number[]>([0, 2, 1]);
  const [memoryInput, setMemoryInput] = useState<number[]>([]);

  useEffect(() => {
    const id = setInterval(() => {
      setTimer((t) => (t <= 1 ? 15 : t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [mode, qIdx]);

  const friend = DEMO_FRIENDS[0];
  const currentQ = ARENA_QUESTIONS[qIdx % ARENA_QUESTIONS.length];
  const currentEmotion = EMOTION_CARDS[qIdx % EMOTION_CARDS.length];

  const award = (matched: boolean) => {
    const delta = matched ? 25 : 10;
    setScore((s) => s + delta);
    setEnergy((e) => Math.min(100, e + (matched ? 18 : 8)));
    setFeedback(
      matched
        ? L('✨ In Synk! +25 XP', '✨ సింక్ అయ్యారు! +25 XP')
        : L('Different vibe! +10 XP', 'భిన్నమైన ఆలోచన! +10 XP')
    );
    onGainXp(delta, 'first-synk');
    setTimer(15);
    setTimeout(() => {
      setFeedback('');
      setQIdx((i) => i + 1);
    }, 900);
  };

  const handleMemoryTap = (symIdx: number) => {
    const next = [...memoryInput, symIdx];
    setMemoryInput(next);
    if (next.length === memorySeq.length) {
      const ok = next.every((v, i) => v === memorySeq[i]);
      award(ok);
      setMemoryInput([]);
      setMemorySeq([
        Math.floor(Math.random() * 4),
        Math.floor(Math.random() * 4),
        Math.floor(Math.random() * 4),
      ]);
    }
  };

  return (
    <ScreenBg>
      <View style={styles.top}>
        <Text style={styles.eyebrow}>{L('SIGNATURE EXPERIENCE', 'ప్రత్యేక అనుభవం')}</Text>
        <Text style={styles.title}>{L('Mind Synk Arena', 'మైండ్ సింక్ ఎరీనా')}</Text>
      </View>

      {/* Dual animated cartoon avatars + brain arc */}
      <GlassCard borderColor={Colors.borderStrong} style={styles.arenaCard}>
        <View style={styles.hudRow}>
          <View style={styles.hudPill}>
            <Timer size={13} color={Colors.cyanGlow} />
            <Text style={styles.hudText}>{timer}s</Text>
          </View>
          <View style={styles.hudPill}>
            <Zap size={13} color={Colors.gold} />
            <Text style={styles.hudText}>{score} pts</Text>
          </View>
        </View>

        <View style={styles.duoRow}>
          <View style={styles.avatarCol}>
            <StylizedAvatar config={userAvatar} size={82} showBrainGlow />
            <Text style={styles.avatarName}>{userName}</Text>
          </View>
          <BrainLinkArc />
          <View style={styles.avatarCol}>
            <StylizedAvatar config={friend.avatar} size={82} showBrainGlow />
            <Text style={styles.avatarName}>{friend.name[lang]}</Text>
          </View>
        </View>

        {/* Synk Energy Meter */}
        <View style={styles.meterWrap}>
          <View style={styles.meterHead}>
            <Text style={styles.meterLabel}>{L('SYNK ENERGY METER', 'సింక్ ఎనర్జీ మీటర్')}</Text>
            <Text style={styles.meterVal}>{energy}%</Text>
          </View>
          <View style={styles.meterTrack}>
            <View style={[styles.meterFill, { width: `${energy}%` }]} />
          </View>
        </View>
      </GlassCard>

      {/* Mode Switcher */}
      <View style={styles.modeRow}>
        {[
          { id: 'mind', label: L('Mind Match', 'మైండ్') },
          { id: 'memory', label: L('Memory', 'మెమరీ') },
          { id: 'emotion', label: L('Emotion', 'ఎమోషన్') },
          { id: 'quick', label: L('Quick', 'క్విక్') },
        ].map((m) => (
          <TouchableOpacity
            key={m.id}
            style={[styles.modeBtn, mode === m.id && styles.modeBtnActive]}
            onPress={() => setMode(m.id as Mode)}
          >
            <Text style={[styles.modeText, mode === m.id && { color: '#FFF' }]}>{m.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Active Floating Question Card */}
      <GlassCard borderColor="rgba(56,189,248,0.42)" style={styles.playCard}>
        {feedback ? (
          <View style={styles.feedbackBox}>
            <Sparkles size={24} color={Colors.gold} />
            <Text style={styles.feedbackText}>{feedback}</Text>
          </View>
        ) : mode === 'memory' ? (
          <View style={{ gap: 12 }}>
            <Text style={styles.qLabel}>{L('REPEAT THE PATTERN', 'క్రమాన్ని మళ్లీ నొక్కండి')}</Text>
            <Text style={styles.seqText}>{memorySeq.map((i) => MEMORY_SYMBOLS[i]).join('   ')}</Text>
            <View style={styles.memGrid}>
              {MEMORY_SYMBOLS.map((sym, idx) => (
                <TouchableOpacity key={sym} style={styles.memBtn} onPress={() => handleMemoryTap(idx)}>
                  <Text style={{ fontSize: 28 }}>{sym}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.memHint}>{L(`Entered: ${memoryInput.length} / ${memorySeq.length}`, `ఎంచుకున్నవి: ${memoryInput.length} / ${memorySeq.length}`)}</Text>
          </View>
        ) : mode === 'emotion' ? (
          <View style={{ gap: 12, alignItems: 'center' }}>
            <Text style={styles.qLabel}>{L('EMOTION MATCH', 'ఎమోషన్ మ్యాచ్')}</Text>
            <Text style={{ fontSize: 58 }}>{currentEmotion.emoji}</Text>
            <View style={styles.optStack}>
              {currentEmotion.options.map((opt, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.optBtn}
                  onPress={() => award(idx === currentEmotion.answer)}
                >
                  <Text style={styles.optText}>{opt[lang]}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            <Text style={styles.qLabel}>
              {mode === 'quick' ? L('QUICK SYNK · BEAT THE TIMER', 'క్విక్ సింక్ · సమయం ముగిసేలోపు') : L('MIND MATCH PROMPT', 'మైండ్ మ్యాచ్ ప్రశ్న')}
            </Text>
            <Text style={styles.qPrompt}>{currentQ.prompt[lang]}</Text>
            <View style={styles.optStack}>
              {currentQ.options.map((opt, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.optBtn}
                  onPress={() => award(idx === currentQ.friendPick)}
                >
                  <Text style={styles.optText}>{opt[lang]}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </GlassCard>

      <GlowButton
        label={L('Reset Arena Energy', 'ఎనర్జీ రీసెట్ చేయండి')}
        onPress={() => { setEnergy(40); setScore(0); setQIdx(0); }}
        colors={['#25104F', '#147DFF']}
      />

      <View style={styles.disclaimer}>
        <ShieldCheck size={14} color={Colors.emerald} />
        <Text style={styles.disclaimerText}>
          {L(
            'Synk score reflects playful game compatibility only — not a scientific measurement of personality or relationships.',
            'సింక్ స్కోర్ ఆట అనుకూలతను మాత్రమే చూపిస్తుంది — శాస్త్రీయ వ్యక్తిత్వ కొలమానం కాదు.'
          )}
        </Text>
      </View>
    </ScreenBg>
  );
}

const styles = StyleSheet.create({
  top: { paddingTop: 34 },
  eyebrow: { color: Colors.neonPink, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  title: { color: Colors.white, fontSize: 26, fontWeight: '800', marginTop: 2 },
  arenaCard: { gap: 14, backgroundColor: 'rgba(18, 16, 62, 0.9)' },
  hudRow: { flexDirection: 'row', justifyContent: 'space-between' },
  hudPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  hudText: { color: Colors.white, fontSize: 12, fontWeight: '800' },
  duoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  avatarCol: { alignItems: 'center', gap: 6 },
  avatarName: { color: Colors.white, fontSize: 12, fontWeight: '700' },
  meterWrap: { gap: 6 },
  meterHead: { flexDirection: 'row', justifyContent: 'space-between' },
  meterLabel: { color: Colors.textMuted, fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  meterVal: { color: Colors.cyanGlow, fontSize: 12, fontWeight: '800' },
  meterTrack: { height: 8, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
  meterFill: { height: '100%', borderRadius: 99, backgroundColor: Colors.neonPink },
  modeRow: { flexDirection: 'row', gap: 6 },
  modeBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
  },
  modeBtnActive: { backgroundColor: Colors.violet },
  modeText: { color: Colors.textSoft, fontSize: 12, fontWeight: '700' },
  playCard: { minHeight: 220, justifyContent: 'center' },
  qLabel: { color: Colors.cyanGlow, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  qPrompt: { color: Colors.white, fontSize: 19, fontWeight: '700', lineHeight: 26 },
  optStack: { gap: 8, width: '100%' },
  optBtn: {
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    backgroundColor: 'rgba(8, 13, 43, 0.8)',
  },
  optText: { color: Colors.white, fontSize: 14, fontWeight: '600', textAlign: 'center' },
  feedbackBox: { alignItems: 'center', gap: 10, paddingVertical: 30 },
  feedbackText: { color: Colors.white, fontSize: 19, fontWeight: '800' },
  seqText: { color: Colors.white, fontSize: 32, textAlign: 'center', marginVertical: 4 },
  memGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  memBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  memHint: { color: Colors.textMuted, fontSize: 12, textAlign: 'center' },
  disclaimer: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', paddingHorizontal: 4 },
  disclaimerText: { flex: 1, color: Colors.textMuted, fontSize: 11, lineHeight: 16 },
});
