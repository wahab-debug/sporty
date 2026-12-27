import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatchBoard } from '../match-board';

@Component({
  selector: 'app-pointbasescore',
  templateUrl: './pointbasescore.component.html',
  styleUrl: './pointbasescore.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PointbasescoreComponent extends MatchBoard {
  readonly eventTypes = ['Point Scored', 'Ace Serve', 'Smash', 'Defensive Save', 'Foul'];

  getSetsWon(teamId: number): number {
    return this.scoreOf('Point-Based Scoring', 'setsWon', teamId);
  }

  getEventIconClass(eventType: string): string {
    const icons: Record<string, string> = {
      'Point Scored': 'icon-trophy',
      'Ace Serve': 'icon-lightning',
      Smash: 'icon-fire',
      'Defensive Save': 'icon-shield',
      Foul: 'icon-warning',
    };
    return icons[eventType] ?? 'icon-default';
  }
}
