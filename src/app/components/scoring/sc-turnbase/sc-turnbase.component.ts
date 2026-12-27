import { ChangeDetectionStrategy, Component } from '@angular/core';
import { errorText } from '../../../shared/helpers';
import { MatchScoring } from '../match-scoring';

@Component({
  selector: 'app-sc-turnbase',
  templateUrl: './sc-turnbase.component.html',
  styleUrl: './sc-turnbase.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ScTurnbaseComponent extends MatchScoring {
  readonly eventTypes = ['Strategic Move', 'Counterplay', 'Special Action', 'Time Out'];
  winnerId: number | null = null;
  ending = false;

  endMatch() {
    const winner = this.teams.find((team) => team.teamid === this.winnerId);
    if (!winner || !confirm(`End the match with ${winner.Tname} as the winner? This cannot be changed.`)) return;
    this.ending = true;
    this.scoring.UpdateTurnBasedWinner(this.fixtureId, winner.teamid).subscribe({
      next: () => {
        this.toastr.success('Match ended');
        this.showResult();
      },
      error: (err) => {
        this.ending = false;
        this.toastr.error(errorText(err, 'The match could not be ended.'));
      },
    });
  }
}
