import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ChatMessage } from '@tblp/shared';
import { MotoInput, MotoText, ScreenHeader } from '@/components';
import { CHAT_THREAD, getRider } from '@/data/passenger';
import { colors, radius, spacing } from '@/theme';

/** One-to-one ride chat with a rider. Messages stay local until the WebSocket chat lands in Step 3. */
export default function ChatThread() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const rider = getRider(id);
  const [messages, setMessages] = useState<ChatMessage[]>(CHAT_THREAD);
  const [draft, setDraft] = useState('');

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setMessages((m) => [...m, { id: `m${m.length + 1}`, me: true, text, time: 'Now' }]);
    setDraft('');
  };

  return (
    <View style={styles.root}>
      <ScreenHeader eyebrow="Ride chat" title={rider.name} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.body, { paddingBottom: spacing.lg }]}>
        {messages.map((m) => (
          <View key={m.id} style={[styles.bubbleRow, m.me ? styles.rowMe : styles.rowThem]}>
            <View style={[styles.bubble, m.me ? styles.me : styles.them]}>
              <MotoText variant="body" color={m.me ? colors.onBrandPrimary : colors.onSurface} style={{ fontSize: 14 }}>
                {m.text}
              </MotoText>
              <MotoText variant="label" color={m.me ? colors.onBrandPrimary : colors.info} style={styles.time}>
                {m.time}
              </MotoText>
            </View>
          </View>
        ))}
      </ScrollView>
      <KeyboardStickyView offset={{ closed: 0, opened: insets.bottom }}>
        <View style={[styles.inputBar, { paddingBottom: insets.bottom + spacing.sm }]}>
          <MotoInput
            testID="chat-input"
            placeholder="Message your rider…"
            value={draft}
            onChangeText={setDraft}
            containerStyle={{ flex: 1 }}
            onSubmitEditing={send}
          />
          <Pressable testID="chat-send" onPress={send} style={styles.sendBtn}>
            <MaterialCommunityIcons name="send" size={22} color={colors.onBrandPrimary} />
          </Pressable>
        </View>
      </KeyboardStickyView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { padding: spacing.lg, gap: spacing.sm },
  bubbleRow: { flexDirection: 'row' },
  rowMe: { justifyContent: 'flex-end' },
  rowThem: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '78%', padding: spacing.md, borderRadius: radius.md, gap: 4 },
  me: { backgroundColor: colors.brandPrimary, borderTopRightRadius: 0 },
  them: {
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderTopLeftRadius: 0,
  },
  time: { alignSelf: 'flex-end', opacity: 0.7 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  sendBtn: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
