import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { EventService } from '../../service/event.service';
import { errorText } from '../../shared/helpers';

@Component({
  selector: 'app-sessions',
  templateUrl: './sessions.component.html',
  styleUrl: './sessions.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SessionsComponent implements OnInit {
  eventlist: any[] = [];

  constructor(
    private service: EventService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.service.getAllSession().subscribe({
      next: (res) => (this.eventlist = res as any[]),
      error: (err) => this.toastr.error(errorText(err, 'The sessions could not be loaded.')),
    });
  }
}
