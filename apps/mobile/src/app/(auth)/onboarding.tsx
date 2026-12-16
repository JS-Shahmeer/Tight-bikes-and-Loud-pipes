import { useRef, useState } from 'react';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IgnitionButton, MotoText } from '@/components';
import { AuthLink } from '@/components/AuthFields';
import { colors, spacing } from '@/theme';

const SLIDES = [
  {
    key: 's1',
    tag: '01 — Hail',
    title: 'Two Taps.\nEngine On.',
    body: 'Drop a pin, a verified rider revs to your curb. You ride pillion — no wheel, no worries.',
    image: 'https://images.unsplash.com/photo-1599179110897-2e0afe4a8b35?crop=entropy&cs=srgb&fm=jpg&q=85&w=1080',
  },
  {
    key: 's2',
    tag: '02 — Route',
    title: 'Stack Your\nStops.',
    body: 'Chain A → B → C on a single ride. Reorder, add, remove — all on one lime route rail.',
    image: 'https://images.unsplash.com/photo-1517026575980-3e1e2dedeab4?crop=entropy&cs=srgb&fm=jpg&q=85&w=1080',
  },
  {
    key: 's3',
    tag: '03 — Earn',
    title: 'Or Ride\nFor Cash.',
    body: 'Flip to Rider mode, fire the ignition and turn your machine into a paycheck.',
    image: 'https://images.unsplash.com/photo-1591260035149-2829f11fdefe?crop=entropy&cs=srgb&fm=jpg&q=85&w=1080',
  },
];

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList<(typeof SLIDES)[number]>>(null);
  const last = index === SLIDES.length - 1;

  const next = () => {
    const n = index + 1;
    if (n >= SLIDES.length) {
      router.push('/(auth)/role-select');
      return;
    }
    setIndex(n);
    list.current?.scrollToIndex({ index: n, animated: true });
  };

  return (
    <View style={styles.root}>
      <FlatList
        ref={list}
        data={SLIDES}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={{ width, height }}>
            <Image source={item.image} style={styles.image} contentFit="cover" />
            <LinearGradient
              colors={['rgba(10,10,10,0.2)', 'rgba(10,10,10,0.75)', colors.surface]}
              locations={[0, 0.55, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.stripe} />
            <View style={[styles.copy, { paddingBottom: insets.bottom + 220, paddingTop: insets.top }]}>
              <Animated.View key={item.key} entering={FadeInDown.duration(500)}>
                <MotoText variant="label" color={colors.brandPrimary}>
                  {item.tag}
                </MotoText>
                <MotoText variant="hero" style={styles.title}>
                  {item.title}
                </MotoText>
                <MotoText variant="body" style={styles.body}>
                  {item.body}
                </MotoText>
              </Animated.View>
            </View>
          </View>
        )}
      />
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => (
            <View key={s.key} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        <IgnitionButton
          testID="onboarding-next-button"
          label={last ? 'Get Started' : 'Next'}
          icon={last ? 'flag-checkered' : 'chevron-right'}
          onPress={next}
        />
        <AuthLink
          testID="onboarding-signin-link"
          text="Already got a garage pass?"
          cta="SIGN IN"
          onPress={() => router.push('/(auth)/sign-in')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  image: { ...StyleSheet.absoluteFill },
  stripe: {
    position: 'absolute',
    left: spacing.xl,
    bottom: 300,
    width: 54,
    height: 5,
    backgroundColor: colors.brandPrimary,
  },
  copy: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: spacing.xl },
  title: { marginTop: spacing.md, fontSize: 52, lineHeight: 50 },
  body: { marginTop: spacing.lg, maxWidth: '92%', fontSize: 15, lineHeight: 22 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: spacing.xl, gap: spacing.lg },
  dots: { flexDirection: 'row', gap: spacing.sm },
  dot: { width: 22, height: 5, borderRadius: 2, backgroundColor: colors.surfaceTertiary },
  dotActive: { backgroundColor: colors.brandPrimary, width: 34 },
});
