import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ScheduleService {
  private readonly url = environment.apiBaseUrl + 'matches/';

  constructor(private http: HttpClient) {}

  //matches of a sport (by name) in the current session
  getMatches(sportName: string) {
    return this.http.get<any[]>(this.url + 'getMatches?sportName=' + encodeURIComponent(sportName));
  }

  //matches of a sport in one session
  getMatchesbySessionSport(sessionSportId: number | string) {
    return this.http.get<any[]>(this.url + 'getMatchesbySessionSport?sessionSportID=' + sessionSportId);
  }

  //the calls below work on the sport of the logged-in event manager
  setSchedule(matches: any[]) {
    return this.http.post(this.url + 'setSchedule', matches);
  }

  AllScheduledFixtures() {
    return this.http.get<any[]>(this.url + 'AllScheduledFixtures');
  }

  UpdateFixture(matches: any[]) {
    return this.http.put(this.url + 'UpdateFixture', matches);
  }

  //create a whole knock-out schedule from the approved teams
  autoCreate(sessionSportId: number, venue: string, initialDateTime: string) {
    return this.http.post<string>(this.url + 'AutocreateFixtureswithTime', null, {
      params: { sessionSportId, venue, initialDateTime },
    });
  }

  //put the winners of the last finished round in the next one
  fillNextRound() {
    return this.http.put<string>(this.url + 'AutoupdateFixtures', null);
  }

  startMatch(fixtureId: number) {
    return this.http.put(this.url + 'startMatch?fixtureId=' + fixtureId, null);
  }
}
