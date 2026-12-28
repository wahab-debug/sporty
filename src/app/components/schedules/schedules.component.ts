import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { debounceTime, Subject, Subscription } from 'rxjs';
import { AuthService } from '../../service/auth.service';
import { NotificationService } from '../../service/notification.service';
import { ScheduleService } from '../../service/schedule.service';
import { errorText, resultText } from '../../shared/helpers';

@Component({
  selector: 'app-schedules',
  templateUrl: './schedules.component.html',
  styleUrl: './schedules.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SchedulesComponent implements OnInit, OnDestroy {
  readonly resultText = resultText;
  readonly isLoggedIn: boolean;
  readonly isManager: boolean;

  loading = true;
  failed = false;
  searchQuery = '';
  readonly search = new Subject<string>();
  private searching?: Subscription;
  sortOrder: 'asc' | 'desc' = 'asc';
  filteredSchedules: any[] = [];
  private schedules: any[] = [];
  private followed = new Set<number>();
  private saving = new Set<number>();

  constructor(
    private route: ActivatedRoute,
    private toastr: ToastrService,
    private service: ScheduleService,
    authService: AuthService,
    private notificationService: NotificationService,
  ) {
    this.isLoggedIn = authService.isLoggedIn();
    this.isManager = authService.getUserRole() === 'Mod';
  }

  ngOnInit(): void {
    this.searching = this.search.pipe(debounceTime(200)).subscribe(() => this.filterSchedules());
    this.route.paramMap.subscribe((params) => {
      this.loading = true;
      this.failed = false;
      this.service.getMatchesbySessionSport(params.get('game') ?? '').subscribe({
        next: (matches) => {
          this.schedules = matches.map((match, i) => ({ ...match, number: i + 1 }));
          this.loading = false;
          this.filterSchedules();
        },
        error: (err) => {
          this.loading = false;
          this.failed = true;
          this.toastr.warning(errorText(err, 'The schedule could not be loaded.'));
        },
      });
    });
    if (this.isLoggedIn) {
      this.notificationService.followedMatches().subscribe({
        next: (list) => (this.followed = new Set(list)),
        error: (err) => this.toastr.warning(errorText(err, 'Followed matches could not be loaded.')),
      });
    }
  }

  ngOnDestroy(): void {
    this.searching?.unsubscribe();
  }

  filterSchedules() {
    const query = this.searchQuery.trim().toLowerCase();
    const direction = this.sortOrder === 'asc' ? 1 : -1;
    this.filteredSchedules = this.schedules
      .filter((match) =>
        [match.team1_name, match.team2_name, match.match_type, match.venue].some((text) =>
          (text ?? '').toLowerCase().includes(query),
        ),
      )
      .sort((a, b) => direction * (new Date(a.matchDate).getTime() - new Date(b.matchDate).getTime()));
  }

  sortSchedules(order: 'asc' | 'desc') {
    this.sortOrder = order;
    this.filterSchedules();
  }

  canScore(match: any): boolean {
    return this.isManager && !!match.team1_id && !!match.team2_id && !match.winner_id;
  }

  isFollowed(fixtureId: number): boolean {
    return this.followed.has(fixtureId);
  }

  /** The heart changes at once and goes back if the server refuses. */
  toggleFollow(fixtureId: number): void {
    if (this.saving.has(fixtureId)) return;
    const wasFollowed = this.isFollowed(fixtureId);
    this.saving.add(fixtureId);
    this.setFollowed(fixtureId, !wasFollowed);
    const request = wasFollowed
      ? this.notificationService.removeNotification(fixtureId)
      : this.notificationService.addNotification(fixtureId);
    request.subscribe({
      next: (message) => {
        this.saving.delete(fixtureId);
        this.toastr.success(message);
      },
      error: (err) => {
        this.saving.delete(fixtureId);
        this.setFollowed(fixtureId, wasFollowed);
        this.toastr.error(errorText(err));
      },
    });
  }

  private setFollowed(fixtureId: number, followed: boolean) {
    if (followed) this.followed.add(fixtureId);
    else this.followed.delete(fixtureId);
  }
}
