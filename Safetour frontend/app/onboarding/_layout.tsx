import { Stack, Redirect } from "expo-router";
import { useAuth } from "@/services/ServiceProvider";

export default function OnboardingLayout() {
  const auth = useAuth();

  // Protect onboarding routes - only accessible when signed in
  if (!auth.isSignedIn) {
    return <Redirect href="/sign-in" />;
  }

  return (
    <Stack>
      <Stack.Screen
        name="aadhar-upload"
        options={{
          headerShown: true,
          title: "Aadhaar Upload",
          headerBackVisible: false, // Prevent going back during onboarding
        }}
      />
    </Stack>
  );
}