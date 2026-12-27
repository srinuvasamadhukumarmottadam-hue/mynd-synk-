import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Award, ShieldCheck, Trash2, Trophy } from 'lucide-react-native';
import { Colors } from '../theme/colors';
import { useLang } from '../lib/i18n';
import {
  ACHIEVEMENTS,
  AVATAR_AURAS,
  AVATAR_HAIR,
  AVATAR_SHIRTS,
  AVATAR_SKINS,
  AvatarConfig,
  DEMO_FRIENDS,
  INTEREST_OPTIONS,
} from '../data/mockData';
import { StylizedAvatar } from '../components/StylizedAvatar';
import { GlassCard, LangSwitch, ScreenBg } from '../components/UI';

interface ProfileScreenProps {
  userName: string;
  avatar: AvatarConfig;
  onChangeAvatar: (next: AvatarConfig) => void;
  userInterests: string[];
  onToggleInterest: (id: string) => void;
  xp: number;
  unlockedIds: string[];
  blockedIds: string[];
  onUnblock: (id: string) => void;
  onResetAll: () => void;
}

const ACCESSORIES: AvatarConfig['accessory'][] = ['none', 'glasses', 'headphones', 'halo', 'crown'];
const MOODS: AvatarConfig['mood'][] = ['happy', 'curious', 'excited', 'calm'];

export function ProfileScreen({
  userName,
  avatar,
  onChangeAvatar,
  userInterests,
  onToggleInterest,
  xp,
  unlockedIds,
  blockedIds,
  onUnblock,
  onResetAll,
}: ProfileScreenProps) {
  const { lang, L } = useLang();

  return (
    <ScreenBg>
      <View style={styles.top}>
        <Text style={styles.eyebrow}>{L('PROFILE, AVATAR & SAFETY', 'ప్రొఫైల్, అవతార్ & భద్రత')}</Text>
        <View style={styles.topRow}>
          <Text style={styles.title}>{userName}</Text>
          <LangSwitch />
        </View>
      </View>

      {/* Live 3D-shaded stylized cartoon avatar preview + builder */}
      <GlassCard borderColor={avatar.aura} style={styles.builderCard}>
        <View style={{ alignItems: 'center', marginBottom: 12 }}>
          <StylizedAvatar config={avatar} size={116} showBrainGlow />
          <View style={styles.xpPill}>
            <Trophy size={13} color={Colors.gold} />
            <Text style={styles.xpText}>{xp} XP · {L('Level 03', 'స్థాయి 03')}</Text>
          </View>
        </View>

        <Text style={styles.lbl}>{L('SKIN TONE', 'చర్మ రంగు')}</Text>
        <View style={styles.swatchRow}>
          {AVATAR_SKINS.map((c) => (
            <TouchableOpacity key={c} style={[styles.swatch, { backgroundColor: c }, avatar.skin === c && styles.swatchOn]} onPress={() => onChangeAvatar({ ...avatar, skin: c })} />
          ))}
        </View>

        <Text style={styles.lbl}>{L('HAIR COLOR', 'జుట్టు రంగు')}</Text>
        <View style={styles.swatchRow}>
          {AVATAR_HAIR.map((c) => (
            <TouchableOpacity key={c} style={[styles.swatch, { backgroundColor: c }, avatar.hair === c && styles.swatchOn]} onPress={() => onChangeAvatar({ ...avatar, hair: c })} />
          ))}
        </View>

        <Text style={styles.lbl}>{L('OUTFIT COLOR', 'దుస్తుల రంగు')}</Text>
        <View style={styles.swatchRow}>
          {AVATAR_SHIRTS.map((c) => (
            <TouchableOpacity key={c} style={[styles.swatch, { backgroundColor: c }, avatar.shirt === c && styles.swatchOn]} onPress={() => onChangeAvatar({ ...avatar, shirt: c })} />
          ))}
        </View>

        <Text style={styles.lbl}>{L('BRAIN AURA', 'బ్రెయిన్ ఆరా')}</Text>
        <View style={styles.swatchRow}>
          {AVATAR_AURAS.map((c) => (
            <TouchableOpacity key={c} style={[styles.swatch, { backgroundColor: c }, avatar.aura === c && styles.swatchOn]} onPress={() => onChangeAvatar({ ...avatar, aura: c })} />
          ))}
        </View>

        <Text style={styles.lbl}>{L('ACCESSORY', 'యాక్సెసరీ')}</Text>
        <View style={styles.chipRow}>
          {ACCESSORIES.map((acc) => (
            <TouchableOpacity key={acc} style={[styles.chip, avatar.accessory === acc && styles.chipOn]} onPress={() => onChangeAvatar({ ...avatar, accessory: acc })}>
              <Text style={[styles.chipText, avatar.accessory === acc && { color: '#FFF' }]}>{acc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.lbl}>{L('EXPRESSION', 'భావం')}</Text>
        <View style={styles.chipRow}>
          {MOODS.map((m) => (
            <TouchableOpacity key={m} style={[styles.chip, avatar.mood === m && styles.chipOn]} onPress={() => onChangeAvatar({ ...avatar, mood: m })}>
              <Text style={[styles.chipText, avatar.mood === m && { color: '#FFF' }]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </GlassCard>

      {/* Interests */}
      <GlassCard style={{ gap: 10 }}>
        <Text style={styles.cardTitle}>{L('Your Interests', 'మీ ఆసక్తులు')}</Text>
        <View style={styles.chipRow}>
          {INTEREST_OPTIONS.map((item) => {
            const on = userInterests.includes(item.id);
            return (
              <TouchableOpacity key={item.id} style={[styles.chip, on && styles.chipOn]} onPress={() => onToggleInterest(item.id)}>
                <Text style={[styles.chipText, on && { color: '#FFF' }]}>{item.label[lang]}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </GlassCard>

      {/* Achievements */}
      <GlassCard style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Award size={18} color={Colors.gold} />
          <Text style={styles.cardTitle}>{L('Achievements', 'సాధనలు')}</Text>
        </View>
        {ACHIEVEMENTS.map((a) => {
          const unlocked = unlockedIds.includes(a.id);
          return (
            <View key={a.id} style={[styles.achRow, unlocked && styles.achUnlocked]}>
              <Text style={{ fontSize: 22 }}>{a.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.achTitle}>{a.title[lang]}</Text>
                <Text style={styles.achDesc}>{a.desc[lang]}</Text>
              </View>
              <Text style={{ color: unlocked ? Colors.emerald : Colors.textMuted, fontSize: 11, fontWeight: '700' }}>
                {unlocked ? L('DONE', 'పూర్తి') : L('LOCKED', 'లాక్')}
              </Text>
            </View>
          );
        })}
      </GlassCard>

      {/* Safety Centre */}
      <GlassCard borderColor="rgba(52,211,153,0.32)" style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={18} color={Colors.emerald} />
          <Text style={styles.cardTitle}>{L('Safety & Privacy Centre', 'భద్రతా & గోప్యతా కేంద్రం')}</Text>
        </View>
        {blockedIds.length ? (
          blockedIds.map((id) => {
            const p = DEMO_FRIENDS.find((f) => f.id === id);
            return (
              <View key={id} style={styles.blockRow}>
                <Text style={{ color: Colors.white, fontWeight: '600' }}>{p ? p.name[lang] : id}</Text>
                <TouchableOpacity onPress={() => onUnblock(id)}>
                  <Text style={{ color: Colors.cyanGlow, fontWeight: '700', fontSize: 12 }}>{L('Unblock', 'అన్‌బ్లాక్')}</Text>
                </TouchableOpacity>
              </View>
            );
          })
        ) : (
          <Text style={styles.achDesc}>{L('No blocked profiles. You control calls, privacy, and who can connect.', 'బ్లాక్ చేసిన ప్రొఫైళ్లు లేవు. కాల్స్ మరియు గోప్యత మీ నియంత్రణలోనే.')}</Text>
        )}

        <TouchableOpacity style={styles.resetBtn} onPress={onResetAll}>
          <Trash2 size={15} color={Colors.danger} />
          <Text style={styles.resetText}>{L('Reset local demo data', 'స్థానిక డెమో డేటా తొలగించండి')}</Text>
        </TouchableOpacity>
      </GlassCard>
    </ScreenBg>
  );
}

const styles = StyleSheet.create({
  top: { paddingTop: 34 },
  eyebrow: { color: Colors.cyanGlow, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  title: { color: Colors.white, fontSize: 25, fontWeight: '800' },
  builderCard: { gap: 9 },
  xpPill: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(250,204,21,0.14)' },
  xpText: { color: Colors.gold, fontSize: 12, fontWeight: '700' },
  lbl: { color: Colors.textMuted, fontSize: 10, fontWeight: '700', letterSpacing: 0.8, marginTop: 4 },
  swatchRow: { flexDirection: 'row', gap: 10 },
  swatch: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: 'transparent' },
  swatchOn: { borderColor: '#FFFFFF', transform: [{ scale: 1.1 }] },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: Colors.border },
  chipOn: { backgroundColor: Colors.violet, borderColor: Colors.violet },
  chipText: { color: Colors.textSoft, fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  cardTitle: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  achRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.04)' },
  achUnlocked: { borderWidth: 1, borderColor: 'rgba(52,211,153,0.35)', backgroundColor: 'rgba(52,211,153,0.08)' },
  achTitle: { color: Colors.white, fontSize: 13, fontWeight: '700' },
  achDesc: { color: Colors.textMuted, fontSize: 11 },
  blockRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  resetBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 6, paddingVertical: 11, borderRadius: 12, backgroundColor: 'rgba(251,113,133,0.12)', borderWidth: 1, borderColor: 'rgba(251,113,133,0.3)' },
  resetText: { color: Colors.danger, fontSize: 13, fontWeight: '700' },
});
