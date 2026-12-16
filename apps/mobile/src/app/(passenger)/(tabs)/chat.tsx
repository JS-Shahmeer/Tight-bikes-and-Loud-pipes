import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotoText, TabScreenHeader } from '@/components';
import { CHATS, getRider } from '@/data/passenger';
import { colors, spacing } from '@/theme';

export default function ChatList() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <TabScreenHeader title="Chat" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        {CHATS.map((c) => {
          const rider = getRider(c.riderId);
          return (
            <Pressable
              key={c.id}
              testID={`chat-${c.id}`}
              onPress={() => router.push({ pathname: '/chat-thread', params: { id: c.riderId } })}
              style={styles.row}
            >
              <Image source={rider.photo} style={styles.avatar} contentFit="cover" />
              <View style={{ flex: 1, gap: 2 }}>
                <View style={styles.nameRow}>
                  <MotoText variant="h3" numberOfLines={1} style={{ fontSize: 16, flex: 1 }}>
                    {rider.name}
                  </MotoText>
                  <MotoText variant="caption">{c.time}</MotoText>
                </View>
                <MotoText variant="body" numberOfLines={1} style={c.unread ? styles.unreadText : undefined}>
                  {c.last}
                </MotoText>
              </View>
              {c.unread > 0 ? (
                <View style={styles.badge}>
                  <MotoText variant="label" color={colors.onBrandPrimary}>
                    {String(c.unread)}
                  </MotoText>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { padding: spacing.lg, gap: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  avatar: { width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: colors.chromeMid },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  unreadText: { color: colors.onSurface },
  badge: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
