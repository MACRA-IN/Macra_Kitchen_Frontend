/**
 * Enterprise Application Logger
 * Routes log messages cleanly with environment-aware gating.
 */
const noop = () => {};

const getConsole = () => globalThis.console || {};

export const logger = {
  debug: (...args) => {
    if (__DEV__) {
      const c = getConsole();
      (c.debug || c.log || noop)(...args);
    }
  },
  info: (...args) => {
    const c = getConsole();
    (c.info || c.log || noop)(...args);
  },
  warn: (...args) => {
    const c = getConsole();
    (c.warn || c.log || noop)(...args);
  },
  error: (...args) => {
    const c = getConsole();
    (c.error || c.log || noop)(...args);
  },
};

export default logger;
