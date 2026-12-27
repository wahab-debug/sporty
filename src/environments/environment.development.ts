// Used by `ng serve`, which passes requests for the API on to Visual Studio (see proxy.conf.json).
// Website and API then share one address, as they do when published, so the login cookie works.
const serverUrl = '';

export const environment = {
  serverUrl,
  apiBaseUrl: serverUrl + '/api/',
};
