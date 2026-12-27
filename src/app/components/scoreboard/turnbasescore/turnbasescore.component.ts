import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatchBoard } from '../match-board';

@Component({
  selector: 'app-turnbasescore',
  templateUrl: './turnbasescore.component.html',
  styleUrl: './turnbasescore.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TurnbasescoreComponent extends MatchBoard {
  readonly eventTypes = ['Strategic Move', 'Counterplay', 'Special Action', 'Time Out'];

  get winnerName(): string {
    if (!(this.match.winner > 0)) return '';
    return this.match.winner === this.match.team1_id ? this.match.Team1Name : this.match.Team2Name;
  }

  getEventIcon(eventType: string): string {
    const icons: Record<string, string> = {
      'Strategic Move': 'tb-icon-move',
      Counterplay: 'tb-icon-capture',
      'Special Action': 'tb-icon-special',
    };
    return icons[eventType] ?? 'tb-icon-default';
  }
}
