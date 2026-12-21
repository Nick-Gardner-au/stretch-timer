// Replaces js/sync.js in the standalone desktop build: the same exports, but nothing is stored,
// read or sent. The standalone app never contacts GitHub.

export const isSetUp = () => false;
export const syncStatus = () => ({ setUp: false, last: 0, error: "" });
export const recordDeleted = () => {};
export const mergeSnapshots = (local) => local;
export const localSnapshot = () => ({});
export const setUpSync = async () => {};
export const disconnectSync = () => {};
export const syncNow = () => Promise.resolve();
export const autoSync = () => {};
export const syncSoon = () => {};
export const watchVisibility = () => {};
