import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { EventService } from '../../../service/event.service';
import { errorText } from '../../../shared/helpers';

@Component({
  selector: 'app-sports',
  templateUrl: './sports.component.html',
  styleUrl: './sports.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SportsComponent implements OnInit {
  eventlist: any[] = [];
  sessionList: any[] = [];
  selectedSession: number | null = null;
  loading = true;
  failed = false;
  private request?: Subscription;

  constructor(
    private service: EventService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.service.getAllSession().subscribe({
      next: (res) => {
        this.sessionList = res as any[];
        // The newest session comes first and is the current one.
        this.selectedSession = this.sessionList[0]?.id ?? null;
        this.loadGames();
      },
      error: (err) => this.showError(err),
    });
  }

  loadGames() {
    if (!this.selectedSession) {
      this.loading = false;
      return;
    }
    this.loading = true;
    this.failed = false;
    this.eventlist = [];
    this.request?.unsubscribe(); // an older answer must not replace a newer one
    this.request = this.service.gamesBySessionID(this.selectedSession).subscribe({
      next: (res) => {
        this.loading = false;
        this.eventlist = res as any[];
      },
      error: (err) => this.showError(err),
    });
  }

  private showError(err: any) {
    this.loading = false;
    this.failed = true;
    this.toastr.error(errorText(err, 'The games could not be loaded.'));
  }
}
