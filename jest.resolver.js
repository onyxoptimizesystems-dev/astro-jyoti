/**
 * Jest resolver: React Native's (lets react-native subpaths resolve) wrapped
 * around Reanimated's (picks the web build of Reanimated / Worklets under Jest).
 */
const rnResolver = require('@react-native/jest-preset/jest/resolver');
const reanimatedResolver = require('react-native-reanimated/jest/resolver');

module.exports = (request, options) =>
  reanimatedResolver(request, {
    ...options,
    defaultResolver: (req, opts) => rnResolver(req, { ...opts, defaultResolver: options.defaultResolver }),
  });
