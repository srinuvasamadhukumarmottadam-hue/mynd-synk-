import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { AvatarConfig } from '../data/mockData';

interface StylizedAvatarProps {
  config: AvatarConfig;
  size?: number;
  animated?: boolean;
  showBrainGlow?: boolean;
  facing?: 'left' | 'right' | 'center';
}

export function StylizedAvatar({
  config,
  size = 86,
  animated = true,
  showBrainGlow = false,
}: StylizedAvatarProps) {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    if (!animated) return;
    const bob = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -5, duration: 1500, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 2, duration: 1500, useNativeDriver: true }),
      ])
    );
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.72, duration: 1200, useNativeDriver: true }),
      ])
    );
    bob.start();
    pulse.start();
    return () => {
      bob.stop();
      pulse.stop();
    };
  }, [animated, floatAnim, pulseAnim]);

  const idSuffix = `${config.aura.replace('#', '')}-${size}`;
  const eyeY = config.mood === 'curious' ? 49 : 50;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Animated.View
        style={[
          styles.auraRing,
          {
            width: size * 0.94,
            height: size * 0.94,
            borderRadius: size * 0.5,
            borderColor: config.aura,
            shadowColor: config.aura,
            opacity: pulseAnim,
          },
        ]}
      />
      <Animated.View style={{ transform: [{ translateY: floatAnim }] }}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id={`bg-${idSuffix}`} cx="50%" cy="35%" r="60%">
              <Stop offset="0%" stopColor={config.aura} stopOpacity="0.45" />
              <Stop offset="100%" stopColor="#080D2B" stopOpacity="0.92" />
            </RadialGradient>
            <LinearGradient id={`shirt-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={config.shirt} />
              <Stop offset="100%" stopColor="#1B1048" />
            </LinearGradient>
            <RadialGradient id={`skin-${idSuffix}`} cx="40%" cy="32%" r="65%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
              <Stop offset="45%" stopColor={config.skin} stopOpacity="1" />
              <Stop offset="100%" stopColor={config.skin} stopOpacity="0.95" />
            </RadialGradient>
          </Defs>

          {/* Soft circular badge backdrop */}
          <Circle cx="50" cy="50" r="45" fill={`url(#bg-${idSuffix})`} />

          {/* Optional floating neon brain aura */}
          {showBrainGlow && (
            <Path
              d="M36 22 C33 15 41 11 46 15 C50 11 58 14 57 20 C62 21 63 28 57 30 H37 C32 29 31 23 36 22 Z"
              fill={config.aura}
              fillOpacity={0.28}
              stroke={config.aura}
              strokeWidth={1.8}
            />
          )}

          {/* Shoulders / 3D stylized hoodie */}
          <Path
            d="M22 86 C24 68 35 63 50 63 C65 63 76 68 78 86 Q50 96 22 86 Z"
            fill={`url(#shirt-${idSuffix})`}
          />
          <Ellipse cx="40" cy="72" rx="8" ry="4" fill="#FFFFFF" fillOpacity={0.14} />

          {/* Neck */}
          <Rect x="44" y="59" width="12" height="10" rx="5" fill={config.skin} />

          {/* Ears */}
          <Circle cx="29" cy="51" r="5" fill={config.skin} />
          <Circle cx="71" cy="51" r="5" fill={config.skin} />

          {/* Head */}
          <Ellipse cx="50" cy="48" rx="22" ry="21" fill={`url(#skin-${idSuffix})`} />
          {/* Glossy 3D cheek highlight */}
          <Ellipse cx="42" cy="40" rx="7" ry="3.5" fill="#FFFFFF" fillOpacity={0.22} />

          {/* Stylized hair */}
          <Path
            d="M27 46 C26 26 40 20 52 21 C66 22 74 32 73 46 C69 36 62 32 54 34 C46 31 35 34 27 46 Z"
            fill={config.hair}
          />
          <Path
            d="M35 28 C43 24 56 24 62 29"
            stroke="#FFFFFF"
            strokeOpacity={0.28}
            strokeWidth={2}
            strokeLinecap="round"
            fill="none"
          />

          {/* Cheek blush */}
          <Ellipse cx="38" cy="55" rx="4.2" ry="2.2" fill="#FF5CA8" fillOpacity={0.34} />
          <Ellipse cx="62" cy="55" rx="4.2" ry="2.2" fill="#FF5CA8" fillOpacity={0.34} />

          {/* Eyes */}
          <Circle cx="42" cy={eyeY} r={config.mood === 'excited' ? 3.4 : 2.9} fill="#14162E" />
          <Circle cx="58" cy={eyeY} r={config.mood === 'excited' ? 3.4 : 2.9} fill="#14162E" />
          <Circle cx="43.1" cy={eyeY - 1} r={1.1} fill="#FFFFFF" />
          <Circle cx="59.1" cy={eyeY - 1} r={1.1} fill="#FFFFFF" />

          {/* Mouth by mood */}
          {config.mood === 'excited' ? (
            <Path d="M43 57 Q50 65 57 57 Z" fill="#FFFFFF" stroke="#14162E" strokeWidth={1.2} />
          ) : config.mood === 'curious' ? (
            <Path d="M45 59 Q50 57 55 59" stroke="#14162E" strokeWidth={2.2} strokeLinecap="round" fill="none" />
          ) : config.mood === 'calm' ? (
            <Path d="M45 58 Q50 61 55 58" stroke="#14162E" strokeWidth={2} strokeLinecap="round" fill="none" />
          ) : (
            <Path d="M43 57 Q50 64 57 57" stroke="#14162E" strokeWidth={2.2} strokeLinecap="round" fill="none" />
          )}

          {/* Accessories */}
          {config.accessory === 'glasses' && (
            <>
              <Circle cx="42" cy={eyeY} r="7.2" stroke="#38BDF8" strokeWidth="2.1" fill="#38BDF8" fillOpacity={0.12} />
              <Circle cx="58" cy={eyeY} r="7.2" stroke="#38BDF8" strokeWidth="2.1" fill="#38BDF8" fillOpacity={0.12} />
              <Path d="M49 50 H51" stroke="#38BDF8" strokeWidth="2" />
            </>
          )}
          {config.accessory === 'headphones' && (
            <>
              <Path d="M26 48 C26 24 74 24 74 48" stroke="#38BDF8" strokeWidth="4.2" fill="none" strokeLinecap="round" />
              <Rect x="22" y="45" width="8" height="14" rx="4" fill="#D946EF" />
              <Rect x="70" y="45" width="8" height="14" rx="4" fill="#D946EF" />
            </>
          )}
          {config.accessory === 'halo' && (
            <Ellipse cx="50" cy="18" rx="18" ry="4.5" stroke="#FACC15" strokeWidth="2.4" fill="none" />
          )}
          {config.accessory === 'crown' && (
            <Path d="M35 26 L38 14 L46 21 L50 11 L54 21 L62 14 L65 26 Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1" />
          )}
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  auraRing: {
    position: 'absolute',
    borderWidth: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.75,
    shadowRadius: 12,
    elevation: 8,
  },
});
