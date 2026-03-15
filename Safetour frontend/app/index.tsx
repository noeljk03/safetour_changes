import { Redirect } from "expo-router";
import { useAuth } from "@/services/ServiceProvider";
import LandingPage from "@/components/LandingPage";
import { useEffect } from "react";

export default function Index() {
  const auth = useAuth();
  
  useEffect(() => {
    console.log('Index page - isLoaded:', auth.isLoaded, 'isSignedIn:', auth.isSignedIn);
  }, [auth.isLoaded, auth.isSignedIn]);

  // Wait for auth to load before making routing decisions
  if (!auth.isLoaded) {
    return null; // or a loading spinner
  }

  // If user is signed in, redirect to home
  if (auth.isSignedIn) {
    return <Redirect href="/(tabs)/home" />
  }
    
  // If user is not signed in, show landing page
  return <LandingPage />;
}