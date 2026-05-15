const tintColorLight = '#2f95dc';
const tintColorDark = '#fff';

// Main app theme colors
const primary = {
  100: '#E0F2F8',
  200: '#B3DFEF',
  300: '#85C7E6',
  400: '#57AEDC',
  500: '#3B96D2',
  600: '#2C7AB8',
  700: '#1F5F9E',
  800: '#144684',
  900: '#0A346F',
};

const secondary = {
  100: '#E6F8F8',
  200: '#C4EFEF',
  300: '#9FDEDD',
  400: '#7BCDC0',
  500: '#58BCA1',
  600: '#3FA182',
  700: '#2A8664',
  800: '#196A4A',
  900: '#0D5637',
};

const accent = {
  100: '#FFE9D9',
  200: '#FFCDB3',
  300: '#FFAC8D',
  400: '#FF8A66',
  500: '#FF6940',
  600: '#DB462D',
  700: '#B7291E',
  800: '#931314',
  900: '#7A0812',
};

const success = {
  100: '#E6FBF0',
  200: '#C3F6DC',
  300: '#9CEAC5',
  400: '#78D9AC',
  500: '#54C393',
  600: '#3BA775',
  700: '#258B59',
  800: '#146F40',
  900: '#085C2E',
};

const warning = {
  100: '#FFF8E0',
  200: '#FFEDB1',
  300: '#FFE182',
  400: '#FFD454',
  500: '#FFC425',
  600: '#DBA21B',
  700: '#B78213',
  800: '#93650A',
  900: '#7A5004',
};

const error = {
  100: '#FFEAEA',
  200: '#FFCECB',
  300: '#F9A8AA',
  400: '#F38388',
  500: '#EC5E66',
  600: '#C94048',
  700: '#A72731',
  800: '#85161F',
  900: '#6E0A15',
};

const neutral = {
  50: '#f8f9fa',
  100: '#eef1f2',
  200: '#e3e6ea',
  300: '#cdd2d9',
  400: '#9ba3b0',
  500: '#717986',
  600: '#5c636e',
  700: '#404550',
  800: '#282c34',
  900: '#191c21',
};

export default {
  light: {
    text: '#000',
    background: '#fff',
    tint: tintColorLight,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#fff',
    background: '#000',
    tint: tintColorDark,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorDark,
  },
  primary,
  secondary,
  accent,
  success,
  warning,
  error,
  neutral,
};