import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Dimensions } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/Colors';
import Theme from '@/constants/Theme';
import { LogOut, Camera, Search, Brain, FileDigit } from 'lucide-react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const caseStudies = [
  {
    title: "Advanced Evidence Analysis",
    image: "https://images.pexels.com/photos/5726837/pexels-photo-5726837.jpeg?auto=compress&cs=tinysrgb&w=800",
    description: "Using AI to process complex crime scene evidence"
  },
  {
    title: "Digital Forensics",
    image: "https://images.pexels.com/photos/5726794/pexels-photo-5726794.jpeg?auto=compress&cs=tinysrgb&w=800",
    description: "Modern approaches to digital evidence collection"
  },
  {
    title: "Scene Documentation",
    image: "https://images.pexels.com/photos/5726691/pexels-photo-5726691.jpeg?auto=compress&cs=tinysrgb&w=800",
    description: "Comprehensive crime scene documentation techniques"
  }
];

export default function HomeScreen() {
  const { user, signOut } = useAuth();

  const handleSignOut = () => {
    signOut();
  };

  const features = [
    {
      icon: <Search size={24} color={Colors.primary[400]} />,
      title: 'AI Analysis',
      description: 'Process crime scene images using advanced AI algorithms',
      route: '/ai-analysis',
      image: 'https://images.pexels.com/photos/5726826/pexels-photo-5726826.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      icon: <Camera size={24} color={Colors.secondary[400]} />,
      title: 'Crime Classification',
      description: 'Identify crime types from visual evidence with high accuracy',
      route: '/crime-classification',
      image: 'https://images.pexels.com/photos/5726832/pexels-photo-5726832.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      icon: <Brain size={24} color={Colors.accent[500]} />,
      title: 'Feature Extraction',
      description: 'This feature is currently under development. It will allow you to extract critical visual evidence for detailed analysis.',
      route: '',
      image: 'https://images.pexels.com/photos/5726686/pexels-photo-5726686.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      icon: <FileDigit size={24} color={Colors.success[500]} />,
      title: 'Case History',
      description: 'Access and review past investigations and findings',
      route: '/history',
      image: 'https://images.pexels.com/photos/5726795/pexels-photo-5726795.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.headerContainer}>
        <Animated.View entering={FadeIn.delay(300).duration(800)} style={styles.welcomeContainer}>
          <Text style={styles.welcomeText}>Welcome,</Text>
          <Text style={styles.userName}>{user?.name}</Text>
        </Animated.View>
        <TouchableOpacity onPress={handleSignOut} style={styles.logoutButton}>
          <LogOut size={20} color={Colors.neutral[400]} />
        </TouchableOpacity>
      </View>

      <Animated.View entering={FadeInDown.delay(400).duration(800)}>
        <LinearGradient
          colors={[Colors.primary[900], Colors.primary[700]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.banner}
        >
          <View style={styles.bannerContent}>
            <View style={styles.bannerTextContainer}>
              <Text style={styles.bannerTitle}>SceneSolver</Text>
              <Text style={styles.bannerDescription}>
                Advanced AI-powered forensic platform for crime scene investigation
              </Text>
            </View>
            <Image
              source={{ uri: 'https://images.pexels.com/photos/5726838/pexels-photo-5726838.jpeg?auto=compress&cs=tinysrgb&w=400' }}
              style={styles.bannerImage}
            />
          </View>
        </LinearGradient>
      </Animated.View>

      <Animated.Text 
        entering={FadeInDown.delay(500).duration(800)}
        style={styles.sectionTitle}
      >
        Key Features
      </Animated.Text>

      <View style={styles.featuresContainer}>
        {features.map((feature, index) => {
          const onPress = feature.route ? () => router.push(feature.route as any) : () => {};
          
          return (
            <Animated.View
              key={index}
              entering={FadeInDown.delay(600 + index * 100).duration(800)}
              style={styles.featureCardContainer}
            >
              <TouchableOpacity
                style={styles.featureCard}
                onPress={onPress}
              >
              <Image
                source={{ uri: feature.image }}
                style={styles.featureImage}
              />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                style={styles.featureGradient}
              >
                <View style={styles.featureContent}>
                  <View style={styles.featureIconContainer}>
                    {feature.icon}
                  </View>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDescription}>{feature.description}</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        );
        })}
      </View>

      <Animated.Text 
        entering={FadeInDown.delay(1000).duration(800)}
        style={styles.sectionTitle}
      >
        Case Studies
      </Animated.Text>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.caseStudiesContainer}
        contentContainerStyle={styles.caseStudiesContent}
      >
        {caseStudies.map((study, index) => (
          <Animated.View
            key={index}
            entering={FadeInDown.delay(1100 + index * 100).duration(800)}
            style={styles.caseStudyCard}
          >
            <Image 
              source={{ uri: study.image }}
              style={styles.caseStudyImage}
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.9)']}
              style={styles.caseStudyGradient}
            >
              <Text style={styles.caseStudyTitle}>{study.title}</Text>
              <Text style={styles.caseStudyDescription}>{study.description}</Text>
            </LinearGradient>
          </Animated.View>
        ))}
      </ScrollView>

      <Animated.View 
        entering={FadeInDown.delay(1400).duration(800)}
        style={styles.aboutSection}
      >
        <Text style={styles.aboutTitle}>About SceneSolver</Text>
        <Text style={styles.aboutText}>
          SceneSolver is an advanced forensic platform that leverages cutting-edge AI technologies, 
          including CLIP and Vision Transformers (ViT), to automate and enhance crime scene analysis. 
          Our platform enables forensic professionals to process visual evidence with unprecedented 
          accuracy and efficiency.
        </Text>
        <Text style={styles.aboutText}>
          By supporting batch processing and detailed evidence extraction, SceneSolver significantly 
          reduces the time required for thorough crime scene investigation while maintaining the 
          highest standards of forensic analysis.
        </Text>
      </Animated.View>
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
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.SPACING.lg,
  },
  welcomeContainer: {
    flexDirection: 'column',
    
  },
  welcomeText: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[400],
  },
  userName: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.xl,
    color: Colors.neutral[100],
  },
  logoutButton: {
    padding: Theme.SPACING.sm,
    borderRadius: Theme.BORDER_RADIUS.round,
    backgroundColor: Colors.neutral[800],
  },
  banner: {
    borderRadius: Theme.BORDER_RADIUS.lg,
    overflow: 'hidden',
    marginBottom: Theme.SPACING.xl,
    ...Theme.SHADOWS.md,
  },
  bannerContent: {
    flexDirection: 'row',
    padding: Theme.SPACING.lg,
  },
  bannerTextContainer: {
    flex: 1,
    marginRight: Theme.SPACING.md,
  },
  bannerTitle: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.xxl,
    color: Colors.neutral[100],
    marginBottom: Theme.SPACING.xs,
  },
  bannerDescription: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[200],
  },
  bannerImage: {
    width: 100,
    height: 100,
    borderRadius: Theme.BORDER_RADIUS.md,
  },
  sectionTitle: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.xl,
    color: Colors.neutral[100],
    marginBottom: Theme.SPACING.lg,
  },
  featuresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Theme.SPACING.xl,
  },
  featureCardContainer: {
    width: '48%',
    marginBottom: Theme.SPACING.md,
  },
  featureCard: {
    borderRadius: Theme.BORDER_RADIUS.lg,
    overflow: 'hidden',
    height: 200,
    ...Theme.SHADOWS.md,
  },
  featureImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  featureGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '100%',
    justifyContent: 'flex-end',
    padding: Theme.SPACING.md,
  },
  featureContent: {
    alignItems: 'flex-start',
  },
  featureIconContainer: {
    width: 40,
    height: 40,
    borderRadius: Theme.BORDER_RADIUS.md,
    backgroundColor: Colors.neutral[800],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Theme.SPACING.sm,
  },
  featureTitle: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[100],
    marginBottom: Theme.SPACING.xs,
  },
  featureDescription: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.xs,
    color: Colors.neutral[300],
    lineHeight: 16,
  },
  caseStudiesContainer: {
    marginBottom: Theme.SPACING.xl,
  },
  caseStudiesContent: {
    paddingRight: Theme.SPACING.md,
  },
  caseStudyCard: {
    width: width * 0.7,
    height: 200,
    marginRight: Theme.SPACING.md,
    borderRadius: Theme.BORDER_RADIUS.lg,
    overflow: 'hidden',
    ...Theme.SHADOWS.md,
  },
  caseStudyImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  caseStudyGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '100%',
    justifyContent: 'flex-end',
    padding: Theme.SPACING.md,
  },
  caseStudyTitle: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.lg,
    color: Colors.neutral[100],
    marginBottom: Theme.SPACING.xs,
  },
  caseStudyDescription: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[300],
  },
  aboutSection: {
    backgroundColor: Colors.neutral[800],
    borderRadius: Theme.BORDER_RADIUS.lg,
    padding: Theme.SPACING.lg,
    marginBottom: Theme.SPACING.xl,
  },
  aboutTitle: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.lg,
    color: Colors.neutral[100],
    marginBottom: Theme.SPACING.md,
  },
  aboutText: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[300],
    marginBottom: Theme.SPACING.md,
    lineHeight: 20,
  },
});