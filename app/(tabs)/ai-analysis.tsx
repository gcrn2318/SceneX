import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Image, Platform, Alert } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/Colors';
import Theme from '@/constants/Theme';
import CustomImagePicker from '@/components/ImagePicker';
import { FileText, CornerDownLeft, Check, ChevronDown, ChevronUp, Brain } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import * as FileSystem from 'expo-file-system/legacy'; // For native PDF download
import * as Sharing from 'expo-sharing'; // For sharing PDF
import * as SecureStore from 'expo-secure-store';
import { useAuth } from '@/contexts/AuthContext';
import { API_BASE_URL } from '@/constants/Config';
//import * as IntentLauncher from 'expo-intent-launcher'; // For Android to open PDF

interface AnalysisResult {
  sceneSummary: string;
  evidenceDetected: {
    id: number;
    type: string;
    confidence: number;
    location: string;
    image: string; // Will likely be empty for now, as we don't send cropped images
  }[];
  crimeType: {
    primary: string;
    confidence: number;
    secondary: string[];
  };
  recommendations: string[];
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

export default function AIAnalysisScreen() {
  const [selectedImage, setSelectedImage] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult | null>(null);
  const [expandedSections, setExpandedSections] = useState({
    evidence: true,
    crimeType: true,
    recommendations: true
  });

  const { user } = useAuth();

  const handleImageSelected = (uri: string) => {
    setSelectedImage(uri);
    setAnalysisResults(null); // Reset results when a new image is selected
  };

  const toggleSection = (section: 'evidence' | 'crimeType' | 'recommendations') => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setExpandedSections({
      ...expandedSections,
      [section]: !expandedSections[section]
    });
  };

  const convertImageToBase64 = async (uri: string): Promise<string | null> => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string)?.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error("Error converting image to base64:", error);
      Alert.alert("Image Error", "Failed to convert image for upload.");
      return null;
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) {
      Alert.alert("No Image", "Please select an image to analyze.");
      return;
    }

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    setIsAnalyzing(true);
    setAnalysisResults(null); // Clear previous results

    try {
      const base64Image = await convertImageToBase64(selectedImage);
      if (!base64Image) {
        throw new Error("Failed to get base64 image data.");
      }

      // First API call: Get analysis results (JSON)
      const analyzeResponse = await fetch(`${API_BASE_URL}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image: base64Image }),
      });

      if (!analyzeResponse.ok) {
        const errorData = await analyzeResponse.json();
        throw new Error(`API Error: ${analyzeResponse.status} - ${errorData.detail || 'Unknown error'}`);
      }

      const data: AnalysisResult = await analyzeResponse.json();
      setAnalysisResults(data);
      Alert.alert("Analysis Complete", "The scene has been analyzed successfully!");

      const newHistoryItem: HistoryItem = {
        id: uuidv4(),
        date: new Date().toLocaleString(),
        type: 'AI Analysis',
        title: 'AI Scene Analysis',
        image: selectedImage,
        primaryResult: String(data.crimeType?.primary ?? 'Unknown'),
        confidence: Number(data.crimeType?.confidence ?? 0),
        description: String(data.sceneSummary ?? ''),
      };

      await saveHistory(newHistoryItem);

    } catch (error) {
      console.error('Error during analysis:', error);
      Alert.alert("Analysis Failed", `${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsAnalyzing(false);
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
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
        console.error(`Save history failed: ${response.status} - ${errText}`);
        throw new Error(`Failed to save history: ${response.status} - ${errText}`);
      }
    } catch (error) {
      console.error('Failed to save history', error);
    }
  };

  const handleDownloadReport = async () => {
    if (!selectedImage) {
      Alert.alert("No Image", "Please analyze an image first to download a report.");
      return;
    }
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }

    try {
      const base64Image = await convertImageToBase64(selectedImage);
      if (!base64Image) {
        throw new Error("Failed to get base64 image data for report download.");
      }

      const downloadResponse = await fetch(`${API_BASE_URL}/download_report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image: base64Image }),
      });

      if (!downloadResponse.ok) {
        const errorData = await downloadResponse.json();
        throw new Error(`PDF Download Error: ${downloadResponse.status} - ${errorData.detail || 'Unknown error'}`);
      }

      // Handle PDF download based on platform
      if (Platform.OS === 'web') {
        const blob = await downloadResponse.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'crime_scene_report.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        Alert.alert("Report Downloaded", "The PDF report has been downloaded to your browser.");
      } else {
        // For native (iOS/Android)
        const pdfBlob = await downloadResponse.blob();
        const reader = new FileReader();
        reader.readAsDataURL(pdfBlob);
        reader.onloadend = async () => {
            const base64Pdf = (reader.result as string)?.split(',')[1];
            if (base64Pdf) {
                const fileName = `CrimeSceneReport_${Date.now()}.pdf`;
                const fileUri = FileSystem.documentDirectory + fileName;

                await FileSystem.writeAsStringAsync(fileUri, base64Pdf, {
                    encoding: FileSystem.EncodingType.Base64,
                });

                Alert.alert(
                    "Report Saved",
                    `PDF report saved to: ${fileUri}`,
                    [
                        {
                            text: "Open Report",
                            onPress: async () => {
                                try {
                                    if (Platform.OS === 'ios') {
                                        // For iOS, typically relies on share sheet or file picker
                                        // For simplicity, we just inform the user where it's saved.
                                        Alert.alert("Open PDF", "Please use Files app to open the report.");
                                    } else if (Platform.OS === 'android') {
                                        if (await Sharing.isAvailableAsync()) {
                                            try {
                                                await Sharing.shareAsync(fileUri, {
                                                    mimeType: 'application/pdf',
                                                    dialogTitle: 'Share Crime Scene Report',
                                                });
                                            } catch (sharingError) {
                                                console.error("Error sharing PDF:", sharingError);
                                                Alert.alert("Sharing Error", "An error occurred while sharing the PDF. Please check your sharing settings and try again.");
                                            }
                                        } else {
                                            Alert.alert("Sharing not available", "Your device does not support sharing files.");
                                        }
                                    }
                                } catch (openError) {
                                    console.error("Error opening PDF:", openError);
                                    Alert.alert("Error", "Could not open PDF. Please check your file browser or sharing settings.");
                                }
                            }
                        },
                        { text: "OK" }
                    ]
                );
            } else {
                throw new Error("Failed to convert PDF blob to base64.");
            }
        };
        reader.onerror = (error) => {
            throw new Error("FileReader error during PDF conversion: " + (error.target as FileReader).error?.message);
        };
      }

    } catch (error) {
      console.error('Error downloading report:', error);
      Alert.alert("Report Download Failed", `${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.neutral[900],
    },
    contentContainer: {
      padding: Theme.SPACING.lg,
      paddingBottom: Theme.SPACING.xxl, // Add padding to the bottom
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
    analyzeButton: {
      backgroundColor: Colors.primary[600],
      borderRadius: Theme.BORDER_RADIUS.md,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      padding: Theme.SPACING.md,
      marginTop: Theme.SPACING.md,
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
    resultsContainer: {
      marginTop: Theme.SPACING.xl,
    },
    summaryCard: {
      borderRadius: Theme.BORDER_RADIUS.lg,
      padding: Theme.SPACING.lg,
      marginBottom: Theme.SPACING.lg,
    },
    summaryHeaderContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Theme.SPACING.md,
    },
    summaryTitle: {
      fontFamily: Theme.FONTS.heading.bold,
      fontSize: Theme.FONT_SIZES.lg,
      color: Colors.neutral[100],
    },
    accuracyBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.success[700],
      borderRadius: Theme.BORDER_RADIUS.round,
      paddingHorizontal: Theme.SPACING.sm,
      paddingVertical: 4,
    },
    accuracyText: {
      fontFamily: Theme.FONTS.body.semibold,
      fontSize: Theme.FONT_SIZES.xs,
      color: Colors.neutral[100],
      marginLeft: 4,
    },
    summaryText: {
      fontFamily: Theme.FONTS.body.regular,
      fontSize: Theme.FONT_SIZES.md,
      color: Colors.neutral[200],
      lineHeight: 22,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Theme.SPACING.md,
      marginTop: Theme.SPACING.lg,
    },
    sectionTitle: {
      fontFamily: Theme.FONTS.heading.bold,
      fontSize: Theme.FONT_SIZES.lg,
      color: Colors.neutral[100],
    },
    expandButton: {
      padding: Theme.SPACING.xs,
    },
    evidenceList: {
      marginBottom: Theme.SPACING.md,
    },
    evidenceItem: {
      flexDirection: 'row',
      backgroundColor: Colors.neutral[800],
      borderRadius: Theme.BORDER_RADIUS.md,
      marginBottom: Theme.SPACING.sm,
      overflow: 'hidden',
    },
    evidenceImage: {
      width: 100,
      height: 100,
    },
    evidenceImagePlaceholder: {
      width: 100,
      height: 100,
      backgroundColor: Colors.neutral[700],
      justifyContent: 'center',
      alignItems: 'center',
    },
    evidenceImagePlaceholderText: {
      color: Colors.neutral[400],
      fontSize: Theme.FONT_SIZES.xs,
      textAlign: 'center',
    },
    evidenceDetails: {
      flex: 1,
      padding: Theme.SPACING.md,
    },
    evidenceHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Theme.SPACING.xs,
    },
    evidenceType: {
      fontFamily: Theme.FONTS.body.semibold,
      fontSize: Theme.FONT_SIZES.md,
      color: Colors.neutral[100],
    },
    evidenceLocation: {
      fontFamily: Theme.FONTS.body.regular,
      fontSize: Theme.FONT_SIZES.sm,
      color: Colors.neutral[400],
    },
    confidenceBadge: {
      backgroundColor: Colors.primary[800],
      borderRadius: Theme.BORDER_RADIUS.round,
      paddingHorizontal: Theme.SPACING.sm,
      paddingVertical: 4,
    },
    confidenceText: {
      fontFamily: Theme.FONTS.body.semibold,
      fontSize: Theme.FONT_SIZES.xs,
      color: Colors.primary[300],
    },
    noEvidenceText: {
      fontFamily: Theme.FONTS.body.regular,
      fontSize: Theme.FONT_SIZES.md,
      color: Colors.neutral[400],
      textAlign: 'center',
      marginTop: Theme.SPACING.md,
      paddingHorizontal: Theme.SPACING.md,
    },
    crimeTypeContainer: {
      backgroundColor: Colors.neutral[800],
      borderRadius: Theme.BORDER_RADIUS.md,
      padding: Theme.SPACING.md,
      marginBottom: Theme.SPACING.md,
    },
    primaryCrimeContainer: {
      marginBottom: Theme.SPACING.md,
    },
    primaryCrimeLabel: {
      fontFamily: Theme.FONTS.body.regular,
      fontSize: Theme.FONT_SIZES.sm,
      color: Colors.neutral[400],
      marginBottom: 4,
    },
    primaryCrimeContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    primaryCrimeText: {
      fontFamily: Theme.FONTS.body.bold,
      fontSize: Theme.FONT_SIZES.lg,
      color: Colors.neutral[100],
    },
    primaryConfidenceBadge: {
      backgroundColor: Colors.primary[700],
      borderRadius: Theme.BORDER_RADIUS.round,
      paddingHorizontal: Theme.SPACING.sm,
      paddingVertical: 4,
    },
    primaryConfidenceText: {
      fontFamily: Theme.FONTS.body.semibold,
      fontSize: Theme.FONT_SIZES.xs,
      color: Colors.neutral[100],
    },
    secondaryCrimesContainer: {
      marginTop: Theme.SPACING.sm,
    },
    secondaryCrimesLabel: {
      fontFamily: Theme.FONTS.body.regular,
      fontSize: Theme.FONT_SIZES.sm,
      color: Colors.neutral[400],
      marginBottom: 8,
    },
    secondaryCrimesList: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    secondaryCrimeBadge: {
      backgroundColor: Colors.neutral[700],
      borderRadius: Theme.BORDER_RADIUS.round,
      paddingHorizontal: Theme.SPACING.sm,
      paddingVertical: 4,
    },
    secondaryCrimeText: {
      fontFamily: Theme.FONTS.body.medium,
      fontSize: Theme.FONT_SIZES.xs,
      color: Colors.neutral[300],
    },
    recommendationsList: {
      marginBottom: Theme.SPACING.lg,
    },
    recommendationItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: Theme.SPACING.md,
    },
    recommendationBullet: {
      marginRight: Theme.SPACING.xs,
      marginTop: 2,
    },
    recommendationText: {
      flex: 1,
      fontFamily: Theme.FONTS.body.regular,
      fontSize: Theme.FONT_SIZES.md,
      color: Colors.neutral[300],
      lineHeight: 22,
    },
    saveReportButton: {
      backgroundColor: Colors.secondary[600],
      borderRadius: Theme.BORDER_RADIUS.md,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      padding: Theme.SPACING.md,
      marginTop: Theme.SPACING.lg,
      marginBottom: Theme.SPACING.lg,
    },
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <>
        <Animated.View entering={FadeIn.delay(300).duration(800)}>
          <Text style={styles.heading}>AI Scene Analysis</Text>
          <Text style={styles.subheading}>
            Upload a crime scene image for comprehensive AI analysis
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(800)}>
          <CustomImagePicker onImageSelected={handleImageSelected} />
        </Animated.View>

        {selectedImage && !isAnalyzing && !analysisResults && (
          <Animated.View entering={FadeInDown.delay(500).duration(800)}>
            <TouchableOpacity style={styles.analyzeButton} onPress={handleAnalyze}>
              <Brain color="#fff" size={20} style={styles.buttonIcon} />
              <Text style={styles.buttonText}>Analyze Scene</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {isAnalyzing && (
          <Animated.View entering={FadeIn.duration(500)} style={styles.loadingContainer}>
            <LinearGradient
              colors={[Colors.primary[900], Colors.primary[800]]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.loadingCard}
            >
              <ActivityIndicator size="large" color={Colors.primary[400]} />
              <Text style={styles.loadingTitle}>Analyzing Scene</Text>
              <Text style={styles.loadingText}>Processing image using advanced AI algorithms...</Text>
            </LinearGradient>
          </Animated.View>
        )}

        {analysisResults && (
          <Animated.View entering={FadeInDown.delay(300).duration(800)} style={styles.resultsContainer}>
            <LinearGradient
              colors={[Colors.primary[900], Colors.primary[800]]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.summaryCard}
            >
              <View style={styles.summaryHeaderContainer}>
                <Text style={styles.summaryTitle}>Scene Summary</Text>
                <View style={styles.accuracyBadge}>
                  <Check size={12} color="#fff" />
                  {/* Accuracy is hardcoded in Python; for a real model, this would be dynamic */}
                  <Text style={styles.accuracyText}>~91% Accuracy</Text>
                </View>
              </View>
              <Text style={styles.summaryText}>{analysisResults?.sceneSummary}</Text>
            </LinearGradient>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Evidence Detected</Text>
              <TouchableOpacity
                onPress={() => toggleSection('evidence')}
                style={styles.expandButton}
              >
                {expandedSections.evidence ? (
                  <ChevronUp size={20} color={Colors.neutral[400]} />
                ) : (
                  <ChevronDown size={20} color={Colors.neutral[400]} />
                )}
              </TouchableOpacity>
            </View>

            {expandedSections.evidence && (
              <View style={styles.evidenceList}>
                {analysisResults?.evidenceDetected?.length > 0 ? (
                  analysisResults?.evidenceDetected?.map((item) => (
                    <Animated.View
                      key={item.id}
                      entering={FadeInDown.duration(500)}
                      style={styles.evidenceItem}
                    >
                      {item.image ? ( // Only render image if it's provided (not in this example)
                        <Image
                          source={{ uri: item.image }}
                          style={styles.evidenceImage}
                        />
                      ) : (
                        <View style={styles.evidenceImagePlaceholder}>
                          <Text style={styles.evidenceImagePlaceholderText}>No Visual</Text>
                        </View>
                      )}
                      <View style={styles.evidenceDetails}>
                        <View style={styles.evidenceHeader}>
                          <Text style={styles.evidenceType}>{item.type}</Text>
                          <View style={styles.confidenceBadge}>
                            <Text style={styles.confidenceText}>{(item.confidence * 100).toFixed(0)}%</Text>
                          </View>
                        </View>
                        <Text style={styles.evidenceLocation}>Location: {item.location}</Text>
                      </View>
                    </Animated.View>
                  ))
                ) : (
                  <Text style={styles.noEvidenceText}>No detailed evidence items listed here. See full report.</Text>
                )}
              </View>
            )}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Crime Type</Text>
              <TouchableOpacity
                onPress={() => toggleSection('crimeType')}
                style={styles.expandButton}
              >
                {expandedSections.crimeType ? (
                  <ChevronUp size={20} color={Colors.neutral[400]} />
                ) : (
                  <ChevronDown size={20} color={Colors.neutral[400]} />
                )}
              </TouchableOpacity>
            </View>

            {expandedSections.crimeType && (
              <View style={styles.crimeTypeContainer}>
                <View style={styles.primaryCrimeContainer}>
                  <Text style={styles.primaryCrimeLabel}>Primary Crime:</Text>
                  <View style={styles.primaryCrimeContent}>
                    <Text style={styles.primaryCrimeText}>{analysisResults?.crimeType?.primary}</Text>
                    <View style={styles.primaryConfidenceBadge}>
                      <Text style={styles.primaryConfidenceText}>
                        {(analysisResults?.crimeType?.confidence * 100)?.toFixed(0)}%
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.secondaryCrimesContainer}>
                  <Text style={styles.secondaryCrimesLabel}>Potential Secondary:</Text>
                  <View style={styles.secondaryCrimesList}>
                    {analysisResults?.crimeType?.secondary?.map((crime, index) => (
                      <View key={index} style={styles.secondaryCrimeBadge}>
                        <Text style={styles.secondaryCrimeText}>{crime}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            )}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recommendations</Text>
              <TouchableOpacity
                onPress={() => toggleSection('recommendations')}
                style={styles.expandButton}
              >
                {expandedSections.recommendations ? (
                  <ChevronUp size={20} color={Colors.neutral[400]} />
                ) : (
                  <ChevronDown size={20} color={Colors.neutral[400]} />
                )}
              </TouchableOpacity>
            </View>

            {expandedSections.recommendations && (
              <View style={styles.recommendationsList}>
                {analysisResults?.recommendations?.map((recommendation, index) => (
                  <View key={index} style={styles.recommendationItem}>
                    <View style={styles.recommendationBullet}>
                      <CornerDownLeft size={14} color={Colors.primary[400]} />
                    </View>
                    <Text style={styles.recommendationText}>{recommendation}</Text>
                  </View>
                ))}
              </View>
            )}

            <TouchableOpacity style={styles.saveReportButton} onPress={handleDownloadReport}>
              <FileText color="#fff" size={20} style={styles.buttonIcon} />
              <Text style={styles.buttonText}>Download Full Report (PDF)</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </>
    </ScrollView>
  );
}