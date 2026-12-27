import { ChangeDetectionStrategy, Component } from '@angular/core';
import { errorText } from '../../../shared/helpers';
import { MatchScoring } from '../match-scoring';

@Component({
  selector: 'app-sc-goalbase',
  templateUrl: './sc-goalbase.component.html',
  styleUrl: './sc-goalbase.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ScGoalbaseComponent extends MatchScoring {
  readonly eventTypes = ['Goal', 'Foul', 'Penalty', 'Save', 'Assist'];
  goals = [0, 0];
  saving = false;
  readonly end = (tieWinnerId?: number) => this.scoring.UpdateGoalBasedWinner(this.fixtureId, tieWinnerId);

  protected override onTeamsLoaded() {
    this.loadScore('Goal-Based Scoring', 'goals', this.goals);
  }

  adjustGoals(index: number, change: number) {
    this.goals[index] = Math.max(0, this.goals[index] + change);
  }

  updateScore(index: number) {
    const team = this.teams[index];
    this.saving = true;
    this.scoring.AddOrUpdateGoalBasedScore(team.teamid, this.goals[index], this.fixtureId).subscribe({
      next: () => {
        this.saving = false;
        this.toastr.success(`Goals of ${team.Tname} saved`);
      },
      error: (err) => {
        this.saving = false;
        this.toastr.error(errorText(err, 'The goals could not be saved.'));
      },
    });
  }
}
