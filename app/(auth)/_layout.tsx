import { Stack } from 'expo-router';
import { StyleSheet } from 'react-native';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: styles.container,
      }}
    >
      <Stack.Screen 
        name="index" 
        options={{
          title: 'Login',
        }} 
      />
      <Stack.Screen 
        name="signup" 
        options={{
          title: 'Sign Up',
          presentation: 'modal',
        }} 
      />
      <Stack.Screen 
        name="forgot-password" 
        options={{
          title: 'Forgot Password',
          presentation: 'modal',
        }} 
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#191c21', // dark background
  },
});