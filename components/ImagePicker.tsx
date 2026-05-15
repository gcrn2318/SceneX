import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { Camera as CameraIcon, FileText as ImageIcon, X } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as MediaLibrary from 'expo-media-library';
import * as ImagePicker from 'expo-image-picker';
import Colors from '@/constants/Colors';
import Theme from '@/constants/Theme';

interface ImagePickerProps {
  onImageSelected: (uri: string) => void;
}

export default function CustomImagePicker({ onImageSelected }: ImagePickerProps) {
  const [image, setImage] = useState<string | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      setHasCameraPermission(status === 'granted');
    })();
  }, []);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*', // Allow any file type
        multiple: false,
      });

      if (result.assets && result.assets.length > 0) {
        setImage(result.assets[0].uri);
        onImageSelected(result.assets[0].uri);
      } else {
        console.log('Document picking cancelled');
      }
    } catch (error: any) {
      console.error('Error picking document:', error);
      alert(error.message || 'Failed to pick document');
    }
  };

  const takePhoto = async () => {
    if (!hasCameraPermission) {
      Alert.alert('Permission denied', 'Please grant camera permission to use this feature.');
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      onImageSelected(result.assets[0].uri);
    }
  };

  const clearImage = () => {
    setImage(null);
    onImageSelected('');
  };

  if (hasCameraPermission === null) {
    return <View />;
  }
  if (hasCameraPermission === false) {
    return <Text>No access to camera</Text>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Upload Evidence File</Text>

      {!image ? (
        <View style={styles.optionsContainer}>
          <TouchableOpacity style={styles.optionButton} onPress={takePhoto}>
            <View style={styles.iconContainer}>
              <CameraIcon color={Colors.primary[400]} size={24} />
            </View>
            <Text style={styles.optionText}>Use Camera</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionButton} onPress={pickDocument}>
            <View style={styles.iconContainer}>
              <ImageIcon color={Colors.primary[400]} size={24} />
            </View>
            <Text style={styles.optionText}>Choose from Gallery</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.imagePreviewContainer}>
          <Image source={{ uri: image }} style={styles.imagePreview} />
          <TouchableOpacity style={styles.clearImageButton} onPress={clearImage}>
            <X color="#fff" size={20} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Theme.SPACING.lg,
  },
  title: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[100],
    marginBottom: Theme.SPACING.md,
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: Theme.SPACING.md,
  },
  optionButton: {
    alignItems: 'center',
    backgroundColor: Colors.neutral[800],
    borderRadius: Theme.BORDER_RADIUS.lg,
    padding: Theme.SPACING.lg,
    width: '48%',
    ...Theme.SHADOWS.sm,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: Theme.BORDER_RADIUS.round,
    backgroundColor: Colors.neutral[700],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Theme.SPACING.md,
  },
  optionText: {
    fontFamily: Theme.FONTS.body.medium,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[300],
  },
  imagePreviewContainer: {
    position: 'relative',
    marginTop: Theme.SPACING.md,
    alignItems: 'center',
  },
  imagePreview: {
    width: '100%',
    height: 250,
    borderRadius: Theme.BORDER_RADIUS.lg,
    resizeMode: 'cover',
  },
  clearImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: Colors.error[600],
    width: 36,
    height: 36,
    borderRadius: Theme.BORDER_RADIUS.round,
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.SHADOWS.md,
  },
});
