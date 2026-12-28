import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CricketspecialService } from '../../../../service/cricketspecial.service';
import { TeamService } from '../../../../service/team.service';
import { errorText } from '../../../../shared/helpers';

@Component({
  selector: 'app-perballupdate',
  templateUrl: './perballupdate.component.html',
  styleUrls: ['./perballupdate.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PerballupdateComponent implements OnInit, OnDestroy {
  /** Balls of both innings, the latest one first. */
  innings = [
    { name: 'Team 1', balls: [] as any[], shown: 3 },
    { name: 'Team 2', balls: [] as any[], shown: 3 },
  ];
  loading = true;
  failed = false;
  private fixtureId = 0;
  private timer?: ReturnType<typeof setInterval>;

  constructor(
    private cricketService: CricketspecialService,
    private teamService: TeamService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.fixtureId = Number(this.route.snapshot.paramMap.get('id'));
    this.teamService.playingTeams(this.fixtureId).subscribe({
      next: (res: any) => {
        this.innings[0].name = res.Team1;
        this.innings[1].name = res.Team2;
      },
      error: () => {}, // the balls below report the problem
    });
    this.load(true);
    this.timer = setInterval(() => this.load(false), 30000);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  private load(showErrors: boolean): void {
    this.cricketService.ballbyballscore(this.fixtureId).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.failed = false;
        // The server sends the balls in the order they were bowled.
        this.innings[0].balls = [...res.team1].reverse();
        this.innings[1].balls = [...res.team2].reverse();
      },
      error: (err) => {
        this.loading = false;
        this.failed = true;
        if (showErrors) this.toastr.error(errorText(err, 'The balls could not be loaded.'));
      },
    });
  }
}
