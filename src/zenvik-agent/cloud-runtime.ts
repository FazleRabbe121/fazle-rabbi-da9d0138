/** The portfolio installs its Cloud bridge before mounting this source app. Never install the old Cloud Run bridge. */
export const installBackendFetchBridge = () => {};
export const getActiveBackendBaseUrl = () => '';
export const isBundledOrStaticHost = () => false;
export const resolveBackendUrl = (path: string) => path;
export const setBackendBaseUrlOverride = () => {};
