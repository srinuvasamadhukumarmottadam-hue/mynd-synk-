import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Sparkles, X, Languages, Gamepad2, Users, MessageCircle, ShieldCheck } from 'lucide-react-native';
import { Colors } from '../theme/colors';
import { useLang } from '../lib/i18n';
import {
  AI_STARTERS,
  computeMatchScore,
  DEMO_FRIENDS,
  FriendProfile,
  QUICK_TRANSLATIONS,
} from '../data/mockData';

interface SynkAssistantModalProps {
  visible: boolean;
  onClose: () => void;
  userInterests: string[];
  activeFriend: FriendProfile;
  onUseStarter: (text: string) => void;
  onOpenArena: () => void;
  onPickFriend: (friendId: string) => void;
}

export function SynkAssistantModal({
  visible,
  onClose,
  userInterests,
  activeFriend,
  onUseStarter,
  onOpenArena,
  onPickFriend,
}: SynkAssistantModalProps) {
  const { lang, L } = useLang();
  const [section, setSection] = useState<'starters' | 'friends' | 'translate' | 'games'>('starters');

  const topFriends = [...DEMO_FRIENDS]
    .map((f) => ({ friend: f, score: computeMatchScore(userInterests, f.interests) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.head}>
            <View style={styles.headIcon}>
              <Sparkles size={18} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>{L('AI FRIENDSHIP ASSISTANT', 'AI స్నేహ సహాయకుడు')}</Text>
              <Text style={styles.title}>{L('Synk Helper', 'సింక్ హెల్పర్')}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={Colors.textSoft} />
            </TouchableOpacity>
          </View>

          <View style={styles.tabs}>
            {[
              { id: 'starters', icon: MessageCircle, label: L('Starters', 'మాటలు') },
              { id: 'friends', icon: Users, label: L('Friends', 'స్నేహితులు') },
              { id: 'games', icon: Gamepad2, label: L('Games', 'గేమ్స్') },
              { id: 'translate', icon: Languages, label: L('EN↔తె', 'EN↔తె') },
            ].map((t) => (
              <TouchableOpacity
                key={t.id}
                onPress={() => setSection(t.id as typeof section)}
                style={[styles.tab, section === t.id && styles.tabActive]}
              >
                <t.icon size={13} color={section === t.id ? '#FFF' : Colors.textMuted} />
                <Text style={[styles.tabText, section === t.id && styles.tabTextActive]}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {section === 'starters' && (
              <View style={styles.list}>
                <Text style={styles.hint}>
                  {L(
                    `Tap any conversation starter to send it to ${activeFriend.name.en}:`,
                    `${activeFriend.name.te}కి పంపడానికి ఏదైనా సంభాషణ ప్రారంభాన్ని నొక్కండి:`
                  )}
                </Text>
                {AI_STARTERS.map((s, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={styles.item}
                    onPress={() => {
                      onUseStarter(s[lang]);
                      onClose();
                    }}
                  >
                    <Text style={styles.itemText}>“{s[lang]}”</Text>
                    <Text style={styles.itemCta}>{L('Send →', 'పంపండి →')}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {section === 'friends' && (
              <View style={styles.list}>
                <Text style={styles.hint}>
                  {L(
                    'Suggested based on your shared interest tags (demo profiles):',
                    'మీ ఉమ్మడి ఆసక్తుల ఆధారంగా సూచించినవి (డెమో ప్రొఫైళ్లు):'
                  )}
                </Text>
                {topFriends.map(({ friend, score }) => (
                  <TouchableOpacity
                    key={friend.id}
                    style={styles.item}
                    onPress={() => {
                      onPickFriend(friend.id);
                      onClose();
                    }}
                  >
                    <Text style={styles.itemTitle}>
                      {friend.name[lang]} · <Text style={{ color: Colors.cyanGlow }}>{score}% {L('overlap', 'సారూప్యత')}</Text>
                    </Text>
                    <Text style={styles.itemSub}>{friend.bio[lang]}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {section === 'games' && (
              <View style={styles.list}>
                <Text style={styles.hint}>
                  {L(
                    'Great 2-player games to break the ice:',
                    'మాటలు మొదలుపెట్టడానికి మంచి 2-ప్లేయర్ గేమ్స్:'
                  )}
                </Text>
                {[
                  { title: L('Mind Match', 'మైండ్ మ్యాచ్'), desc: L('Guess each other’s answer to playful prompts.', 'సరదా ప్రశ్నలకు ఒకరి సమాధానాన్ని మరొకరు ఊహించండి.') },
                  { title: L('Emotion Match', 'ఎమోషన్ మ్యాచ్'), desc: L('Spot expressions fast & laugh together.', 'ముఖ కవళికలను త్వరగా గుర్తించండి.') },
                  { title: L('Memory Synk', 'మెమరీ సింక్'), desc: L('Team up to remember matching symbols.', 'గుర్తులను జ్ఞాపకం పెట్టుకుని గెలవండి.') },
                ].map((g) => (
                  <TouchableOpacity
                    key={g.title}
                    style={styles.item}
                    onPress={() => {
                      onOpenArena();
                      onClose();
                    }}
                  >
                    <Text style={styles.itemTitle}>{g.title}</Text>
                    <Text style={styles.itemSub}>{g.desc}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {section === 'translate' && (
              <View style={styles.list}>
                <Text style={styles.hint}>
                  {L(
                    'Bilingual quick phrases (tap to insert in chat):',
                    'ద్విభాషా త్వరిత వాక్యాలు (చాట్‌లో వేయడానికి నొక్కండి):'
                  )}
                </Text>
                {Object.entries(QUICK_TRANSLATIONS).map(([k, val]) => (
                  <TouchableOpacity
                    key={k}
                    style={styles.item}
                    onPress={() => {
                      onUseStarter(val[lang]);
                      onClose();
                    }}
                  >
                    <Text style={styles.itemTitle}>{val.en}</Text>
                    <Text style={styles.itemSub}>{val.te}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <View style={styles.note}>
              <ShieldCheck size={14} color={Colors.emerald} />
              <Text style={styles.noteText}>
                {L(
                  'Scores and suggestions reflect only shared tags and game choices — never claims about someone’s real emotions or personality.',
                  'స్కోర్లు మరియు సూచనలు ఉమ్మడి ఆసక్తులు, ఆట ఎంపికలపై మాత్రమే ఆధారపడతాయి — ఎవరి నిజమైన భావోద్వేగాలను అంచనా వేయవు.'
                )}
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 7, 22, 0.78)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#0C1438',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    padding: 18,
    maxHeight: '80%',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  headIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.violet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    color: Colors.cyanGlow,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  tabActive: {
    backgroundColor: Colors.electricBlue,
  },
  tabText: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  body: { maxHeight: 380 },
  list: { gap: 10 },
  hint: { color: Colors.textSoft, fontSize: 12, marginBottom: 4 },
  item: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: 'rgba(8, 13, 43, 0.72)',
    padding: 13,
    gap: 4,
  },
  itemText: { color: Colors.white, fontSize: 13, lineHeight: 19 },
  itemTitle: { color: Colors.white, fontSize: 14, fontWeight: '700' },
  itemSub: { color: Colors.textSoft, fontSize: 12 },
  itemCta: { color: Colors.cyanGlow, fontSize: 11, fontWeight: '700', marginTop: 4 },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 14,
    padding: 11,
    borderRadius: 12,
    backgroundColor: 'rgba(52, 211, 153, 0.09)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.25)',
  },
  noteText: { flex: 1, color: '#B7F4DC', fontSize: 11, lineHeight: 16 },
});
