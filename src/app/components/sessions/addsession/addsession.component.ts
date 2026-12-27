import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { EventService } from '../../../service/event.service';
import { errorText } from '../../../shared/helpers';

@Component({
  selector: 'app-addsession',
  templateUrl: './addsession.component.html',
  styleUrl: './addsession.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AddsessionComponent {
  sessionObj = { name: '', start_date: '', end_date: '' };
  saving = false;

  constructor(
    private router: Router,
    private toastr: ToastrService,
    private service: EventService,
  ) {}

  onSessionAddReq() {
    this.saving = true;
    this.service.addSession(this.sessionObj).subscribe({
      next: () => {
        this.toastr.success('Session added');
        this.router.navigate(['/session']);
      },
      error: (err) => {
        this.saving = false;
        this.toastr.warning(errorText(err, 'The session could not be added.'));
      },
    });
  }
}
