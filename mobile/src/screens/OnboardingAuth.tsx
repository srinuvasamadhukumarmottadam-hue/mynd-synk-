import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ShieldCheck, Sparkles, ArrowRight } from 'lucide-react-native';
import { Colors, Gradients } from '../theme/colors';
import { useLang } from '../lib/i18n';
import { DEFAULT_USER_AVATAR, DEMO_FRIENDS } from '../data/mockData';
import { StylizedAvatar } from '../components/StylizedAvatar';
import { BrainLinkArc, GlassCard, GlowButton, LangSwitch } from '../components/UI';

interface OnboardingProps {
  onComplete: (name: string) => void;
}

export function OnboardingAuthScreen({ onComplete }: OnboardingProps) {
  const { L } = useLang();
  const [step, setStep] = useState<'welcome' | 'auth'>('welcome');
  const [contact, setContact] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [ageOk, setAgeOk] = useState(true);

  return (
    <LinearGradient colors={Gradients.screen as unknown as [string, string, ...string[]]} style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.brand}>
          Mind <Text style={{ color: Colors.neonPink }}>Synk</Text>
        </Text>
        <LangSwitch />
      </View>

      {step === 'welcome' ? (
        <View style={styles.center}>
          <View style={styles.taglinePill}>
            <Sparkles size={13} color={Colors.cyanGlow} />
            <Text style={styles.taglineText}>
              {L('THINK • CONNECT • PLAY • BELONG', 'ఆలోచించండి • కలవండి • ఆడండి • చెందండి')}
            </Text>
          </View>

          <View style={styles.heroDuo}>
            <StylizedAvatar config={DEFAULT_USER_AVATAR} size={96} showBrainGlow />
            <BrainLinkArc />
            <StylizedAvatar config={DEMO_FRIENDS[0].avatar} size={96} showBrainGlow />
          </View>

          <Text style={styles.heroTitle}>
            {L('Find people who\n', 'మీ తరంగంలో ఆలోచించే\n')}
            <Text style={{ color: Colors.cyanGlow }}>{L('think like you.', 'స్నేహితులను కలవండి.')}</Text>
          </Text>
          <Text style={styles.heroSub}>
            {L(
              'Play animated mind games, meet friends by shared interests, join live voice rooms, and get smart conversation tips.',
              'సరదా మైండ్ గేమ్స్ ఆడండి, ఆసక్తులతో స్నేహితులను కలవండి, లైవ్ వాయిస్ రూమ్‌లలో చేరండి.'
            )}
          </Text>

          <View style={styles.ctaStack}>
            <GlowButton label={L('Get Started  →', 'ప్రారంభించండి  →')} onPress={() => setStep('auth')} />
            <TouchableOpacity style={styles.ghostBtn} onPress={() => onComplete(L('Explorer', 'అన్వేషకుడు'))}>
              <Text style={styles.ghostText}>{L('Explore as Guest', 'అతిథిగా అన్వేషించండి')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.authWrap}>
          <GlassCard borderColor={Colors.borderStrong} style={{ gap: 13 }}>
            <Text style={styles.eyebrow}>{L('LOCAL DEMO SIGN IN', 'స్థానిక డెమో సైన్ ఇన్')}</Text>
            <Text style={styles.authTitle}>{L('Create your Mind Synk space', 'మీ Mind Synk స్థలాన్ని సృష్టించండి')}</Text>

            <TextInput
              style={styles.input}
              placeholder={L('Your display name', 'మీ పేరు')}
              placeholderTextColor={Colors.textMuted}
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={styles.input}
              placeholder={L('Phone number or email', 'ఫోన్ నంబర్ లేదా ఈమెయిల్')}
              placeholderTextColor={Colors.textMuted}
              value={contact}
              onChangeText={setContact}
              autoCapitalize="none"
            />

            {!otpSent ? (
              <GlowButton
                label={L('Send Demo OTP', 'డెమో OTP పంపండి')}
                onPress={() => setOtpSent(true)}
                colors={Gradients.blueBtn}
              />
            ) : (
              <>
                <TextInput
                  style={styles.input}
                  placeholder={L('Enter any 4-digit demo OTP (e.g. 1234)', 'ఏదైనా 4 అంకెల OTP (ఉదా: 1234)')}
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={setOtp}
                />
                <GlowButton
                  label={L('Enter Mind Synk  →', 'Mind Synk‌లోకి ప్రవేశించండి  →')}
                  onPress={() => onComplete(name.trim() || L('Madhu', 'మధు'))}
                />
              </>
            )}

            <TouchableOpacity style={styles.ageRow} onPress={() => setAgeOk(!ageOk)}>
              <View style={[styles.checkbox, ageOk && styles.checkboxOn]}>
                {ageOk && <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '700' }}>✓</Text>}
              </View>
              <Text style={styles.ageText}>
                {L('I confirm age-appropriate access (18+ preview).', 'నేను 18+ వయస్సు నిర్ధారిస్తున్నాను (ప్రివ్యూ).')}
              </Text>
            </TouchableOpacity>

            <View style={styles.localNote}>
              <ShieldCheck size={14} color={Colors.emerald} />
              <Text style={styles.localNoteText}>
                {L(
                  'Demo only: OTP verification and accounts are stored locally on your device.',
                  'డెమో మాత్రమే: OTP మరియు ఖాతా ఈ పరికరంలో స్థానికంగా సేవ్ అవుతాయి.'
                )}
              </Text>
            </View>
          </GlassCard>

          <TouchableOpacity style={styles.backRow} onPress={() => setStep('welcome')}>
            <Text style={styles.ghostText}>{L('← Back', '← వెనుకకు')}</Text>
            <ArrowRight size={0} color="transparent" />
          </TouchableOpacity>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 52, paddingBottom: 32 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { color: Colors.white, fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  center: { flex: 1, justifyContent: 'center', gap: 18 },
  taglinePill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    backgroundColor: 'rgba(20, 125, 255, 0.14)',
  },
  taglineText: { color: Colors.cyanGlow, fontSize: 10, fontWeight: '700', letterSpacing: 0.7 },
  heroDuo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 14,
  },
  heroTitle: { color: Colors.white, fontSize: 32, fontWeight: '800', textAlign: 'center', lineHeight: 40 },
  heroSub: { color: Colors.textSoft, fontSize: 14, textAlign: 'center', lineHeight: 21, paddingHorizontal: 10 },
  ctaStack: { gap: 10, marginTop: 12 },
  ghostBtn: { alignItems: 'center', paddingVertical: 10 },
  ghostText: { color: Colors.textSoft, fontSize: 14, fontWeight: '600' },
  authWrap: { flex: 1, justifyContent: 'center', gap: 14 },
  eyebrow: { color: Colors.cyanGlow, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  authTitle: { color: Colors.white, fontSize: 22, fontWeight: '700' },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: 'rgba(5, 9, 30, 0.75)',
    color: Colors.white,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  ageRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: Colors.violet, borderColor: Colors.violet },
  ageText: { flex: 1, color: Colors.textSoft, fontSize: 12 },
  localNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(52,211,153,0.08)',
  },
  localNoteText: { flex: 1, color: '#B7F4DC', fontSize: 11, lineHeight: 16 },
  backRow: { flexDirection: 'row', justifyContent: 'center', padding: 8 },
});
