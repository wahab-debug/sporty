import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatchBoard } from '../match-board';

@Component({
  selector: 'app-goalbasescore',
  templateUrl: './goalbasescore.component.html',
  // The timeline and picture styles are the same as on the point scoreboard.
  styleUrls: ['../pointbasescore/pointbasescore.component.css', './goalbasescore.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GoalbasescoreComponent extends MatchBoard {
  readonly eventTypes = ['Goal', 'Foul', 'Save', 'Penalty', 'Assist'];

  getGoals(teamId: number): number {
    return this.scoreOf('Goal-Based Scoring', 'goals', teamId);
  }

  getEventIconClass(eventType: string): string {
    const icons: Record<string, string> = { Goal: 'icon-goal', Foul: 'icon-foul', Save: 'icon-save' };
    return icons[eventType] ?? 'icon-default';
  }
}
