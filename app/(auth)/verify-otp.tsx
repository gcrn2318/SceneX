import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, Platform } from 'react-native';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { ArrowLeft, Check } from 'lucide-react-native';
import Colors from '@/constants/Colors';
import Theme from '@/constants/Theme';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

const OTP_LENGTH = 6;

export default function VerifyOTPScreen() {
  const [otp, setOtp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const { verifyOTP, resendOTP, pendingVerificationEmail } = useAuth();
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = async () => {
    if (otp.length !== OTP_LENGTH) {
      return;
    }

    setIsSubmitting(true);

    try {
      if (pendingVerificationEmail) {
        await verifyOTP(pendingVerificationEmail, otp);
      } else {
        Alert.alert("Error", "Email not found for verification");
        return;
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    try {
      await resendOTP();
      setTimer(30);
      setCanResend(false);
      setOtp('');
    } catch (error: any) {
      alert(error.message);
    }
  };

  const formatTime = (seconds: number) => {
    return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <Animated.View entering={FadeIn.delay(200).duration(500)} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color={Colors.neutral[300]} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Verify OTP</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(300).duration(800)} style={styles.content}>
        <Text style={styles.description}>
          Enter the 6-digit code we sent to your registered email address.
          {'\n'}Please check your spam folder if you don't see it.
        </Text>

        <View style={styles.otpContainer}>
          <TextInput
            ref={inputRef}
            style={styles.hiddenInput}
            value={otp}
            onChangeText={(value) => {
              const cleaned = value.replace(/[^0-9]/g, '');
              if (cleaned.length <= OTP_LENGTH) {
                setOtp(cleaned);
              }
            }}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            autoFocus
          />
          
          <View style={styles.otpBoxesContainer}>
            {Array(OTP_LENGTH).fill(0).map((_, index) => (
              <View
                key={index}
                style={[
                  styles.otpBox,
                  otp.length === index && styles.otpBoxFocused,
                ]}
              >
                <Text style={styles.otpText}>
                  {otp[index] || ''}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.verifyButton,
            (otp.length !== OTP_LENGTH || isSubmitting) && styles.buttonDisabled
          ]}
          onPress={handleVerify}
          disabled={otp.length !== OTP_LENGTH || isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Check color="#fff" size={20} style={styles.buttonIcon} />
              <Text style={styles.buttonText}>Verify Code</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.resendContainer}>
          <Text style={styles.resendText}>
            {canResend ? "Didn't receive the code? " : `Resend code in ${formatTime(timer)}`}
          </Text>
          {canResend && (
            <TouchableOpacity onPress={handleResend}>
              <Text style={styles.resendButton}>Resend</Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[900],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.SPACING.xl,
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
  content: {
    flex: 1,
    paddingHorizontal: Theme.SPACING.xl,
  },
  description: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[300],
    marginBottom: Theme.SPACING.xl,
    textAlign: 'center',
  },
  otpContainer: {
    alignItems: 'center',
    marginBottom: Theme.SPACING.xl,
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  otpBoxesContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Theme.SPACING.sm,
  },
  otpBox: {
    width: 50,
    height: 60,
    borderRadius: Theme.BORDER_RADIUS.md,
    backgroundColor: Colors.neutral[800],
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.neutral[700],
  },
  otpBoxFocused: {
    borderColor: Colors.primary[500],
    backgroundColor: Colors.neutral[700],
  },
  otpText: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.xxl,
    color: Colors.neutral[100],
  },
  verifyButton: {
    backgroundColor: Colors.primary[600],
    borderRadius: Theme.BORDER_RADIUS.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Theme.SPACING.md,
    marginBottom: Theme.SPACING.lg,
  },
  buttonDisabled: {
    backgroundColor: Colors.primary[800],
    opacity: 0.7,
  },
  buttonIcon: {
    marginRight: Theme.SPACING.sm,
  },
  buttonText: {
    color: Colors.neutral[100],
    fontFamily: Theme.FONTS.body.semibold,
    fontSize: Theme.FONT_SIZES.md,
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resendText: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[400],
  },
  resendButton: {
    fontFamily: Theme.FONTS.body.semibold,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.primary[400],
  },
});