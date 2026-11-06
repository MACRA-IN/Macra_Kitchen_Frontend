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

// Ensure deterministic Date formatting across environments & timezones
process.env.TZ = "Asia/Kolkata";
const origToLocaleString = Date.prototype.toLocaleString;
Date.prototype.toLocaleString = function (locales, options) {
  return origToLocaleString.call(this, locales || "en-IN", {
    timeZone: "Asia/Kolkata",
    ...options,
  });
};

const origToLocaleDateString = Date.prototype.toLocaleDateString;
Date.prototype.toLocaleDateString = function (locales, options) {
  return origToLocaleDateString.call(this, locales || "en-IN", {
    timeZone: "Asia/Kolkata",
    ...options,
  });
};

// Snapshot Style Normalizer: flattens style arrays into unified objects
const styleSerializer = require("./helpers/styleSerializer");
expect.addSnapshotSerializer(styleSerializer);
