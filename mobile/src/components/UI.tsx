import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Defs, LinearGradient as SvgGrad, Path, Stop } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Gradients } from '../theme/colors';
import { useLang } from '../lib/i18n';

export function GlassCard({
  children,
  borderColor = Colors.border,
  style,
}: {
  children: React.ReactNode;
  borderColor?: string;
  style?: object;
}) {
  return (
    <View style={[styles.card, { borderColor }, style]}>
      {children}
    </View>
  );
}

export function GlowButton({
  label,
  onPress,
  colors = Gradients.primaryBtn,
  style,
}: {
  label: string;
  onPress: () => void;
  colors?: readonly [string, string, ...string[]];
  style?: object;
}) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[styles.btnWrap, style]}>
      <LinearGradient
        colors={colors as [string, string, ...string[]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.btnInner}
      >
        <Text style={styles.btnText}>{label}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

export function LangSwitch({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLang();
  return (
    <View style={[styles.langWrap, compact && { padding: 2 }]}>
      <TouchableOpacity
        onPress={() => setLang('en')}
        style={[styles.langBtn, lang === 'en' && styles.langActive]}
      >
        <Text style={[styles.langText, lang === 'en' && styles.langTextActive]}>EN</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => setLang('te')}
        style={[styles.langBtn, lang === 'te' && styles.langActive]}
      >
        <Text style={[styles.langText, lang === 'te' && styles.langTextActive]}>తెలుగు</Text>
      </TouchableOpacity>
    </View>
  );
}

export function BrainLinkArc() {
  return (
    <View style={styles.arcWrap}>
      <Svg width="100%" height={56} viewBox="0 0 180 56">
        <Defs>
          <SvgGrad id="synkArcGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <Stop offset="0%" stopColor="#38BDF8" />
            <Stop offset="50%" stopColor="#A855F7" />
            <Stop offset="100%" stopColor="#FF5CA8" />
          </SvgGrad>
        </Defs>
        <Path
          d="M4 42 C38 8 68 8 90 26 C112 8 142 8 176 42"
          stroke="url(#synkArcGrad)"
          strokeWidth={3.5}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d="M90 29 C84 22 77 25 81 31 C84 35 90 39 90 39 C90 39 96 35 99 31 C103 25 96 22 90 29 Z"
          fill="#FF5CA8"
          stroke="#FFFFFF"
          strokeWidth={1.1}
        />
      </Svg>
    </View>
  );
}

export function ScreenBg({ children }: { children: React.ReactNode }) {
  return (
    <LinearGradient colors={Gradients.screen as unknown as [string, string, ...string[]]} style={styles.bg}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  scroll: { padding: 18, paddingBottom: 110, gap: 14 },
  card: {
    borderRadius: 20,
    borderWidth: 1.2,
    backgroundColor: Colors.glass,
    padding: 16,
  },
  btnWrap: {
    borderRadius: 999,
    overflow: 'hidden',
    shadowColor: Colors.electricBlue,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  btnInner: {
    paddingVertical: 13,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  langWrap: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 3,
  },
  langBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  langActive: {
    backgroundColor: Colors.violet,
  },
  langText: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  langTextActive: {
    color: '#FFFFFF',
  },
  arcWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: -10,
  },
});
