import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../service/auth.service';
import { EventService } from '../../../service/event.service';
import { errorText } from '../../../shared/helpers';

const emptyOffer = () => ({
  sports_id: null as number | null,
  managed_by: null as number | null,
  no_of_teams: null as number | null,
});

@Component({
  selector: 'app-offergames',
  templateUrl: './offergames.component.html',
  styleUrl: './offergames.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class OffergamesComponent implements OnInit {
  sports: any[] = [];
  managers: any[] = [];
  offer = emptyOffer();
  saving = false;

  constructor(
    private toastr: ToastrService,
    private service: EventService,
    private user: AuthService,
  ) {}

  ngOnInit(): void {
    this.service.getAllSports().subscribe({
      next: (res) => (this.sports = res as any[]),
      error: (err) => this.toastr.error(errorText(err, 'The sports could not be loaded.')),
    });
    this.user.getAllUsers().subscribe({
      next: (res) => (this.managers = (res as any[]).filter((u) => u.role === 'Mod')),
      error: (err) => this.toastr.error(errorText(err, 'The managers could not be loaded.')),
    });
  }

  onSubmit() {
    this.saving = true;
    this.service.addSportinCurrentSession(this.offer).subscribe({
      next: () => {
        this.saving = false;
        this.offer = emptyOffer();
        this.toastr.success('The sport is now offered in the current session');
      },
      error: (err) => {
        this.saving = false;
        this.toastr.warning(errorText(err, 'The sport could not be offered.'));
      },
    });
  }
}
