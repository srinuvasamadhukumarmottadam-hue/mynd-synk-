import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Headphones, Mic, Send, Sparkles, Video } from 'lucide-react-native';
import { Colors, Gradients } from '../theme/colors';
import { useLang } from '../lib/i18n';
import { ChatMessage, DEMO_FRIENDS, FriendProfile, LIVE_ROOMS } from '../data/mockData';
import { StylizedAvatar } from '../components/StylizedAvatar';
import { GlassCard } from '../components/UI';

interface ChatScreenProps {
  messages: ChatMessage[];
  activePeerId: string;
  onSelectPeer: (id: string) => void;
  onSendMessage: (text: string) => void;
  onOpenAssistant: () => void;
  blockedIds: string[];
}

export function ChatScreen({
  messages,
  activePeerId,
  onSelectPeer,
  onSendMessage,
  onOpenAssistant,
  blockedIds,
}: ChatScreenProps) {
  const { lang, L } = useLang();
  const [view, setView] = useState<'chat' | 'rooms'>('chat');
  const [draft, setDraft] = useState('');
  const [joinedRoomId, setJoinedRoomId] = useState<string | null>(null);

  const peer: FriendProfile = DEMO_FRIENDS.find((f) => f.id === activePeerId) || DEMO_FRIENDS[0];
  const isBlocked = blockedIds.includes(peer.id);
  const thread = messages.filter((m) => m.peerId === peer.id);

  const send = () => {
    if (!draft.trim() || isBlocked) return;
    onSendMessage(draft.trim());
    setDraft('');
  };

  return (
    <LinearGradient colors={Gradients.screen as unknown as [string, string, ...string[]]} style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.top}>
          <Text style={styles.eyebrow}>{L('CHAT & LIVE ROOMS', 'చాట్ & లైవ్ రూమ్స్')}</Text>
          <View style={styles.modeSwitch}>
            <TouchableOpacity style={[styles.tab, view === 'chat' && styles.tabOn]} onPress={() => setView('chat')}>
              <Text style={[styles.tabText, view === 'chat' && { color: '#FFF' }]}>{L('Private Chat', 'ప్రైవేట్ చాట్')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tab, view === 'rooms' && styles.tabOn]} onPress={() => setView('rooms')}>
              <Text style={[styles.tabText, view === 'rooms' && { color: '#FFF' }]}>{L('Live Rooms', 'లైవ్ రూమ్స్')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {view === 'chat' ? (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.peerRow} style={{ flexGrow: 0 }}>
              {DEMO_FRIENDS.map((f) => (
                <TouchableOpacity
                  key={f.id}
                  style={[styles.peerChip, f.id === peer.id && styles.peerChipOn]}
                  onPress={() => onSelectPeer(f.id)}
                >
                  <StylizedAvatar config={f.avatar} size={28} animated={false} />
                  <Text style={styles.peerName}>{f.name[lang]}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.chatHeader}>
              <StylizedAvatar config={peer.avatar} size={38} animated={false} />
              <View style={{ flex: 1 }}>
                <Text style={styles.peerTitle}>{peer.name[lang]}</Text>
                <Text style={styles.peerSub}>{L('Sample profile · local chat', 'నమూనా ప్రొఫైల్ · స్థానిక చాట్')}</Text>
              </View>
              <TouchableOpacity style={styles.hBtn} onPress={onOpenAssistant}>
                <Sparkles size={16} color={Colors.neonPink} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.hBtn}>
                <Mic size={16} color={Colors.cyanGlow} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.hBtn}>
                <Video size={16} color={Colors.textSoft} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.thread} contentContainerStyle={{ gap: 10, paddingBottom: 14 }}>
              {isBlocked ? (
                <GlassCard><Text style={styles.blockedText}>{L('This profile is blocked. Unblock in Profile → Safety.', 'ఈ ప్రొఫైల్ బ్లాక్ చేయబడింది. ప్రొఫైల్‌లో అన్‌బ్లాక్ చేయండి.')}</Text></GlassCard>
              ) : thread.length ? (
                thread.map((m) => (
                  <View key={m.id} style={[styles.bubble, m.from === 'you' ? styles.bubbleYou : styles.bubblePeer]}>
                    <Text style={styles.bubbleText}>{m.text}</Text>
                    <Text style={styles.bubbleTime}>{m.time}</Text>
                  </View>
                ))
              ) : (
                <GlassCard style={{ alignItems: 'center', gap: 8 }}>
                  <Text style={styles.emptyTitle}>{L('Start a warm chat!', 'ఆత్మీయ సంభాషణ ప్రారంభించండి!')}</Text>
                  <TouchableOpacity style={styles.aiPill} onPress={onOpenAssistant}>
                    <Sparkles size={14} color="#FFF" />
                    <Text style={styles.aiPillText}>{L('Ask Synk Helper for an opener', 'సింక్ హెల్పర్‌ను అడగండి')}</Text>
                  </TouchableOpacity>
                </GlassCard>
              )}
            </ScrollView>

            <View style={styles.composer}>
              <TouchableOpacity style={styles.aiBtn} onPress={onOpenAssistant}>
                <Sparkles size={18} color="#FFF" />
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                placeholder={L('Write a message…', 'సందేశం రాయండి…')}
                placeholderTextColor={Colors.textMuted}
                value={draft}
                onChangeText={setDraft}
                editable={!isBlocked}
              />
              <TouchableOpacity style={styles.sendBtn} onPress={send} disabled={!draft.trim() || isBlocked}>
                <Send size={17} color="#FFF" />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <ScrollView contentContainerStyle={styles.roomsList}>
            {LIVE_ROOMS.map((room) => {
              const joined = joinedRoomId === room.id;
              return (
                <GlassCard key={room.id} borderColor={`${room.color}77`} style={{ gap: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View style={[styles.roomIcon, { backgroundColor: `${room.color}25` }]}>
                      <Headphones size={20} color={room.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.roomTitle}>{room.title[lang]}</Text>
                      <Text style={styles.roomSub}>{room.topic[lang]}</Text>
                    </View>
                    <Text style={styles.roomLive}>● {room.listeners}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.joinBtn, joined && { backgroundColor: Colors.emerald }]}
                    onPress={() => setJoinedRoomId(joined ? null : room.id)}
                  >
                    <Text style={styles.joinText}>
                      {joined ? L('Listening (demo preview) · Tap to leave', 'వింటున్నారు (ప్రివ్యూ) · బయటకు') : L('Join Voice Room', 'వాయిస్ రూమ్‌లో చేరండి')}
                    </Text>
                  </TouchableOpacity>
                </GlassCard>
              );
            })}
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 46, paddingHorizontal: 16, paddingBottom: 86 },
  top: { gap: 10, marginBottom: 10 },
  eyebrow: { color: Colors.cyanGlow, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  modeSwitch: { flexDirection: 'row', backgroundColor: Colors.glass, borderRadius: 999, padding: 3, borderWidth: 1, borderColor: Colors.border },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 999 },
  tabOn: { backgroundColor: Colors.electricBlue },
  tabText: { color: Colors.textMuted, fontSize: 13, fontWeight: '700' },
  peerRow: { gap: 8, paddingVertical: 6 },
  peerChip: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 4, paddingRight: 12, borderRadius: 999, backgroundColor: Colors.glass, borderWidth: 1, borderColor: Colors.border },
  peerChipOn: { borderColor: Colors.cyanGlow, backgroundColor: 'rgba(20,125,255,0.2)' },
  peerName: { color: Colors.white, fontSize: 12, fontWeight: '600' },
  chatHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.border },
  peerTitle: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  peerSub: { color: Colors.textMuted, fontSize: 11 },
  hBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  thread: { flex: 1, paddingTop: 12 },
  bubble: { maxWidth: '80%', borderRadius: 16, padding: 11 },
  bubbleYou: { alignSelf: 'flex-end', backgroundColor: '#1E3A8A', borderWidth: 1, borderColor: 'rgba(56,189,248,0.4)' },
  bubblePeer: { alignSelf: 'flex-start', backgroundColor: 'rgba(37,16,79,0.85)', borderWidth: 1, borderColor: 'rgba(217,70,239,0.3)' },
  bubbleText: { color: Colors.white, fontSize: 14, lineHeight: 19 },
  bubbleTime: { color: Colors.textMuted, fontSize: 9, marginTop: 4, textAlign: 'right' },
  blockedText: { color: Colors.textSoft, textAlign: 'center', fontSize: 13 },
  emptyTitle: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  aiPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.violet, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  aiPillText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 8 },
  aiBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.neonPink, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, borderRadius: 999, borderWidth: 1, borderColor: Colors.border, backgroundColor: 'rgba(5,9,30,0.85)', color: Colors.white, paddingHorizontal: 16, paddingVertical: 10, fontSize: 14 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.electricBlue, alignItems: 'center', justifyContent: 'center' },
  roomsList: { gap: 12, paddingTop: 6, paddingBottom: 24 },
  roomIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  roomTitle: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  roomSub: { color: Colors.textSoft, fontSize: 12 },
  roomLive: { color: Colors.emerald, fontSize: 12, fontWeight: '700' },
  joinBtn: { backgroundColor: Colors.violet, borderRadius: 999, paddingVertical: 10, alignItems: 'center' },
  joinText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
});
