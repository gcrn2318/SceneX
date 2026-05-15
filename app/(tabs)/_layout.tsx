import React from 'react';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/Colors';
import Theme from '@/constants/Theme';
import { House, Search, Camera, Layers, History } from 'lucide-react-native';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary[400],
        tabBarInactiveTintColor: Colors.neutral[500],
        tabBarStyle: {
          backgroundColor: Colors.neutral[900],
          borderTopColor: Colors.neutral[800],
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
        },
        tabBarLabelStyle: {
          fontFamily: Theme.FONTS.body.medium,
          fontSize: 12,
          marginBottom: 5,
        },
        headerStyle: {
          backgroundColor: Colors.neutral[900],
          borderBottomWidth: 1,
          borderBottomColor: Colors.neutral[800],
        },
        headerTitleStyle: {
          fontFamily: Theme.FONTS.heading.bold,
          fontSize: Theme.FONT_SIZES.lg,
          color: Colors.neutral[100],
        },
        headerTintColor: Colors.primary[400],
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <House size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="ai-analysis"
        options={{
          title: 'Analysis',
          tabBarIcon: ({ color, size }) => <Search size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="crime-classification"
        options={{
          title: 'Classify',
          tabBarIcon: ({ color, size }) => <Camera size={size} color={color} />,
        }}
      />
      {/* <Tabs.Screen
        name="feature-extraction"
        options={{
          title: 'Extract',
          tabBarIcon: ({ color, size }) => <Layers size={size} color={color} />,
        }}
      /> */}
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color, size }) => <History size={size} color={color} />,
        }}
      />
       <Tabs.Screen
        name="contact"
        options={{
          title: 'Contact',
          tabBarIcon: ({ color, size }) => <Layers size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}