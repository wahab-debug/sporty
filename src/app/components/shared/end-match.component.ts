import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Observable } from 'rxjs';
import { errorText, TeamRef } from '../../shared/helpers';

/** Button that ends a match and, when a knock-out match is level, asks who won the tie-break. */
@Component({
  selector: 'app-end-match',
  template: `
    @if (tied) {
      <div class="alert alert-warning">
        <p class="fw-bold">The scores are level. Which team won the tie-break?</p>
        @for (team of teams; track team.teamid) {
          <button type="button" class="btn btn-primary m-1" [disabled]="busy" (click)="send(team.teamid)">
            {{ team.Tname }}
          </button>
        }
        <button type="button" class="btn btn-outline-secondary m-1" [disabled]="busy" (click)="tied = false">
          Keep playing
        </button>
      </div>
    } @else {
      <button type="button" class="btn btn-danger btn-lg" [disabled]="busy || teams.length < 2" (click)="ask()">
        {{ busy ? 'Ending match...' : 'End Match' }}
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EndMatchComponent {
  @Input({ required: true }) teams: TeamRef[] = [];
  @Input({ required: true }) end!: (tieWinnerId?: number) => Observable<unknown>;
  @Output() ended = new EventEmitter<void>();

  tied = false;
  busy = false;

  constructor(private toastr: ToastrService) {}

  ask() {
    if (confirm('Scores cannot be changed after the match ends. End the match?')) this.send();
  }

  send(tieWinnerId?: number) {
    this.busy = true;
    this.end(tieWinnerId).subscribe({
      next: () => {
        this.toastr.success('Match ended');
        this.ended.emit();
      },
      error: (err) => {
        this.busy = false;
        this.tied = !!err.error?.needsTieBreak;
        if (!this.tied) this.toastr.error(errorText(err, 'The match could not be ended.'));
      },
    });
  }
}
