// Setup file for Jest test environment
/* eslint-env jest */

// Ensure Platform defaults to web/node
jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn().mockResolvedValue(null),
  setItemAsync: jest.fn().mockResolvedValue(null),
  deleteItemAsync: jest.fn().mockResolvedValue(null),
}));

// Suppress known React Native Animated warnings in Node test environment
global.__DEV__ = true;
