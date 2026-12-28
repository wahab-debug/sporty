import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { EventService } from '../../../../service/event.service';
import { errorText } from '../../../../shared/helpers';

@Component({
  selector: 'app-games',
  templateUrl: './games.component.html',
  styleUrl: './games.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GamesComponent implements OnInit {
  eventlist: any[] = [];
  loading = true;
  failed = false;

  constructor(
    private service: EventService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.service.getAllSports().subscribe({
      next: (res) => {
        this.loading = false;
        this.eventlist = res as any[];
      },
      error: (err) => {
        this.loading = false;
        this.failed = true;
        this.toastr.error(errorText(err, 'The games could not be loaded.'));
      },
    });
  }
}
