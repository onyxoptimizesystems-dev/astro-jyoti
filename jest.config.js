/** Packages shipped as untranspiled ESM / Flow that Jest must run through Babel. */
const ESM_PACKAGES = [
  '(jest-)?react-native',
  '@react-native(-community)?',
  '@react-native-documents',
  '@react-native-async-storage',
  '@react-navigation',
  'react-redux',
  '@reduxjs/toolkit',
  'immer',
  'reselect',
  'redux',
  'redux-thunk',
  'lucide-react-native',
  'react-native-.*',
];

module.exports = {
  preset: '@react-native/jest-preset',
  // Keep the preset's own setup, then mock the native modules this app adds.
  setupFiles: [require.resolve('@react-native/jest-preset/jest/setup.js'), '<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [`node_modules/(?!(${ESM_PACKAGES.join('|')})/)`],
  resolver: '<rootDir>/jest.resolver.js',
  transform: {
    // The preset's own rules, plus .mjs (lucide-react-native ships ESM .mjs).
    ...require('@react-native/jest-preset').transform,
    '^.+\\.mjs$': 'babel-jest',
  },
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
};
