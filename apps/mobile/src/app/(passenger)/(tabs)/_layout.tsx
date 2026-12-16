import { Tabs } from 'expo-router/js-tabs';
import { tabIcon, tabScreenOptions } from '@/components/TabBar';

export default function PassengerTabs() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: tabIcon('motorbike') }} />
      <Tabs.Screen name="my-rides" options={{ title: 'Rides', tabBarIcon: tabIcon('clipboard-list-outline') }} />
      <Tabs.Screen name="chat" options={{ title: 'Chat', tabBarIcon: tabIcon('message-text-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: tabIcon('account-outline') }} />
    </Tabs>
  );
}
