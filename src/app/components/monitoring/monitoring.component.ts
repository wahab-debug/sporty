import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { MonitorService, ServerReport } from '../../service/monitor.service';
import { errorText } from '../../shared/helpers';

@Component({
  selector: 'app-monitoring',
  templateUrl: './monitoring.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MonitoringComponent implements OnInit, OnDestroy {
  readonly periods = [
    { hours: 1, label: 'Last hour' },
    { hours: 24, label: 'Last 24 hours' },
    { hours: 168, label: 'Last 7 days' },
  ];
  /** Slower than this is marked, in milliseconds. */
  readonly slow = 1000;
  /** Rows of the table until all are asked for. */
  readonly shown = 10;
  showAll = false;
  hours = 24;
  report?: ServerReport;
  loading = true;
  private request?: Subscription;

  constructor(
    private service: MonitorService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
  }

  load() {
    // An earlier answer must not replace the period chosen last.
    this.request?.unsubscribe();
    this.loading = true;
    this.request = this.service.summary(this.hours).subscribe({
      next: (report) => {
        this.loading = false;
        this.report = report;
      },
      error: (err) => {
        this.loading = false;
        this.report = undefined;
        this.toastr.error(errorText(err, 'The report could not be loaded.'));
      },
    });
  }
}
