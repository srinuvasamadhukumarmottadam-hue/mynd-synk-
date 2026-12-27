import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Check, Heart, MessageCircle, Search, Shield } from 'lucide-react-native';
import { Colors } from '../theme/colors';
import { useLang } from '../lib/i18n';
import { computeMatchScore, DEMO_FRIENDS, INTEREST_OPTIONS } from '../data/mockData';
import { StylizedAvatar } from '../components/StylizedAvatar';
import { GlassCard, ScreenBg } from '../components/UI';

interface FriendsScreenProps {
  userInterests: string[];
  friendIds: string[];
  blockedIds: string[];
  onToggleFriend: (id: string) => void;
  onBlock: (id: string) => void;
  onChat: (id: string) => void;
}

export function FriendsScreen({
  userInterests,
  friendIds,
  blockedIds,
  onToggleFriend,
  onBlock,
  onChat,
}: FriendsScreenProps) {
  const { lang, L } = useLang();
  const [query, setQuery] = useState('');
  const [langFilter, setLangFilter] = useState<'all' | 'en' | 'te'>('all');

  const list = DEMO_FRIENDS
    .filter((f) => !blockedIds.includes(f.id))
    .filter((f) => langFilter === 'all' || f.languages.includes(langFilter))
    .filter((f) => {
      if (!query.trim()) return true;
      const ql = query.toLowerCase();
      return `${f.name.en} ${f.name.te} ${f.bio.en} ${f.bio.te}`.toLowerCase().includes(ql);
    })
    .map((f) => ({ friend: f, score: computeMatchScore(userInterests, f.interests) }))
    .sort((a, b) => b.score - a.score);

  const getInterestText = (id: string) =>
    INTEREST_OPTIONS.find((i) => i.id === id)?.label[lang] || id;

  return (
    <ScreenBg>
      <View style={styles.top}>
        <Text style={styles.eyebrow}>{L('SMART FRIEND DISCOVERY', 'స్మార్ట్ స్నేహితుల అన్వేషణ')}</Text>
        <Text style={styles.title}>{L('Find Friends', 'స్నేహితులను కనుగొనండి')}</Text>
      </View>

      <View style={styles.searchBox}>
        <Search size={16} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder={L('Search by name or vibe…', 'పేరు లేదా ఆసక్తితో వెతకండి…')}
          placeholderTextColor={Colors.textMuted}
          value={query}
          onChangeText={setQuery}
        />
      </View>

      <View style={styles.filterRow}>
        {[
          { id: 'all', label: L('All', 'అన్నీ') },
          { id: 'en', label: 'English' },
          { id: 'te', label: 'తెలుగు' },
        ].map((f) => (
          <TouchableOpacity
            key={f.id}
            style={[styles.chip, langFilter === f.id && styles.chipActive]}
            onPress={() => setLangFilter(f.id as typeof langFilter)}
          >
            <Text style={[styles.chipText, langFilter === f.id && { color: '#FFF' }]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {list.map(({ friend, score }) => {
        const added = friendIds.includes(friend.id);
        return (
          <GlassCard key={friend.id} borderColor={`${friend.avatar.aura}55`} style={styles.card}>
            <View style={styles.row}>
              <StylizedAvatar config={friend.avatar} size={62} animated={false} />
              <View style={{ flex: 1 }}>
                <View style={styles.nameLine}>
                  <Text style={styles.name}>{friend.name[lang]}</Text>
                  <Text style={friend.online ? styles.online : styles.offline}>
                    ● {friend.online ? L('Online (demo)', 'ఆన్‌లైన్') : L('Away', 'దూరంగా')}
                  </Text>
                </View>
                <Text style={styles.bio}>{friend.bio[lang]}</Text>
              </View>
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreVal}>{score}%</Text>
                <Text style={styles.scoreLbl}>{L('match', 'మ్యాచ్')}</Text>
              </View>
            </View>

            <View style={styles.tags}>
              {friend.interests.map((id) => (
                <View key={id} style={[styles.tag, userInterests.includes(id) && styles.tagMutual]}>
                  <Text style={styles.tagText}>{getInterestText(id)}</Text>
                </View>
              ))}
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actBtn, added ? styles.actSecondary : styles.actPrimary]}
                onPress={() => onToggleFriend(friend.id)}
              >
                {added ? <Check size={14} color="#FFF" /> : <Heart size={14} color="#FFF" />}
                <Text style={styles.actText}>{added ? L('Connected', 'జోడించబడింది') : L('Add Friend', 'స్నేహం చేయండి')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actBtn, styles.actSecondary]} onPress={() => onChat(friend.id)}>
                <MessageCircle size={14} color="#FFF" />
                <Text style={styles.actText}>{L('Chat', 'చాట్')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => onBlock(friend.id)}>
                <Shield size={15} color={Colors.textSoft} />
              </TouchableOpacity>
            </View>
          </GlassCard>
        );
      })}
    </ScreenBg>
  );
}

const styles = StyleSheet.create({
  top: { paddingTop: 34 },
  eyebrow: { color: Colors.cyanGlow, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  title: { color: Colors.white, fontSize: 26, fontWeight: '800', marginTop: 2 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.glass,
  },
  searchInput: { flex: 1, color: Colors.white, fontSize: 14 },
  filterRow: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  chipActive: { backgroundColor: Colors.electricBlue, borderColor: Colors.electricBlue },
  chipText: { color: Colors.textSoft, fontSize: 12, fontWeight: '700' },
  card: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { color: Colors.white, fontSize: 17, fontWeight: '700' },
  online: { color: Colors.emerald, fontSize: 10, fontWeight: '700' },
  offline: { color: Colors.textMuted, fontSize: 10, fontWeight: '700' },
  bio: { color: Colors.textSoft, fontSize: 12, lineHeight: 17, marginTop: 3 },
  scoreBadge: {
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(56,189,248,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.35)',
  },
  scoreVal: { color: Colors.cyanGlow, fontSize: 14, fontWeight: '800' },
  scoreLbl: { color: Colors.textMuted, fontSize: 9 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  tagMutual: {
    backgroundColor: 'rgba(217,70,239,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(217,70,239,0.45)',
  },
  tagText: { color: Colors.textSoft, fontSize: 11, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8 },
  actBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 999,
  },
  actPrimary: { backgroundColor: Colors.violet },
  actSecondary: { backgroundColor: 'rgba(255,255,255,0.09)', borderWidth: 1, borderColor: Colors.border },
  actText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
