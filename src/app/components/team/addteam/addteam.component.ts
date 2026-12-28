import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { forkJoin, map, of, switchMap } from 'rxjs';
import { ScheduleService } from '../../../service/schedule.service';
import { TeamService } from '../../../service/team.service';
import { errorText, resultText } from '../../../shared/helpers';

@Component({
  selector: 'app-addteam',
  templateUrl: './addteam.component.html',
  styleUrl: './addteam.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AddteamComponent implements OnInit {
  readonly resultText = resultText;
  teamList: any[] = [];
  matchesList: any[] = [];
  loading = true;
  failed = false;

  constructor(
    private service: TeamService,
    private scheduleService: ScheduleService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.service
      .getUserAppliedTeams()
      .pipe(
        map((res) => res as any[]),
        switchMap((teams) => {
          this.teamList = teams;
          const sports = [...new Set(teams.map((team) => team.sport as string))];
          return sports.length ? forkJoin(sports.map((sport) => this.scheduleService.getMatches(sport))) : of([]);
        }),
      )
      .subscribe({
        next: (matchesPerSport) => {
          this.loading = false;
          const myTeams = this.teamList.map((team) => team.teamid);
          this.matchesList = matchesPerSport
            .flat()
            .filter((match) => myTeams.includes(match.team1_id) || myTeams.includes(match.team2_id));
        },
        error: (err) => {
          this.loading = false;
          this.failed = true;
          this.toastr.warning(errorText(err, 'Your teams could not be loaded.'));
        },
      });
  }
}
