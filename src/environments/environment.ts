// Used by the production build. The server address is set in public/config.js.
const serverUrl: string = (globalThis as any).sportyConfig?.serverUrl ?? '';

export const environment = {
  serverUrl,
  apiBaseUrl: serverUrl + '/api/',
};
