import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../service/auth.service';
import { EventService } from '../../../service/event.service';
import { ScheduleService } from '../../../service/schedule.service';
import { TeamService } from '../../../service/team.service';
import { errorText } from '../../../shared/helpers';
import { knockoutRounds, MATCH_TYPES } from '../bracket';

@Component({
  selector: 'app-create-schedule',
  templateUrl: './create-schedule.component.html',
  styleUrl: './create-schedule.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateScheduleComponent implements OnInit {
  readonly matchTypes = MATCH_TYPES;
  sport = '';
  sessionSportId: number | null = null;
  teamList: any[] = [];
  matches: any[] = [];
  autoVenue = '';
  autoStart = '';
  saving = false;
  error = '';

  constructor(
    private teamService: TeamService,
    private toastr: ToastrService,
    private router: Router,
    private scheduleService: ScheduleService,
    private authService: AuthService,
    private eventService: EventService,
  ) {}

  ngOnInit(): void {
    forkJoin({
      sport: this.authService.getEmSport(),
      games: this.eventService.getSportBySession(),
      teams: this.teamService.AllTeamsByEM(),
      allowed: this.teamService.allowedTeams(),
    }).subscribe({
      next: ({ sport, games, teams, allowed }) => {
        this.sport = sport;
        this.sessionSportId = (games as any[]).find((game) => game.game === sport)?.sessionsportid ?? null;
        this.teamList = (teams as any[]).filter((team) => team.status === 1);
        knockoutRounds(allowed as number).forEach((round) => this.addMatch(round));
        if (this.matches.length === 0) this.addMatch('league');
      },
      error: (err) => (this.error = errorText(err, 'The teams could not be loaded.')),
    });
  }

  addMatch(matchType = 'league') {
    this.matches.push({ team1_id: null, team2_id: null, matchDate: '', venue: '', match_type: matchType });
  }

  removeMatch(index: number) {
    this.matches.splice(index, 1);
  }

  createAutomatically() {
    if (!this.sessionSportId || !this.autoVenue.trim() || !this.autoStart) {
      this.toastr.warning('Enter the venue and the time of the first match.');
      return;
    }
    this.send(this.scheduleService.autoCreate(this.sessionSportId, this.autoVenue.trim(), this.autoStart));
  }

  save() {
    if (this.matches.some((match) => !match.matchDate || !match.venue.trim())) {
      this.toastr.warning('Date and venue are required for each match.');
      return;
    }
    if (this.matches.some((match) => match.team1_id && match.team1_id === match.team2_id)) {
      this.toastr.warning('A team cannot play against itself.');
      return;
    }
    this.send(this.scheduleService.setSchedule(this.matches));
  }

  private send(request: ReturnType<ScheduleService['setSchedule']>) {
    this.saving = true;
    request.subscribe({
      next: () => {
        this.toastr.success('Schedule created');
        this.router.navigate(['/schedules', this.sessionSportId]);
      },
      error: (err) => {
        this.saving = false;
        this.toastr.error(errorText(err, 'The schedule could not be saved.'));
      },
    });
  }
}
