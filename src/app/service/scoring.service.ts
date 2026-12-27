import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ScoringService {
  private readonly url = environment.apiBaseUrl + 'scoring/';

  constructor(private http: HttpClient) {}

  matchScores(matchId: number) {
    return this.http.get<any>(this.url + 'matchScores?matchId=' + matchId);
  }

  AddOrUpdateGoalBasedScore(teamid: number, goals: number, fixture_id: number) {
    return this.http.post(this.url + 'AddOrUpdateGoalBasedScore', { teamid, goals, fixture_id });
  }

  AddOrUpdatePointBasedScore(teamid: number, setsWon: number, fixture_id: number) {
    return this.http.post(this.url + 'AddOrUpdatePointBasedScore', { teamid, setsWon, fixture_id });
  }

  //the server works out the winner; tieWinnerId is only needed when a knock-out match ends level
  UpdateCricketWinner(fixtureId: number, tieWinnerId?: number) {
    return this.http.post(this.url + 'UpdateCricketWinner', fixtureId, this.tie(tieWinnerId));
  }

  UpdateGoalBasedWinner(fixtureId: number, tieWinnerId?: number) {
    return this.http.put(this.url + 'UpdateGoalBasedWinner', fixtureId, this.tie(tieWinnerId));
  }

  UpdatePointBasedWinner(fixtureId: number, tieWinnerId?: number) {
    return this.http.post(this.url + 'UpdatePointBasedWinner', fixtureId, this.tie(tieWinnerId));
  }

  UpdateTurnBasedWinner(fixture_id: number, winner_id: number) {
    return this.http.post(this.url + 'UpdateTurnBasedWinner', { fixture_id, winner_id });
  }

  private tie(tieWinnerId?: number) {
    return tieWinnerId ? { params: { tieWinnerId } } : {};
  }
}
