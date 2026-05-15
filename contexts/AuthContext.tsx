import React, { createContext, useState, useContext, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { router } from 'expo-router';
import { Platform } from 'react-native';
import { parsePhoneNumber, isValidPhoneNumber } from 'libphonenumber-js';
import { API_BASE_URL } from '@/constants/Config';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUp: (params: SignUpParams) => Promise<void>;
  verifyOTP: (email: string, otp: string) => Promise<void>;
  resendOTP: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  pendingVerificationEmail: string | null;
}

interface User {
username: string;
  email: string;
  name: string;
}

interface SignUpParams {
  email: string;
  name: string;
  password: string;
  phoneNumber: string;
}
const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  signInWithEmail: async () => { },
  signUp: async () => { },
  verifyOTP: async (email: string, otp: string) => { },
  resendOTP: async () => {},
  forgotPassword: async () => { },
  signOut: async () => { },
  pendingVerificationEmail: null,
});

// Helper functions for storage
const setStorageItem = async (key: string, value: string) => {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
  } else {
    await SecureStore.setItemAsync(key, value);
  }
};

const getStorageItem = async (key: string) => {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  }
  return await SecureStore.getItemAsync(key);
};

const removeStorageItem = async (key: string) => {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
  } else {
    await SecureStore.deleteItemAsync(key);
  }
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userJSON = await getStorageItem('user');
        if (userJSON) {
          const userData = JSON.parse(userJSON);
          setUser(userData);
          router.replace('/(tabs)');
        } else {
          router.replace('/(auth)');
        }
      } catch (error) {
        console.error('Failed to load user:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Login failed');
      }

      // Store email for OTP verification
      setPendingVerificationEmail(email);
      router.push('/verify-otp');
    } catch (error: any) {
      console.error('Sign In Error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async ({ email, name, password, phoneNumber }: SignUpParams) => {
    setIsLoading(true);
    try {
      await removeStorageItem('user');
      await removeStorageItem('token');
      const requestBody = JSON.stringify({ username: name, email, password, phoneNumber });
      console.log("Request body:", requestBody);
      const response = await fetch(`${API_BASE_URL}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: requestBody,
      });

      const text = await response.text();
      console.log("Raw response from server:", text);
      if (response.headers.get('Content-Type')?.includes('application/json')) {
        try {
          const data = JSON.parse(text);
          if (!response.ok) {
            // Check for the specific error message from the backend
            if (data.detail === "A user with an empty phone number already exists.") {
              throw new Error("A user with an empty phone number already exists. Please contact support.");
            }
            throw new Error(data.detail || 'Signup failed');
          }
          setPendingVerificationEmail(email);
          router.push('/verify-otp');
        } catch (error) {
          console.error("JSON parsing error:", error);
          throw new Error(`Signup failed: Invalid JSON response: ${text}`);
        }
      } else {
        throw new Error(`Signup failed: Non-JSON response: ${text}`);
      }
    } catch (error: any) {
      console.error('Sign Up Error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOTP = async (email: string, otp: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/login/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'OTP verification failed');
      }

      // Store the token and user data after successful OTP verification
      await setStorageItem('token', data.access_token);
      await setStorageItem('user', JSON.stringify({ 
        username: email, 
        email: email, 
        name: email.split('@')[0] 
      }));
      
      setUser({ 
        username: email, 
        email: email, 
        name: email.split('@')[0] 
      });
      
      setPendingVerificationEmail(null);
      router.replace('/(tabs)');
    } catch (error: any) {
      console.error('Verify OTP Error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const forgotPassword = async (email: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Forgot password request failed');
      }

      setPendingVerificationEmail(email);
      router.push('/verify-otp'); // Redirect to OTP verification for password reset
    } catch (error: any) {
      console.error('Forgot Password Error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await removeStorageItem('user');
      await removeStorageItem('token');
      setUser(null);
      router.replace('/(auth)');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const resendOTP = async () => {
    // Implement resend OTP logic here, e.g., call the backend API
    console.log("Resending OTP");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
       signInWithEmail,
       signUp,
       verifyOTP: verifyOTP,
       resendOTP: resendOTP,
       forgotPassword: forgotPassword,
       signOut,
       pendingVerificationEmail,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);