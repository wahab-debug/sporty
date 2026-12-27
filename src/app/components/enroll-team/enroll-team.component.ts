import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../service/auth.service';
import { EventService } from '../../service/event.service';
import { PlayerService } from '../../service/player.service';
import { TeamService } from '../../service/team.service';
import { errorText, readAsDataUrl } from '../../shared/helpers';
import { LOGO_SIZE, preparePicture } from '../../shared/picture';
import { enrolmentProblem, suggestTeamType, TEAM_SIZES, TeamType } from './team-size';

@Component({
  selector: 'app-enroll-team',
  templateUrl: './enroll-team.component.html',
  styleUrl: './enroll-team.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EnrollTeamComponent implements OnInit {
  readonly disciplines = ['BCS', 'BIT', 'BSCS', 'BSCS(AI)', 'BSSE'];
  readonly semesters = [1, 2, 3, 4, 5, 6, 7, 8];
  readonly sections = ['A', 'B', 'C', 'D', 'E', 'F'];
  readonly teamTypes = Object.entries(TEAM_SIZES).map(([value, size]) => ({ value, label: size.label }));

  team = {
    Tname: '',
    discipline: '',
    semester: '',
    section: '',
    sport_id: null as number | null,
    image_path: '',
    teamType: 'TeamUser' as TeamType,
  };
  teamId: number | null = null; // set once the server has saved the team
  sports: any[] = [];
  players: { name: string; reg_no: string }[] = [];
  selected = new Map<string, string>(); // registration number -> name
  step: 'team' | 'players' = 'team';
  saving = false;
  private gender = '';
  private readonly captain = inject(AuthService).registrationNo;

  constructor(
    private playerService: PlayerService,
    private teamService: TeamService,
    private userService: AuthService,
    private toastr: ToastrService,
    private eventService: EventService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.eventService.getSportBySession().subscribe({
      next: (res) => (this.sports = res as any[]),
      error: (err) => this.toastr.error(errorText(err, 'The sports could not be loaded.')),
    });
    this.userService.HandleUser().subscribe({
      next: (res) => (this.gender = res[0] ?? ''),
      error: (err) => this.toastr.error(errorText(err)),
    });
    // "Add players" on the My Teams page comes here with a team that already exists.
    const existing = Number(this.route.snapshot.queryParamMap.get('teamid'));
    if (existing) {
      this.teamId = existing;
      this.step = 'players';
    }
  }

  get size() {
    return TEAM_SIZES[this.team.teamType];
  }

  get classChosen(): boolean {
    return !!this.team.discipline && !!this.team.semester && !!this.team.section;
  }

  get selectedNames(): string {
    return [...this.selected.values()].join(', ');
  }

  get isSelectionValid(): boolean {
    return this.selected.size >= this.size.min && this.selected.size <= this.size.max;
  }

  onSportChange(): void {
    const sport = this.sports.find((s) => s.id === this.team.sport_id);
    if (sport) this.team.teamType = suggestTeamType(sport.game, sport.scoring_type);
  }

  async onLogo(input: HTMLInputElement) {
    const file = input.files?.[0];
    this.team.image_path = '';
    if (!file) return;
    this.saving = true; // nothing can be sent before the picture is ready
    try {
      this.team.image_path = await readAsDataUrl(await preparePicture(file, 2, LOGO_SIZE));
    } catch (err) {
      this.toastr.warning((err as Error).message);
      input.value = '';
    } finally {
      this.saving = false;
    }
  }

  next() {
    if (this.team.teamType === 'SingleUser') this.saveTeam();
    else {
      this.step = 'players';
      this.loadPlayers();
    }
  }

  loadPlayers(): void {
    const { discipline, semester, section } = this.team;
    if (!discipline || !semester || !section) return;
    this.playerService.getStudentofSem(discipline, semester, section, this.gender).subscribe({
      next: (res) => (this.players = res.filter((p) => p.reg_no.toLowerCase() !== this.captain.toLowerCase())),
      error: (err) => this.toastr.error(errorText(err, 'The students could not be loaded.')),
    });
  }

  toggle(player: { name: string; reg_no: string }) {
    if (!this.selected.delete(player.reg_no)) this.selected.set(player.reg_no, player.name);
  }

  /** Saves the team first and then its players. After a problem with the players only that part is repeated. */
  complete(): void {
    if (this.teamId) this.savePlayers();
    else this.saveTeam();
  }

  private saveTeam() {
    const { Tname, discipline, semester, section, sport_id, image_path, teamType } = this.team;
    this.saving = true;
    this.teamService
      .postTeam({ Tname, className: discipline + semester + section, sport_id, image_path, teamType })
      .subscribe({
        next: (res: any) => {
          this.teamId = res.teamid;
          if (teamType === 'SingleUser') this.finish();
          else this.savePlayers();
        },
        error: (err) => {
          this.saving = false;
          this.toastr.error(enrolmentProblem(err.error?.errorcode) || errorText(err, 'The team could not be saved.'));
        },
      });
  }

  private savePlayers() {
    this.saving = true;
    this.playerService.addPlayersinTeam([...this.selected.keys(), this.captain], this.teamId!).subscribe({
      next: () => this.finish(),
      error: (err) => {
        this.saving = false;
        this.toastr.error(errorText(err, 'The players could not be saved.'));
      },
    });
  }

  private finish(): void {
    this.toastr.success('Registration complete. The event manager still has to approve the team.');
    this.router.navigate(['/my-team']);
  }
}
