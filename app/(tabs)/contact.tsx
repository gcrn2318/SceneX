import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import Colors from '@/constants/Colors';
import Theme from '@/constants/Theme';
import { Phone, Mail } from 'lucide-react-native';

const description = "Need assistance? Our customer care team is here to help. Contact us with any questions or concerns.";
const email = "service.scenex@gmail.com";
const phoneNumber = Math.floor(Math.random() * 9000000000) + 1000000000; // Generate a random 10-digit phone number

const ContactScreen = () => {
  const handleEmailPress = () => {
    Linking.openURL(`mailto:${email}`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>{description}</Text>

      <TouchableOpacity style={styles.contactItem} onPress={handleEmailPress}>
        <Mail size={20} color={Colors.primary[400]} />
        <Text style={styles.contactText}>{email}</Text>
      </TouchableOpacity>

      <View style={styles.contactItem}>
        <Phone size={20} color={Colors.primary[400]} />
        <Text style={styles.contactText}>{phoneNumber}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Theme.SPACING.lg,
    backgroundColor: Colors.neutral[900],
  },
  description: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[300],
    marginBottom: Theme.SPACING.lg,
    lineHeight: 20,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.SPACING.md,
  },
  contactText: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[100],
    marginLeft: Theme.SPACING.sm,
  },
});

export default ContactScreen;