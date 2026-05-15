import React, { useState, useEffect } from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Image, Alert } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/Colors';
import Theme from '@/constants/Theme';
import CustomImagePicker from '@/components/ImagePicker';
import { FileText, Camera, Info, Brain } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from '@/constants/Config';

interface ImageClassificationResult {
  type: string;
  confidence: number;
  description: string;
  image: string;
}

interface VideoClassificationResult {
  result: string;
}

interface HistoryItem {
  id: string;
  date: string;
  type: string;
  title: string;
  image: string;
  primaryResult: string;
  confidence: number;
  description: string;
}

const HISTORY_KEY = 'crimeClassificationHistory';

interface HistoryItem {
  date: string;
  type: string;
  title: string;
  image: string;
  primaryResult: string;
  confidence: number;
  description: string;
}

async function convertImageToBase64(uri: string): Promise<string> {
  try {
    const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
    return base64;
  } catch (error) {
    console.error("Error converting image to base64:", error);
    throw error;
  }
}

export default function CrimeClassificationScreen() {
  const [selectedImage, setSelectedImage] = useState('');
  const [isClassifying, setIsClassifying] = useState(false);
  const [imageClassificationResults, setImageClassificationResults] = useState<ImageClassificationResult[] | null>(null);
  const [videoClassificationResult, setVideoClassificationResult] = useState<VideoClassificationResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadHistory();
    }
  }, [user]);

  const loadHistory = async () => {
    if (!user?.email) return;
    
    try {
      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        console.error('No auth token found');
        Alert.alert('Error', 'Please log in again.');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/history/${user.email}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.status === 401) {
        Alert.alert('Session Expired', 'Please log in again.');
        return;
      }
      
      if (!response.ok) {
        throw new Error('Failed to load history');
      }
      
      const historyData = await response.json();
      setHistory(historyData);
    } catch (error) {
      console.error('Failed to load history', error);
    }
  };

  const saveHistory = async (newHistoryItem: HistoryItem) => {
    if (!user?.email) return;
    
    try {
      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        console.error('No auth token found');
        Alert.alert('Error', 'Please log in again.');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...newHistoryItem,
          userId: user.email
        })
      });
      
      if (response.status === 401) {
        Alert.alert('Session Expired', 'Please log in again.');
        return;
      }
      
      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Failed to save history: ${response.status} - ${errText}`);
      }
      
      const savedItem = await response.json();
      setHistory(prevHistory => [savedItem, ...prevHistory]);
    } catch (error) {
      console.error('Failed to save history', error);
    }
  };

  const handleImageSelected = (uri: string) => {
    setSelectedImage(uri);
    setImageClassificationResults(null);
    setVideoClassificationResult(null);
    setErrorMessage(null);
  };

  const handleClassify = async () => {
    if (!selectedImage) {
      return;
    }

    let fileExtension = selectedImage.split('.').pop()?.toLowerCase();
    if (fileExtension === 'mp4' || fileExtension === 'avi' || fileExtension === 'mov' || fileExtension === 'gif') {
      // Handle video classification
      await handleVideoClassification(selectedImage);
    } else {
      // Handle image classification
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }

      setIsClassifying(true);

      try {
        const base64Image = await convertImageToBase64(selectedImage);

        const response = await fetch(`${API_BASE_URL}/classify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ image: base64Image }),
        });

        const data = await response.json();

        if (response.ok) {
          const newResult: HistoryItem = {
            id: new Date().getTime().toString(),
            date: new Date().toLocaleString(),
            type: 'Crime Classification',
            title: 'Crime Scene Analysis',
            image: selectedImage,
            primaryResult: data.crime_type,
            confidence: 0.8,
            description: 'AI-powered crime scene classification',
          };

          await saveHistory(newResult);

          setImageClassificationResults([{
            type: data.crime_type,
            confidence: 0.8,
            description: 'AI-powered crime scene classification',
            image: selectedImage,
          }]);
        } else {
          console.error('Error classifying image:', data.detail);
          setErrorMessage(`Classification failed: ${data.detail}`);
        }
      } catch (error) {
        console.error('Error calling API:', error);
        setErrorMessage(`API call failed: ${error}`);
      } finally {
        setIsClassifying(false);
        setErrorMessage(null);
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    }
  };

  async function convertVideoToBase64(uri: string): Promise<string> {
    try {
      const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
      return base64;
    } catch (error) {
      console.error("Error converting video to base64:", error);
      throw error;
    }
  }

  const handleVideoClassification = async (videoUri: string) => {
    setIsClassifying(true);
    console.log('Attempting video classification for URI:', videoUri);
    try {
      const base64Video = await convertVideoToBase64(videoUri);

      const response = await fetch(`${API_BASE_URL}/video_classify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ video: base64Video }),
      });

      const data = await response.json();

      if (response.ok) {
        console.log('Video classification result:', data.result);
        setVideoClassificationResult({ result: data.result });

        const newResult: HistoryItem = {
          id: new Date().getTime().toString(),
          date: new Date().toLocaleString(),
          type: 'Crime Classification',
          title: 'Video Classification',
          image: videoUri,
          primaryResult: String(data.result),
          confidence: 0.8,
          description: 'AI-powered video crime classification',
        };
        await saveHistory(newResult);
      } else {
        console.error('Error classifying video:', data.detail);
        setErrorMessage(`Video classification failed: ${data.detail}`);
      }
    } catch (error: any) {
      console.error('Error classifying video:', error);
      setErrorMessage(`Video classification failed: ${error.message}`);
    } finally {
      setIsClassifying(false);
      setErrorMessage(null); // Clear error message on completion
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) {
      return Colors.success[500];
    }
    if (confidence >= 0.6) {
      return Colors.primary[500];
    }
    if (confidence >= 0.4) {
      return Colors.warning[500];
    }
    return Colors.neutral[500];
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Animated.View entering={FadeIn.delay(300).duration(800)}>
        <Text style={styles.heading}>Crime Classification</Text>
        <Text style={styles.subheading}>
          Upload an image to identify and classify potential crime types
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(400).duration(800)}>
        <CustomImagePicker onImageSelected={handleImageSelected} />
      </Animated.View>

      {selectedImage && !isClassifying && !imageClassificationResults && !videoClassificationResult && (
        <Animated.View entering={FadeInDown.delay(500).duration(800)}>
          <TouchableOpacity style={styles.classifyButton} onPress={handleClassify}>
            <Brain color="#fff" size={20} style={styles.buttonIcon} />
            <Text style={styles.buttonText}>Classify Scene</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {errorMessage && (
        <Animated.View entering={FadeIn.duration(500)} style={styles.errorContainer}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </Animated.View>
      )}

      {isClassifying && (
        <Animated.View entering={FadeIn.duration(500)} style={styles.loadingContainer}>
          <LinearGradient
            colors={[Colors.primary[900], Colors.primary[800]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.loadingCard}
          >
            <ActivityIndicator size="large" color={Colors.primary[400]} />
            <Text style={styles.loadingTitle}>Analyzing Scene</Text>
            <Text style={styles.loadingText}>Identifying crime types and patterns...</Text>
          </LinearGradient>
        </Animated.View>
      )}

      {videoClassificationResult && (
        <Animated.View entering={FadeInDown.delay(300).duration(800)}>
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsTitle}>Video Classification Result</Text>
          </View>
          <Animated.View
            entering={FadeInDown.delay(300).duration(500)}
            style={styles.resultCard}
          >
            <Text style={styles.crimeType}>{videoClassificationResult.result}</Text>
          </Animated.View>
        </Animated.View>
      )}

      {imageClassificationResults && (
        <Animated.View entering={FadeInDown.delay(300).duration(800)}>
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsTitle}>Classification Results</Text>
          </View>

          {imageClassificationResults?.map((result: ImageClassificationResult, index: number) => (
            <Animated.View
              key={index}
              entering={FadeInDown.delay(300 + index * 100).duration(500)}
              style={[
                styles.resultCard,
                index === 0 && styles.primaryResultCard
              ]}
            >
              <Image
                source={{ uri: result.image }}
                style={styles.resultImage}
              />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.9)']}
                style={styles.resultGradient}
              >
                <View style={styles.resultContent}>
                  <View style={styles.resultHeader}>
                    <Text style={[
                      styles.crimeType,
                      index === 0 && styles.primaryCrimeType
                    ]}>
                      {result.type}
                    </Text>
                    {index === 0 && (
                      <View style={styles.primaryBadge}>
                        <Text style={styles.primaryBadgeText}>Primary</Text>
                      </View>
                    )}
                  </View>
                  
                  <View style={styles.confidenceBarContainer}>
                    <View
                      style={[
                        styles.confidenceBar,
                        {
                          width: `${result.confidence * 100}%`,
                          backgroundColor: getConfidenceColor(result.confidence),
                        },
                      ]}
                    />
                    <Text style={styles.confidencePercentage}>
                      {(result.confidence * 100).toFixed(0)}%
                    </Text>
                  </View>
                  
                  <Text style={styles.crimeDescription}>
                    {result.description}
                  </Text>
                </View>
              </LinearGradient>
            </Animated.View>
          ))}

          <TouchableOpacity style={styles.saveReportButton}>
            <FileText color="#fff" size={20} style={styles.buttonIcon} />
            <Text style={styles.buttonText}>Save to Reports</Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[900],
  },
  contentContainer: {
    padding: Theme.SPACING.lg,
  },
  heading: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.xxl,
    color: Colors.neutral[100],
    marginBottom: Theme.SPACING.xs,
  },
  subheading: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[400],
    marginBottom: Theme.SPACING.xl,
  },
  classifyButton: {
    backgroundColor: Colors.primary[600],
    borderRadius: Theme.BORDER_RADIUS.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Theme.SPACING.md,
    marginTop: Theme.SPACING.md,
    marginBottom: Theme.SPACING.lg,
  },
  buttonIcon: {
    marginRight: Theme.SPACING.sm,
  },
  buttonText: {
    color: Colors.neutral[100],
    fontFamily: Theme.FONTS.body.semibold,
    fontSize: Theme.FONT_SIZES.md,
  },
  loadingContainer: {
    marginTop: Theme.SPACING.xl,
  },
  loadingCard: {
    padding: Theme.SPACING.xl,
    borderRadius: Theme.BORDER_RADIUS.lg,
    alignItems: 'center',
  },
  loadingTitle: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.lg,
    color: Colors.neutral[100],
    marginTop: Theme.SPACING.md,
    marginBottom: Theme.SPACING.xs,
  },
  loadingText: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[300],
    textAlign: 'center',
  },
  resultsHeader: {
    marginTop: Theme.SPACING.xl,
    marginBottom: Theme.SPACING.md,
  },
  resultsTitle: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.xl,
    color: Colors.neutral[100],
    marginBottom: Theme.SPACING.xs,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[400],
    marginLeft: 4,
  },
  resultCard: {
    height: 200,
    borderRadius: Theme.BORDER_RADIUS.lg,
    marginBottom: Theme.SPACING.md,
    overflow: 'hidden',
    ...Theme.SHADOWS.md,
  },
  primaryResultCard: {
    height: 240,
    borderWidth: 1,
    borderColor: Colors.primary[700],
  },
  resultImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  resultGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '100%',
    justifyContent: 'flex-end',
  },
  resultContent: {
    padding: Theme.SPACING.lg,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.SPACING.xs,
  },
  crimeType: {
    fontFamily: Theme.FONTS.body.semibold,
    fontSize: Theme.FONT_SIZES.lg,
    color: Colors.neutral[100],
  },
  primaryCrimeType: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.lg,
    color: Colors.primary[300],
  },
  primaryBadge: {
    backgroundColor: Colors.primary[700],
    borderRadius: Theme.BORDER_RADIUS.round,
    paddingHorizontal: Theme.SPACING.sm,
    paddingVertical: 2,
  },
  primaryBadgeText: {
    fontFamily: Theme.FONTS.body.semibold,
    fontSize: Theme.FONT_SIZES.xs,
    color: Colors.neutral[100],
  },
  confidenceBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 16,
    backgroundColor: Colors.neutral[700],
    borderRadius: Theme.BORDER_RADIUS.round,
    marginVertical: Theme.SPACING.sm,
    overflow: 'hidden',
  },
  confidenceBar: {
    height: '100%',
    borderRadius: Theme.BORDER_RADIUS.round,
  },
  confidencePercentage: {
    position: 'absolute',
    right: Theme.SPACING.sm,
    fontFamily: Theme.FONTS.body.semibold,
    fontSize: Theme.FONT_SIZES.xs,
    color: Colors.neutral[100],
  },
  crimeDescription: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[300],
    marginTop: 4,
    lineHeight: 20,
  },
  saveReportButton: {
    backgroundColor: Colors.secondary[600],
    borderRadius: Theme.BORDER_RADIUS.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Theme.SPACING.md,
    marginTop: Theme.SPACING.md,
    marginBottom: Theme.SPACING.lg,
  },
  errorContainer: {
    marginTop: Theme.SPACING.md,
    padding: Theme.SPACING.md,
    backgroundColor: Colors.error[900],
    borderRadius: Theme.BORDER_RADIUS.md,
  },
  errorText: {
    color: Colors.error[100],
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.md,
  }
});