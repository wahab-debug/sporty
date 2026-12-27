import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ScheduleService } from '../../../service/schedule.service';
import { TeamService } from '../../../service/team.service';
import { errorText } from '../../../shared/helpers';

@Component({
  selector: 'app-update-schedule',
  templateUrl: './update-schedule.component.html',
  styleUrl: './update-schedule.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UpdateScheduleComponent implements OnInit {
  teamList: any[] = [];
  matches: any[] = [];
  loading = true;
  saving = false;
  error = '';

  constructor(
    private teamService: TeamService,
    private toastr: ToastrService,
    private scheduleService: ScheduleService,
  ) {}

  ngOnInit(): void {
    this.loadMatches();
    this.teamService.AllTeamsByEM().subscribe({
      next: (teams) => (this.teamList = (teams as any[]).filter((team) => team.status === 1)),
      error: (err) => this.toastr.warning(errorText(err, 'The teams could not be loaded.')),
    });
  }

  /** Matches that have not started and still miss a team. */
  private loadMatches() {
    this.scheduleService.AllScheduledFixtures().subscribe({
      next: (fixtures) => {
        this.loading = false;
        this.matches = fixtures.filter((f) => f.winner_id == null && (!f.team1_id || !f.team2_id));
      },
      error: (err) => {
        this.loading = false;
        this.error = errorText(err, 'The matches could not be loaded.');
      },
    });
  }

  fillNextRound() {
    this.send(this.scheduleService.fillNextRound());
  }

  save() {
    const complete = this.matches.filter((match) => match.team1_id && match.team2_id);
    if (complete.length === 0) {
      this.toastr.warning('Select both teams of at least one match.');
      return;
    }
    this.send(this.scheduleService.UpdateFixture(complete));
  }

  private send(request: ReturnType<ScheduleService['UpdateFixture']>) {
    this.saving = true;
    request.subscribe({
      next: () => {
        this.saving = false;
        this.toastr.success('Schedule updated');
        this.loadMatches();
      },
      error: (err) => {
        this.saving = false;
        this.toastr.error(errorText(err, 'The schedule could not be updated.'));
      },
    });
  }
}
