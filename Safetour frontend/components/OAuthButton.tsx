import React, { useCallback } from 'react'
import { View, TouchableOpacity, Text, Alert, Image } from 'react-native'
import { useRouter } from 'expo-router'
import { useServices } from '@/services/ServiceProvider'

export function OAuthButtons() {
  const { auth, userRepo } = useServices()
  const router = useRouter()

  const handleSSO = useCallback(
    async (strategy: string) => {
      try {
        const result = await auth.ssoFlow(strategy)

        if (result.success && result.userId) {
          // Sync user to repository
          if (auth.user) {
            await userRepo.syncUser(auth.user)
          }

          // Check if user has uploaded aadhar
          const hasAadhar = await userRepo.getUserAadharStatus(result.userId)

          // Redirect based on aadhar status
          if (hasAadhar) {
            router.replace('/(tabs)/home')
          } else {
            router.replace('/onboarding/aadhar-upload')
          }
        } else {
          console.log('SSO did not complete successfully', result)
          Alert.alert('Authentication', result.error || 'Additional steps required to complete sign-in')
        }
      } catch (err: any) {
        console.error('SSO start failed', err)
        Alert.alert('Authentication error', err?.message || 'SSO failed')
      }
    },
    [auth, userRepo, router],
  )

  return (
    <View style={{ width: '100%', gap: 12 }}>
      {/* Google Button */}
      <TouchableOpacity
        onPress={() => handleSSO('oauth_google')}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#fff',
          padding: 12,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: '#ccc',
        }}
      >
        <Image
          source={require('@/assets/images/google.png')}
          style={{ width: 20, height: 20, marginRight: 10 }}
          resizeMode="contain"
        />
        <Text style={{ color: '#000', fontWeight: '600', flex: 1, textAlign: 'center' }}>
          Sign in with Google
        </Text>
      </TouchableOpacity>

      {/* GitHub Button */}
      <TouchableOpacity
        onPress={() => handleSSO('oauth_github')}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#24292E',
          padding: 12,
          borderRadius: 8,
        }}
      >
        <Image
          source={require('@/assets/images/github.png')}
          style={{ width: 20, height: 20, marginRight: 10, tintColor: '#fff' }}
          resizeMode="contain"
        />
        <Text style={{ color: '#fff', fontWeight: '600', flex: 1, textAlign: 'center' }}>
          Sign in with GitHub
        </Text>
      </TouchableOpacity>
    </View>
  )
}