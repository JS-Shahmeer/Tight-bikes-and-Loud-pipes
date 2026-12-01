import { Stack } from 'expo-router';
import { colors } from '@/theme';

export default function RiderLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.surface },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="rate-passenger" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
