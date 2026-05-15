import Colors from './Colors';

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const FONTS = {
  heading: {
    regular: 'SpaceGrotesk-Medium',
    bold: 'SpaceGrotesk-Bold',
  },
  body: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    semibold: 'Inter-SemiBold',
    bold: 'Inter-Bold',
  },
};

export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 30,
  display: 36,
};

export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  round: 9999,
};

export const SHADOWS = {
  sm: {
    shadowColor: Colors.neutral[900],
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: Colors.neutral[900],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: Colors.neutral[900],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
};

export const THEME = {
  dark: {
    colors: {
      primary: Colors.primary[500],
      background: Colors.neutral[900],
      card: Colors.neutral[800],
      text: Colors.neutral[50],
      textSecondary: Colors.neutral[400],
      border: Colors.neutral[700],
      notification: Colors.accent[500],
    },
  },
  light: {
    colors: {
      primary: Colors.primary[600],
      background: Colors.neutral[50],
      card: Colors.neutral[100],
      text: Colors.neutral[900],
      textSecondary: Colors.neutral[600],
      border: Colors.neutral[300],
      notification: Colors.accent[500],
    },
  },
};

export default {
  SPACING,
  FONTS,
  FONT_SIZES,
  BORDER_RADIUS,
  SHADOWS,
  THEME,
};