import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { EventService } from '../../service/event.service';
import { ScoringService } from '../../service/scoring.service';
import { errorText, resultText } from '../../shared/helpers';

@Component({
  selector: 'app-scoreboard',
  templateUrl: './scoreboard.component.html',
  styleUrl: './scoreboard.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ScoreboardComponent implements OnInit, OnDestroy {
  sport = '';
  sportType = '';
  result = '';
  error = '';
  private timer?: ReturnType<typeof setInterval>;

  constructor(
    private route: ActivatedRoute,
    private scoringService: ScoringService,
    private eventService: EventService,
  ) {}

  ngOnInit() {
    const matchId = Number(this.route.snapshot.paramMap.get('id'));
    this.sport = this.route.snapshot.paramMap.get('game') ?? '';
    this.eventService.getSportType(matchId).subscribe({
      next: (type) => (this.sportType = type as string),
      error: (err) => (this.error = errorText(err, 'The match could not be loaded.')),
    });
    this.loadResult(matchId);
    this.timer = setInterval(() => this.loadResult(matchId), 30000);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }

  private loadResult(matchId: number) {
    this.scoringService.matchScores(matchId).subscribe({
      next: ({ Fixture: match }) =>
        (this.result = resultText(match.winner, match.team1_id, match.Team1Name, match.Team2Name)),
      error: () => {}, // the message above or the previous result stays on screen
    });
  }
}
