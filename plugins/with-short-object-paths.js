const { withGradleProperties } = require('expo/config-plugins');

const KEY = 'expo.android.cmakeObjectPathMax';

/*
 * Lets the Android app build on Windows, where file paths are limited to
 * 260 characters. Expo raises CMake's limit to 1024 by default; with a low
 * one, CMake shortens the names of the files it generates.
 */

module.exports = (config) =>
  withGradleProperties(config, (config) => {
    config.modResults = config.modResults.filter((item) => item.key !== KEY);
    config.modResults.push({ type: 'property', key: KEY, value: '240' });

    return config;
  });
