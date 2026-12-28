import { Directive, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { MatchEventsService } from '../../service/match-events.service';
import { ScoringService } from '../../service/scoring.service';
import { errorText, serverImage } from '../../shared/helpers';

const REFRESH_MS = 30000;

/** Loads the score and the events of a match and keeps them up to date. */
@Directive()
export abstract class MatchBoard implements OnInit, OnDestroy {
  protected readonly toastr = inject(ToastrService);
  private readonly scoring = inject(ScoringService);
  private readonly eventService = inject(MatchEventsService);

  readonly matchId = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  match: any = {};
  scores: any[] = [];
  events: any[] = [];
  selectedEventType = '';
  selectedImage = '';
  /** Until the score and the events have both been answered once. */
  loading = true;
  failed = false;
  private answered = { score: false, events: false };
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit() {
    this.load(true);
    this.timer = setInterval(() => this.load(false), REFRESH_MS);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }

  /** Errors are only shown the first time, not again on every refresh. */
  private load(showErrors: boolean) {
    const done = (part: 'score' | 'events') => {
      this.answered[part] = true;
      this.loading = !(this.answered.score && this.answered.events);
    };
    const onError = (part: 'score' | 'events') => (err: any) => {
      if (showErrors && part === 'score') this.failed = true;
      done(part);
      if (showErrors) this.toastr.error(errorText(err, 'The match could not be loaded.'));
    };
    this.scoring.matchScores(this.matchId).subscribe({
      next: (res) => {
        this.match = res.Fixture;
        this.scores = res.ScoreDetails;
        this.failed = false;
        done('score');
      },
      error: onError('score'),
    });
    this.eventService.getMatchEvents(this.matchId).subscribe({
      next: (res) => {
        this.events = res as any[];
        done('events');
      },
      error: onError('events'),
    });
  }

  get filteredEvents(): any[] {
    return this.selectedEventType
      ? this.events.filter((event) => event.event_type === this.selectedEventType)
      : this.events;
  }

  protected scoreOf(type: string, field: string, teamId: number): number {
    const score = this.scores.find((detail) => detail.Type === type)?.Score ?? [];
    return score.find((s: any) => s.TeamId === teamId)?.[field] ?? 0;
  }

  eventImage(path: string): string {
    return serverImage(path, 'Resources');
  }
}
