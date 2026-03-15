import { Link, useRouter } from 'expo-router';
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import React from 'react';
import { OAuthButtons } from '@/components/OAuthButton';
import { useServices } from '@/services/ServiceProvider';

export default function SignInScreen() {
  const { auth, userRepo } = useServices();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const onSignInPress = async () => {
    if (!auth.isLoaded) return;

    try {
      setLoading(true);

      const result = await auth.signIn(emailAddress, password);

      if (result.success) {
        // Sync user to repository
        if (auth.user) {
          await userRepo.syncUser(auth.user);
        }

        // Check if user has uploaded aadhar
        const hasAadhar = auth.user?.id
          ? await userRepo.getUserAadharStatus(auth.user.id)
          : false;

        // Redirect based on aadhar status
        if (hasAadhar) {
          router.replace('/(tabs)/home');
        } else {
          router.replace('/onboarding/aadhar-upload');
        }
      } else {
        alert(result.error || 'Sign in failed. Please try again.');
      }
    } catch (err: any) {
      console.error(JSON.stringify(err, null, 2));
      alert(err?.message || 'Sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="mb-6 flex-row items-center justify-center">
          <Text className="text-3xl font-bold text-gray-800">Sign in</Text>
          <Image
            source={require('@/assets/images/logo.png')}
            className="mr-2 h-10 w-10"
            resizeMode="contain"
          />
        </View>

        {/* Email Input */}
        <TextInput
          autoCapitalize="none"
          value={emailAddress}
          placeholder="Enter email"
          onChangeText={setEmailAddress}
          className="mb-4 w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
          editable={!loading}
        />

        {/* Password Input */}
        <TextInput
          value={password}
          placeholder="Enter password"
          secureTextEntry
          onChangeText={setPassword}
          className="mb-6 w-full rounded-lg border border-gray-300 px-4 py-3 text-base"
          editable={!loading}
        />

        {/* Email/Password Continue Button */}
        <TouchableOpacity
          onPress={onSignInPress}
          className="mb-4 w-full rounded-lg bg-purple-500 py-3"
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text className="text-center text-lg font-semibold text-white">Continue</Text>
          )}
        </TouchableOpacity>

        {/* Divider */}
        <Text className="my-2 text-gray-500 text-center">or</Text>

        {/* Google OAuth Button */}
        <OAuthButtons />

        {/* Redirect to Sign Up */}
        <View className="mt-2 flex-row items-center justify-center">
          <Text className="mr-1 text-gray-600">Don't have an account?</Text>
          <Link href="/sign-up" asChild>
            <TouchableOpacity disabled={loading}>
              <Text className="font-semibold text-purple-600">Sign up</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}