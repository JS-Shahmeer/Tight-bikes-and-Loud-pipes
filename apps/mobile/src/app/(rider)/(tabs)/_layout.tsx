import { Tabs } from 'expo-router/js-tabs';
import { tabIcon, tabScreenOptions } from '@/components/TabBar';

export default function RiderTabs() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="dashboard" options={{ title: 'Dash', tabBarIcon: tabIcon('gauge') }} />
      <Tabs.Screen name="requests" options={{ title: 'Requests', tabBarIcon: tabIcon('bell-ring-outline') }} />
      <Tabs.Screen name="bookings" options={{ title: 'Rides', tabBarIcon: tabIcon('clipboard-list-outline') }} />
      <Tabs.Screen name="garage" options={{ title: 'Garage', tabBarIcon: tabIcon('wrench-outline') }} />
      <Tabs.Screen name="earnings" options={{ title: 'Earn', tabBarIcon: tabIcon('cash-multiple') }} />
    </Tabs>
  );
}
