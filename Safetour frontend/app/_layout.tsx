import '../global.css';
import { Stack } from 'expo-router';
import { ServiceProvider } from '../services/ServiceProvider';
import { useFrameworkReady } from '../hooks/useFrameworkReady';

function AppContent() {
  useFrameworkReady();

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ServiceProvider>
      <AppContent />
    </ServiceProvider>
  );
}
