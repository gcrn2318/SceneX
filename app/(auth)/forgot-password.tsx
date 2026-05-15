import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Keyboard, TouchableWithoutFeedback, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { Mail, ArrowLeft, Check } from 'lucide-react-native';
import Colors from '@/constants/Colors';
import Theme from '@/constants/Theme';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { forgotPassword } = useAuth();

  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    setIsSubmitting(true);

    try {
      await forgotPassword(email);
      setIsSuccess(true);
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'There was an error processing your request.');
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  if (isSuccess) {
    return (
      <View style={styles.container}>
        <Animated.View entering={FadeIn.duration(500)} style={styles.successContainer}>
          <View style={styles.successIconContainer}>
            <Check color={Colors.success[500]} size={50} strokeWidth={3} />
          </View>
          <Text style={styles.successTitle}>Email Sent</Text>
          <Text style={styles.successText}>
            We've sent password reset instructions to {email}. Please check your inbox.
          </Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>Back to Login</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  }

  return (
    <TouchableWithoutFeedback onPress={dismissKeyboard}>
      <View style={styles.container}>
        <Animated.View entering={FadeIn.delay(200).duration(500)} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft color={Colors.neutral[300]} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Reset Password</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(800)} style={styles.formContainer}>
          <Text style={styles.instructionText}>
            Enter your email address and we'll send you instructions to reset your password.
          </Text>
          
          <View style={styles.inputContainer}>
            <Mail color={Colors.primary[400]} size={20} />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={Colors.neutral[500]}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <TouchableOpacity
            style={[styles.button, isSubmitting && styles.buttonDisabled]}
            onPress={handleForgotPassword}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Send Reset Instructions</Text>
            )}
          </TouchableOpacity>
        </Animated.View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Theme.SPACING.xl,
    backgroundColor: Colors.neutral[900],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.SPACING.xl,
    marginTop: Theme.SPACING.xl,
  },
  backButton: {
    padding: Theme.SPACING.sm,
    marginRight: Theme.SPACING.md,
  },
  headerTitle: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.xxl,
    color: Colors.neutral[100],
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  instructionText: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[300],
    marginBottom: Theme.SPACING.xl,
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
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Theme.SPACING.xl,
  },
  successIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.success[900],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Theme.SPACING.lg,
  },
  successTitle: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.xxl,
    color: Colors.neutral[100],
    marginBottom: Theme.SPACING.md,
  },
  successText: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[300],
    textAlign: 'center',
    marginBottom: Theme.SPACING.xl,
  },
});