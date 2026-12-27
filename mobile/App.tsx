import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Brain, Home, LucideIcon, MessageCircle, User, Users } from 'lucide-react-native';
import { Colors } from './src/theme/colors';
import { LanguageProvider, useLang } from './src/lib/i18n';
import {
  AvatarConfig,
  ChatMessage,
  DEFAULT_USER_AVATAR,
  DEMO_FRIENDS,
} from './src/data/mockData';
import { OnboardingAuthScreen } from './src/screens/OnboardingAuth';
import { HomeScreen } from './src/screens/HomeScreen';
import { FriendsScreen } from './src/screens/FriendsScreen';
import { SynkArenaScreen } from './src/screens/SynkArenaScreen';
import { ChatScreen } from './src/screens/ChatScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { SynkAssistantModal } from './src/components/SynkAssistantModal';

type TabKey = 'home' | 'friends' | 'synk' | 'chat' | 'profile';

const STORAGE_KEY = 'mindsynk_mobile:state';

function MainApp() {
  const { lang, L } = useLang();
  const [onboarded, setOnboarded] = useState(false);
  const [tab, setTab] = useState<TabKey>('home');
  const [userName, setUserName] = useState('Madhu');
  const [avatar, setAvatar] = useState<AvatarConfig>(DEFAULT_USER_AVATAR);
  const [userInterests, setUserInterests] = useState<string[]>(['music', 'games', 'space']);
  const [friendIds, setFriendIds] = useState<string[]>(['nova']);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [xp, setXp] = useState(140);
  const [streak] = useState(3);
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [activePeerId, setActivePeerId] = useState('nova');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      peerId: 'nova',
      from: 'peer',
      text: lang === 'te' ? 'హాయ్! సరదా మైండ్ మ్యాచ్ రౌండ్ ఆడదామా?' : 'Hey! Ready for a fun Mind Match round?',
      time: '10:18',
    },
  ]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const s = JSON.parse(raw);
        if (s.userName) setUserName(s.userName);
        if (s.avatar) setAvatar(s.avatar);
        if (s.userInterests) setUserInterests(s.userInterests);
        if (s.friendIds) setFriendIds(s.friendIds);
        if (s.blockedIds) setBlockedIds(s.blockedIds);
        if (typeof s.xp === 'number') setXp(s.xp);
        if (s.unlockedIds) setUnlockedIds(s.unlockedIds);
        if (s.onboarded) setOnboarded(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ onboarded, userName, avatar, userInterests, friendIds, blockedIds, xp, unlockedIds })
    ).catch(() => {});
  }, [onboarded, userName, avatar, userInterests, friendIds, blockedIds, xp, unlockedIds]);

  const unlock = (id: string) => {
    setUnlockedIds((curr) => (curr.includes(id) ? curr : [...curr, id]));
  };

  const handleSendMessage = (text: string) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((curr) => [...curr, { id: `${Date.now()}`, peerId: activePeerId, from: 'you', text, time }]);
    unlock('social-spark');
  };

  const handleOpenAssistant = () => {
    unlock('ai-buddy');
    setAssistantOpen(true);
  };

  const handleReset = () => {
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
    setOnboarded(false);
    setXp(140);
    setUnlockedIds([]);
    setBlockedIds([]);
    setFriendIds(['nova']);
    setAvatar(DEFAULT_USER_AVATAR);
  };

  if (!onboarded) {
    return (
      <>
        <StatusBar style="light" />
        <OnboardingAuthScreen
          onComplete={(name) => {
            setUserName(name);
            setOnboarded(true);
          }}
        />
      </>
    );
  }

  const activeFriend = DEMO_FRIENDS.find((f) => f.id === activePeerId) || DEMO_FRIENDS[0];

  const navItems: { key: TabKey; label: string; Icon: LucideIcon }[] = [
    { key: 'home', label: L('Home', 'హోమ్'), Icon: Home },
    { key: 'friends', label: L('Friends', 'స్నేహ'), Icon: Users },
    { key: 'synk', label: 'Synk', Icon: Brain },
    { key: 'chat', label: L('Chat', 'చాట్'), Icon: MessageCircle },
    { key: 'profile', label: L('Profile', 'ప్రొఫైల్'), Icon: User },
  ];

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {tab === 'home' && (
        <HomeScreen
          userName={userName}
          avatar={avatar}
          xp={xp}
          streak={streak}
          userInterests={userInterests}
          unreadCount={2}
          onGoTab={setTab}
          onOpenAssistant={handleOpenAssistant}
          onPickFriendChat={(id) => { setActivePeerId(id); setTab('chat'); }}
        />
      )}

      {tab === 'friends' && (
        <FriendsScreen
          userInterests={userInterests}
          friendIds={friendIds}
          blockedIds={blockedIds}
          onToggleFriend={(id) => setFriendIds((curr) => (curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]))}
          onBlock={(id) => setBlockedIds((curr) => [...new Set([...curr, id])])}
          onChat={(id) => { setActivePeerId(id); setTab('chat'); }}
        />
      )}

      {tab === 'synk' && (
        <SynkArenaScreen
          userAvatar={avatar}
          userName={userName}
          onGainXp={(amount, achId) => {
            setXp((v) => v + amount);
            if (achId) unlock(achId);
          }}
        />
      )}

      {tab === 'chat' && (
        <ChatScreen
          messages={messages}
          activePeerId={activePeerId}
          onSelectPeer={setActivePeerId}
          onSendMessage={handleSendMessage}
          onOpenAssistant={handleOpenAssistant}
          blockedIds={blockedIds}
        />
      )}

      {tab === 'profile' && (
        <ProfileScreen
          userName={userName}
          avatar={avatar}
          onChangeAvatar={setAvatar}
          userInterests={userInterests}
          onToggleInterest={(id) => setUserInterests((curr) => (curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]))}
          xp={xp}
          unlockedIds={unlockedIds}
          blockedIds={blockedIds}
          onUnblock={(id) => setBlockedIds((curr) => curr.filter((x) => x !== id))}
          onResetAll={handleReset}
        />
      )}

      {/* 5-tab floating neon bottom navigation */}
      <View style={styles.tabBar}>
        {navItems.map(({ key, label, Icon }) => {
          const active = tab === key;
          const isCenter = key === 'synk';
          return (
            <TouchableOpacity
              key={key}
              activeOpacity={0.8}
              onPress={() => setTab(key)}
              style={[styles.tabItem, isCenter && styles.centerWrap]}
            >
              {isCenter ? (
                <View style={[styles.centerOrb, active && styles.centerOrbActive]}>
                  <Icon size={22} color="#FFFFFF" />
                </View>
              ) : (
                <Icon size={20} color={active ? Colors.cyanGlow : Colors.textMuted} />
              )}
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <SynkAssistantModal
        visible={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        userInterests={userInterests}
        activeFriend={activeFriend}
        onUseStarter={(text) => {
          handleSendMessage(text);
          setTab('chat');
        }}
        onOpenArena={() => setTab('synk')}
        onPickFriend={(id) => {
          setActivePeerId(id);
          setTab('chat');
        }}
      />
    </View>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <MainApp />
    </LanguageProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.midnightNavy },
  tabBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 16,
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: 32,
    backgroundColor: 'rgba(10, 16, 46, 0.94)',
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 12,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  centerWrap: { marginTop: -22 },
  centerOrb: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.violet,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.65)',
    shadowColor: Colors.neonPink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 8,
  },
  centerOrbActive: {
    backgroundColor: Colors.electricBlue,
    shadowColor: Colors.cyanGlow,
  },
  tabLabel: { color: Colors.textMuted, fontSize: 10, fontWeight: '700' },
  tabLabelActive: { color: Colors.cyanGlow },
});
