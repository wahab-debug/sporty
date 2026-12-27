import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TeamService } from '../../../service/team.service';
import { errorText, readAsDataUrl } from '../../../shared/helpers';
import { LOGO_SIZE, preparePicture } from '../../../shared/picture';

@Component({
  selector: 'app-edit-team',
  templateUrl: './edit-team.component.html',
  styleUrl: './edit-team.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditTeamComponent implements OnInit {
  team: any = null;
  saving = false;

  constructor(
    private route: ActivatedRoute,
    private toastr: ToastrService,
    private service: TeamService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.service.getByTeamId(this.route.snapshot.paramMap.get('teamid')).subscribe({
      next: (res: any) => {
        this.team = res[0] ?? null;
        if (!this.team) this.toastr.error('Team not found.');
      },
      error: (err) => this.toastr.error(errorText(err, 'The team could not be loaded.')),
    });
  }

  async onLogo(input: HTMLInputElement) {
    const file = input.files?.[0];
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

  onSubmit() {
    this.saving = true;
    this.service.updateTeam(this.team.teamid, this.team).subscribe({
      next: () => {
        this.toastr.success('Team updated');
        this.router.navigate(['/teams']);
      },
      error: (err) => {
        this.saving = false;
        this.toastr.warning(errorText(err, 'The team could not be updated.'));
      },
    });
  }
}
