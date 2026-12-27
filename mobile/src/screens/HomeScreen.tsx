import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Bell, Flame, Headphones, Sparkles, Trophy, Zap } from 'lucide-react-native';
import { Colors, Gradients } from '../theme/colors';
import { useLang } from '../lib/i18n';
import {
  AvatarConfig,
  computeMatchScore,
  DEMO_FRIENDS,
  LIVE_ROOMS,
} from '../data/mockData';
import { StylizedAvatar } from '../components/StylizedAvatar';
import { GlassCard, GlowButton, LangSwitch, ScreenBg } from '../components/UI';

interface HomeScreenProps {
  userName: string;
  avatar: AvatarConfig;
  xp: number;
  streak: number;
  userInterests: string[];
  unreadCount: number;
  onGoTab: (tab: 'home' | 'friends' | 'synk' | 'chat' | 'profile') => void;
  onOpenAssistant: () => void;
  onPickFriendChat: (id: string) => void;
}

export function HomeScreen({
  userName,
  avatar,
  xp,
  streak,
  userInterests,
  unreadCount,
  onGoTab,
  onOpenAssistant,
  onPickFriendChat,
}: HomeScreenProps) {
  const { lang, L } = useLang();

  return (
    <ScreenBg>
      {/* Top welcome header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.userRow} onPress={() => onGoTab('profile')}>
          <StylizedAvatar config={avatar} size={46} animated={false} />
          <View>
            <Text style={styles.greet}>{L('WELCOME BACK', 'తిరిగి స్వాగతం')}</Text>
            <Text style={styles.name}>{userName} ✨</Text>
          </View>
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <LangSwitch compact />
          <TouchableOpacity style={styles.bellBtn} onPress={() => onGoTab('profile')}>
            <Bell size={18} color={Colors.white} />
            {unreadCount > 0 && <View style={styles.dot} />}
          </TouchableOpacity>
        </View>
      </View>

      {/* XP + Streak strip */}
      <View style={styles.statsRow}>
        <GlassCard borderColor="rgba(250,204,21,0.35)" style={styles.statCard}>
          <Trophy size={18} color={Colors.gold} />
          <View>
            <Text style={styles.statVal}>{xp} XP</Text>
            <Text style={styles.statLabel}>{L('Level 03', 'స్థాయి 03')}</Text>
          </View>
        </GlassCard>
        <GlassCard borderColor="rgba(255,92,168,0.38)" style={styles.statCard}>
          <Flame size={18} color={Colors.hotPink} />
          <View>
            <Text style={styles.statVal}>{streak} {L('days', 'రోజులు')}</Text>
            <Text style={styles.statLabel}>{L('Daily streak', 'స్ట్రీక్')}</Text>
          </View>
        </GlassCard>
      </View>

      {/* Daily Mind Challenge Hero */}
      <GlassCard borderColor="rgba(56,189,248,0.45)" style={styles.heroCard}>
        <Text style={styles.pill}>{L('⚡ DAILY MIND CHALLENGE', '⚡ రోజువారీ మైండ్ ఛాలెంజ్')}</Text>
        <Text style={styles.heroTitle}>{L('Ready to sync your mind?', 'మీ మనసును సింక్ చేయడానికి సిద్ధమా?')}</Text>
        <Text style={styles.heroSub}>
          {L(
            'Enter the animated Mind Synk Arena and match thoughts with stylized avatars!',
            'యానిమేటెడ్ మైండ్ సింక్ ఎరీనాలో ఆలోచనలను మ్యాచ్ చేయండి!'
          )}
        </Text>
        <GlowButton
          label={L('▶  Open Synk Arena', '▶  సింక్ ఎరీనా తెరవండి')}
          onPress={() => onGoTab('synk')}
        />
      </GlassCard>

      {/* AI Friendship Assistant shortcut */}
      <TouchableOpacity activeOpacity={0.85} onPress={onOpenAssistant}>
        <GlassCard borderColor="rgba(217,70,239,0.42)" style={styles.aiCard}>
          <View style={styles.aiIcon}>
            <Sparkles size={20} color="#FFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.aiTitle}>{L('AI Friendship Assistant', 'AI స్నేహ సహాయకుడు')}</Text>
            <Text style={styles.aiSub}>
              {L('Get conversation starters, friend picks & EN↔తెలుగు phrases', 'సంభాషణ ప్రారంభాలు, స్నేహితుల సూచనలు & EN↔తెలుగు వాక్యాలు')}
            </Text>
          </View>
        </GlassCard>
      </TouchableOpacity>

      {/* Recommended Friends */}
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>{L('Recommended Friends', 'సూచించిన స్నేహితులు')}</Text>
        <TouchableOpacity onPress={() => onGoTab('friends')}>
          <Text style={styles.seeAll}>{L('See all →', 'అన్నీ →')}</Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
        {DEMO_FRIENDS.map((f) => {
          const pct = computeMatchScore(userInterests, f.interests);
          return (
            <TouchableOpacity key={f.id} onPress={() => onPickFriendChat(f.id)}>
              <GlassCard style={styles.friendMini}>
                <StylizedAvatar config={f.avatar} size={60} animated={false} />
                <Text style={styles.friendName}>{f.name[lang]}</Text>
                <Text style={styles.friendPct}>{pct}% {L('synk', 'సింక్')}</Text>
              </GlassCard>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Active Live Rooms */}
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>{L('Active Live Rooms', 'యాక్టివ్ లైవ్ రూమ్స్')}</Text>
        <TouchableOpacity onPress={() => onGoTab('chat')}>
          <Text style={styles.seeAll}>{L('Join →', 'చేరండి →')}</Text>
        </TouchableOpacity>
      </View>
      {LIVE_ROOMS.map((room) => (
        <TouchableOpacity key={room.id} onPress={() => onGoTab('chat')}>
          <GlassCard borderColor={`${room.color}66`} style={styles.roomRow}>
            <View style={[styles.roomIcon, { backgroundColor: `${room.color}25` }]}>
              <Headphones size={18} color={room.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.roomTitle}>{room.title[lang]}</Text>
              <Text style={styles.roomSub}>{room.topic[lang]}</Text>
            </View>
            <Text style={styles.roomCount}>● {room.listeners}</Text>
          </GlassCard>
        </TouchableOpacity>
      ))}

      {/* Popular Games */}
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>{L('Popular Games', 'ప్రజాదరణ గల గేమ్స్')}</Text>
      </View>
      <View style={styles.gamesGrid}>
        {[
          { emoji: '🧠', title: L('Mind Match', 'మైండ్ మ్యాచ్'), colors: Gradients.pinkBtn },
          { emoji: '🚀', title: L('Memory Synk', 'మెమరీ సింక్'), colors: Gradients.blueBtn },
          { emoji: '⚡', title: L('Quick Synk', 'క్విక్ సింక్'), colors: Gradients.greenBtn },
          { emoji: '😄', title: L('Emotion Match', 'ఎమోషన్ మ్యాచ్'), colors: Gradients.primaryBtn },
        ].map((g) => (
          <TouchableOpacity key={g.title} style={styles.gameTileWrap} onPress={() => onGoTab('synk')}>
            <GlassCard style={styles.gameTile}>
              <Text style={{ fontSize: 28 }}>{g.emoji}</Text>
              <Text style={styles.gameTitle}>{g.title}</Text>
              <Zap size={13} color={Colors.gold} />
            </GlassCard>
          </TouchableOpacity>
        ))}
      </View>
    </ScreenBg>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 34 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  greet: { color: Colors.cyanGlow, fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  name: { color: Colors.white, fontSize: 18, fontWeight: '800' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { position: 'absolute', top: 7, right: 8, width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.hotPink },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  statVal: { color: Colors.white, fontSize: 15, fontWeight: '800' },
  statLabel: { color: Colors.textMuted, fontSize: 11 },
  heroCard: { gap: 10, backgroundColor: 'rgba(20, 26, 78, 0.88)' },
  pill: { color: Colors.cyanGlow, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  heroTitle: { color: Colors.white, fontSize: 22, fontWeight: '800' },
  heroSub: { color: Colors.textSoft, fontSize: 13, lineHeight: 19 },
  aiCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  aiIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: Colors.neonPink, alignItems: 'center', justifyContent: 'center' },
  aiTitle: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  aiSub: { color: Colors.textSoft, fontSize: 12, marginTop: 2 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  sectionTitle: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  seeAll: { color: Colors.cyanGlow, fontSize: 12, fontWeight: '700' },
  hList: { gap: 10, paddingRight: 10 },
  friendMini: { width: 108, alignItems: 'center', gap: 6, padding: 12 },
  friendName: { color: Colors.white, fontSize: 13, fontWeight: '700' },
  friendPct: { color: Colors.cyanGlow, fontSize: 11, fontWeight: '700' },
  roomRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13 },
  roomIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  roomTitle: { color: Colors.white, fontSize: 14, fontWeight: '700' },
  roomSub: { color: Colors.textMuted, fontSize: 12 },
  roomCount: { color: Colors.emerald, fontSize: 12, fontWeight: '700' },
  gamesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gameTileWrap: { width: '48%' },
  gameTile: { alignItems: 'center', gap: 6, paddingVertical: 16 },
  gameTitle: { color: Colors.white, fontSize: 13, fontWeight: '700', textAlign: 'center' },
});
