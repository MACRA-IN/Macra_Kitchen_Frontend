module.exports = {
  preset: "jest-expo",
  transformIgnorePatterns: [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)",
  ],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],
  moduleNameMapper: {
    "^expo/src/async-require/messageSocket$": "<rootDir>/tests/mocks/empty.js",
  },
  testMatch: ["**/__tests__/**/*.js", "**/?(*.)+(spec|test).js"],
  collectCoverageFrom: [
    "src/**/*.{js,jsx}",
    "!src/**/*.styles.js",
    "!src/theme/**",
    "!src/data/**",
    "!**/node_modules/**",
  ],
  moduleFileExtensions: ["js", "jsx", "ts", "tsx", "json"],
  testEnvironment: "node",
};
