import { ChangeDetectionStrategy, Component } from '@angular/core';
import { errorText } from '../../../shared/helpers';
import { MatchScoring } from '../match-scoring';

@Component({
  selector: 'app-sc-pointbase',
  templateUrl: './sc-pointbase.component.html',
  styleUrl: './sc-pointbase.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ScPointbaseComponent extends MatchScoring {
  readonly eventTypes = ['Point Scored', 'Ace Serve', 'Smash', 'Defensive Save', 'Foul'];
  setsWon = [0, 0];
  saving = false;
  readonly end = (tieWinnerId?: number) => this.scoring.UpdatePointBasedWinner(this.fixtureId, tieWinnerId);

  protected override onTeamsLoaded() {
    this.loadScore('Point-Based Scoring', 'setsWon', this.setsWon);
  }

  updateScore(index: number) {
    const team = this.teams[index];
    this.saving = true;
    this.scoring.AddOrUpdatePointBasedScore(team.teamid, this.setsWon[index], this.fixtureId).subscribe({
      next: () => {
        this.saving = false;
        this.toastr.success(`Sets of ${team.Tname} saved`);
      },
      error: (err) => {
        this.saving = false;
        this.toastr.error(errorText(err, 'The sets could not be saved.'));
      },
    });
  }
}
