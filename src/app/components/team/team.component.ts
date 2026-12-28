import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../service/auth.service';
import { TeamService } from '../../service/team.service';
import { errorText } from '../../shared/helpers';

@Component({
  selector: 'app-team',
  templateUrl: './team.component.html',
  styleUrl: './team.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TeamComponent implements OnInit {
  teamList: any[] = [];
  gameName = '';
  error = '';
  loading = true;

  constructor(
    private service: TeamService,
    private toastr: ToastrService,
    private userService: AuthService,
  ) {}

  ngOnInit(): void {
    this.service.AllTeamsByEM().subscribe({
      next: (res) => {
        this.loading = false;
        this.teamList = res as any[];
      },
      error: (err) => {
        this.loading = false;
        this.error = errorText(err, 'The teams could not be loaded.');
      },
    });
    this.userService.getEmSport().subscribe({
      next: (sport) => (this.gameName = sport),
      error: () => {}, // reported by the request above
    });
  }

  /** The team counts as approved at once and goes back if the server refuses. */
  approve(team: any) {
    const before = team.status;
    team.status = 1;
    this.service.ApproveTeamById(team.teamid).subscribe({
      next: () => this.toastr.success(`${team.Tname} approved`),
      error: (err) => {
        team.status = before;
        this.toastr.error(errorText(err, 'The team could not be approved.'));
      },
    });
  }
}
