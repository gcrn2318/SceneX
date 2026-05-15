import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Keyboard, TouchableWithoutFeedback, ActivityIndicator } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Phone, Mail, Lock } from 'lucide-react-native';
import Colors from '@/constants/Colors';
import Theme from '@/constants/Theme';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Eye, EyeOff } from 'lucide-react-native'; // Import Eye icon

export default function LoginScreen() {
  const [isEmailLogin, setIsEmailLogin] = useState(true); // Keep this as true, as phone login is removed
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signInWithEmail } = useAuth(); // Remove signInWithPhone
  const [isPasswordVisible, setIsPasswordVisible] = useState(false); // State for password visibility

  const handleSignIn = async () => {
    if (isEmailLogin && !email) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }
    if (!password) {
      Alert.alert('Error', 'Please enter your password');
      return;
    }

    setIsSubmitting(true);

    try {
      await signInWithEmail(email, password);
    } catch (error: any) {
      Alert.alert('Login Failed', error.message || 'Please check your credentials and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  return (
    <TouchableWithoutFeedback onPress={dismissKeyboard}>
      <View style={styles.container}>
        <Animated.View entering={FadeIn.delay(300).duration(1000)} style={styles.logoContainer}>
          <Animated.Text entering={FadeInDown.delay(400).duration(800)} style={styles.logoText}>
            SceneX
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(500).duration(800)} style={styles.tagline}>
            Smart Crime Scene Investigation
          </Animated.Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(600).duration(800)} style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <Mail color={Colors.primary[400]} size={20} />
            <TextInput
              style={styles.input}
              placeholder="Email Address"
              placeholderTextColor={Colors.neutral[500]}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Lock color={Colors.primary[400]} size={20} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={Colors.neutral[500]}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!isPasswordVisible} // Toggle secureTextEntry
            />
            <TouchableOpacity onPress={togglePasswordVisibility} style={styles.iconContainer}>
              {isPasswordVisible ? (
                <EyeOff color={Colors.neutral[400]} size={20} />
              ) : (
                <Eye color={Colors.neutral[400]} size={20} />
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.button, isSubmitting && styles.buttonDisabled]}
            onPress={handleSignIn}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                Continue with Email
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.linksContainer}>
            <Link href="/forgot-password" asChild>
              <TouchableOpacity>
                <Text style={styles.link}>Forgot Password?</Text>
              </TouchableOpacity>
            </Link>

            <Link href="/signup" asChild>
              <TouchableOpacity>
                <Text style={styles.link}>Create Account</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </Animated.View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Theme.SPACING.xl,
    justifyContent: 'center',
    backgroundColor: Colors.neutral[900],
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: Theme.SPACING.xxl,
  },
  logoText: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: 36,
    color: Colors.primary[400],
    marginBottom: Theme.SPACING.xs,
  },
  tagline: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[400],
    textAlign: 'center',
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.neutral[800],
    borderRadius: Theme.BORDER_RADIUS.md,
    marginBottom: Theme.SPACING.md,
    paddingHorizontal: Theme.SPACING.md,
    height: 50,
    borderWidth: 1,
    borderColor: Colors.neutral[700],
  },
  input: {
    flex: 1,
    color: Colors.neutral[100],
    fontFamily: Theme.FONTS.body.regular,
    marginLeft: Theme.SPACING.sm,
    fontSize: Theme.FONT_SIZES.md,
  },
  button: {
    backgroundColor: Colors.primary[600],
    borderRadius: Theme.BORDER_RADIUS.md,
    padding: Theme.SPACING.md,
    alignItems: 'center',
    marginTop: Theme.SPACING.md,
  },
  buttonDisabled: {
    backgroundColor: Colors.primary[800],
  },
  buttonText: {
    color: '#fff',
    fontFamily: Theme.FONTS.body.semibold,
    fontSize: Theme.FONT_SIZES.md,
  },
  linksContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Theme.SPACING.lg,
  },
  link: {
    color: Colors.primary[400],
    fontFamily: Theme.FONTS.body.medium,
    fontSize: Theme.FONT_SIZES.sm,
  },
  iconContainer: {
    padding: Theme.SPACING.sm,
  },
});