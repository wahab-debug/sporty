import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { concatMap } from 'rxjs';
import { EventService } from '../../service/event.service';
import { ScheduleService } from '../../service/schedule.service';
import { errorText } from '../../shared/helpers';

@Component({
  selector: 'app-scoring',
  templateUrl: './scoring.component.html',
  styleUrl: './scoring.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ScoringComponent implements OnInit {
  sport = '';
  sportType = '';
  error = '';

  constructor(
    private route: ActivatedRoute,
    private eventService: EventService,
    private scheduleService: ScheduleService,
  ) {}

  ngOnInit() {
    const matchId = Number(this.route.snapshot.paramMap.get('id'));
    this.sport = this.route.snapshot.paramMap.get('game') ?? '';
    // The scoring form only appears when the server has accepted the start of the match.
    this.scheduleService
      .startMatch(matchId)
      .pipe(concatMap(() => this.eventService.getSportType(matchId)))
      .subscribe({
        next: (type) => (this.sportType = type as string),
        error: (err) => (this.error = errorText(err, 'The match could not be started.')),
      });
  }
}
