import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Backup, BackupService } from '../../service/backup.service';
import { errorText } from '../../shared/helpers';

@Component({
  selector: 'app-backups',
  templateUrl: './backups.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BackupsComponent implements OnInit {
  backups: Backup[] = [];
  loading = true;
  failed = false;
  creating = false;

  constructor(
    readonly service: BackupService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load() {
    this.service.list().subscribe({
      next: (backups) => {
        this.loading = false;
        this.failed = false;
        this.backups = backups;
      },
      error: (err) => {
        this.loading = false;
        this.failed = true;
        this.toastr.error(errorText(err, 'The backups could not be loaded.'));
      },
    });
  }

  create() {
    this.creating = true;
    this.service.create().subscribe({
      next: () => {
        this.creating = false;
        this.toastr.success('Backup created');
        this.load();
      },
      error: (err) => {
        this.creating = false;
        this.toastr.error(errorText(err, 'The backup could not be created.'));
      },
    });
  }
}
