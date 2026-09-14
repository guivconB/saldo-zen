import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs screenOptions={{ 
      tabBarActiveTintColor: '#2e7d32',
      tabBarInactiveTintColor: '#888',
      tabBarStyle: { 
        height: 70 + insets.bottom, 
        paddingBottom: 15 + insets.bottom, 
        paddingTop: 10, 
        elevation: 10, 
        borderTopWidth: 0, 
        backgroundColor: '#fff' 
      },
      tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      headerStyle: { backgroundColor: '#2e7d32' },
      headerTintColor: '#fff',
      headerTitleStyle: { fontWeight: 'bold' }
    }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <MaterialIcons name="dashboard" size={size + 2} color={color} />
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: 'Transações',
          tabBarIcon: ({ color, size }) => <MaterialIcons name="compare-arrows" size={size + 4} color={color} />
        }}
      />
      <Tabs.Screen
        name="investments"
        options={{
          title: 'Investimentos',
          tabBarIcon: ({ color, size }) => <MaterialIcons name="trending-up" size={size + 2} color={color} />
        }}
      />
      <Tabs.Screen
        name="budgets"
        options={{
          title: 'Metas',
          tabBarIcon: ({ color, size }) => <MaterialIcons name="track-changes" size={size + 2} color={color} />
        }}
      />
    </Tabs>
  );
}
