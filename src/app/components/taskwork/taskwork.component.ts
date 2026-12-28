import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { map, of, Subscription, switchMap } from 'rxjs';
import { CricketspecialService } from '../../service/cricketspecial.service';
import { EventService } from '../../service/event.service';
import { ScheduleService } from '../../service/schedule.service';
import { errorText } from '../../shared/helpers';

/** Pictures of a cricket match in the current session, by time, match and kind of ball. */
@Component({
  selector: 'app-taskwork',
  templateUrl: './taskwork.component.html',
  styleUrl: './taskwork.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskworkComponent implements OnInit {
  matches: any[] = [];
  selectedTime = '';
  selectedMatch: number | null = null;
  selectedEventType = '';
  deliveries: any[] = [];
  private request?: Subscription;
  loading = true;
  failed = false;
  loadingPictures = false;

  constructor(
    private eventService: EventService,
    private scheduleService: ScheduleService,
    private toastr: ToastrService,
    private cricketService: CricketspecialService,
  ) {}

  ngOnInit() {
    this.eventService
      .getSportBySession()
      .pipe(
        map((games) => (games as any[]).find((game) => game.scoring_type === 'Cricket')),
        switchMap((cricket) =>
          cricket ? this.scheduleService.getMatchesbySessionSport(cricket.sessionsportid) : of([]),
        ),
      )
      .subscribe({
        next: (matches) => {
          this.loading = false;
          this.matches = matches.filter((match) => match.team1_id && match.team2_id);
        },
        error: (err) => {
          this.loading = false;
          this.failed = true;
          this.toastr.error(errorText(err, 'The matches could not be loaded.'));
        },
      });
  }

  get times(): string[] {
    return [...new Set(this.matches.map((match) => match.matchDate as string).filter(Boolean))];
  }

  get matchesAtTime(): any[] {
    return this.selectedTime ? this.matches.filter((match) => match.matchDate === this.selectedTime) : this.matches;
  }

  onTimeChange() {
    this.selectedMatch = null;
    this.loadPictures();
  }

  loadPictures() {
    this.deliveries = [];
    this.request?.unsubscribe(); // an older answer must not replace a newer one
    this.loadingPictures = !!this.selectedMatch;
    if (!this.selectedMatch) return;
    this.request = this.cricketService.GetImagePath(this.selectedMatch).subscribe({
      next: (data: any) => {
        this.loadingPictures = false;
        this.deliveries = data.Deliveryimages;
      },
      error: (err) => {
        this.loadingPictures = false;
        this.toastr.error(errorText(err, 'The pictures could not be loaded.'));
      },
    });
  }

  get filteredDeliveries(): any[] {
    const type = this.selectedEventType;
    return type ? this.deliveries.filter((d) => d.score === type || d.wicket === type) : this.deliveries;
  }
}
