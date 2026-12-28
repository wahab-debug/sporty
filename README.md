# Sporty

Website of the university Sports Week system: sessions, sports, team enrolment, schedules, live scoring and results.
It needs the API from the separate `SportsWeekMgt` repository.

Angular 22, Bootstrap 5.

## Run it on your computer

1. Start the API (see its README). In Visual Studio it runs at `https://localhost:44321`.
2. `npm install`
3. `npm start`, then open `http://localhost:4200`.

`npm start` passes requests for the API on to that address (`proxy.conf.json`).

## Publish it

Recommended: copy the contents of `dist/sporty/browser` into the published folder of the API and leave
`public/config.js` as it is. Website and API then share one link. The steps below are for a separate host;
both addresses must then belong to the same domain, or the browser does not send the login cookie.

1. Write the address of the API in `public/config.js`:

   ```js
   window.sportyConfig = { serverUrl: 'https://address-of-the-api' };
   ```

   The file is read when the page opens, so you can also change it in the published folder without a new build.
2. `npm run build`. The website is in `dist/sporty/browser`.
3. Upload that folder to any static host. The host must answer unknown addresses with `index.html`.
4. Add the address of the website to `AllowedOrigins` in the settings of the API.

## Who can do what

| Role | Pages |
| --- | --- |
| Visitor | sports, schedules, scoreboards, rules, cricket gallery |
| User (student) | enrol a team, follow matches, player statistics |
| Captain | the same, for the team they lead |
| Mod (event manager) | approve teams, make schedules and score matches of their own sport |
| Admin | sessions, sports, managers, users, rules, session summary, backups, monitoring |

The website only hides pages. The API checks every request, so changing the role in the browser gives no access.

## Tests

`npm test` runs the unit tests in Chrome. GitHub Actions builds and tests every push.

## Where things are

- `src/app/service` – one service per part of the API
- `src/app/shared` – helpers, picture conversion to WebP and the interceptor for requests to the API
- `src/app/guard` – which role may open which page
- `src/app/components/scoring` – scoring pages, one per scoring type; cricket rules are in `sc-cricket/cricket-rules.ts`
- `src/app/components/scoreboard` – public scoreboards, one per scoring type
