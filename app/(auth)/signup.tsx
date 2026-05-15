import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Keyboard, TouchableWithoutFeedback, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Phone, Mail, User, ArrowLeft, Lock } from 'lucide-react-native';
import Colors from '@/constants/Colors';
import Theme from '@/constants/Theme';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Eye, EyeOff } from 'lucide-react-native'; // Import Eye icon

export default function SignupScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(''); // State for phone number
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signUp } = useAuth();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false); // State for password visibility

  const handleSignUp = async () => {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setIsSubmitting(true);

    try {
      await signUp({
        name,
        email,
        password,
        phoneNumber,
      });
    } catch (error: any) {
      Alert.alert('Signup Failed', error.message || 'There was an error creating your account.');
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
        <Animated.View entering={FadeIn.delay(200).duration(500)} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft color={Colors.neutral[300]} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Account</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(800)} style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <User color={Colors.primary[400]} size={20} />
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              placeholderTextColor={Colors.neutral[500]}
              value={name}
              onChangeText={setName}
            />
          </View>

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
             <Phone color={Colors.primary[400]} size={20} />
             <TextInput
               style={styles.input}
               placeholder="Phone Number"
               placeholderTextColor={Colors.neutral[500]}
               value={phoneNumber}
               onChangeText={setPhoneNumber}
               keyboardType="phone-pad"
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

          <View style={styles.inputContainer}>
            <Lock color={Colors.primary[400]} size={20} />
            <TextInput
              style={styles.input}
              placeholder="Confirm Password"
              placeholderTextColor={Colors.neutral[500]}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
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

          <Text style={styles.passwordRequirements}>
            Password must contain at least 8 characters, including uppercase, lowercase, and numbers
          </Text>

          <TouchableOpacity
            style={[styles.button, isSubmitting && styles.buttonDisabled]}
            onPress={handleSignUp}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                Create Account with Email
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.loginLinkContainer}>
            <Text style={styles.loginLinkText}>Already have an account?</Text>
            <TouchableOpacity onPress={() => router.replace('/')}>
              <Text style={styles.loginLink}>Sign In</Text>
            </TouchableOpacity>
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
    backgroundColor: Colors.neutral[900],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.SPACING.xxl,
    marginTop: Theme.SPACING.xl,
    paddingHorizontal: Theme.SPACING.lg,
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
  passwordRequirements: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[400],
    marginBottom: Theme.SPACING.md,
    textAlign: 'center',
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
    color: Colors.neutral[100],
    fontFamily: Theme.FONTS.body.semibold,
    fontSize: Theme.FONT_SIZES.md,
  },
  loginLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Theme.SPACING.xl,
  },
  loginLinkText: {
    color: Colors.neutral[400],
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.sm,
  },
  loginLink: {
    color: Colors.primary[400],
    fontFamily: Theme.FONTS.body.medium,
    fontSize: Theme.FONT_SIZES.sm,
    marginLeft: Theme.SPACING.xs,
  },
  iconContainer: {
    padding: Theme.SPACING.sm,
  },
});