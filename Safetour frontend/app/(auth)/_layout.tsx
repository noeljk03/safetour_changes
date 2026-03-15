import { Redirect, Stack } from 'expo-router'
import { useAuth, useUserRepo } from '@/services/ServiceProvider'
import { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'

export default function AuthRoutesLayout() {
  const auth = useAuth()
  const userRepo = useUserRepo()
  const [checking, setChecking] = useState(true)
  const [hasAadhar, setHasAadhar] = useState(false)

  useEffect(() => {
    const checkUserStatus = async () => {
      if (!auth.isSignedIn || !auth.user?.id) {
        setChecking(false)
        return
      }

      try {
        // Check if user has uploaded aadhar
        const aadharStatus = await userRepo.getUserAadharStatus(auth.user.id)
        setHasAadhar(aadharStatus)
      } catch (error) {
        console.error('Error in checkUserStatus:', error)
      } finally {
        setChecking(false)
      }
    }

    checkUserStatus()
  }, [auth.isSignedIn, auth.user?.id])

  if (auth.isSignedIn) {
    if (checking) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      )
    }

    // Redirect based on aadhar status
    if (hasAadhar) {
      return <Redirect href="/(tabs)/home" />
    } else {
      return <Redirect href="/onboarding/aadhar-upload" />
    }
  }

  return (
    <Stack>
      <Stack.Screen name="sign-in" options={{ headerShown: false }} />
      <Stack.Screen name="sign-up" options={{ headerShown: false }} />
    </Stack>
  )
}