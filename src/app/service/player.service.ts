import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PlayerService {
  private readonly url = environment.apiBaseUrl + 'player/';

  constructor(private http: HttpClient) {}

  //get all players from a team
  getTeamPlayers(teamId: number | string) {
    return this.http.get<any[]>(this.url + 'getTeamPlayers?teamid=' + teamId);
  }

  //get all students of a class; an empty gender returns everybody
  getStudentofSem(descip: string, semester: string | number, sec: string, Gender: string) {
    return this.http.get<any[]>(this.url + 'studentList', {
      params: { semsec: semester, sec, descip, Gender },
    });
  }

  addPlayersinTeam(regNumbers: string[], teamId: number) {
    return this.http.post(this.url + 'addPlayer?teamId=' + teamId, regNumbers);
  }
}
