import { Component, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { SessionperformanceService } from '../../service/sessionperformance.service';
import { errorText } from '../../shared/helpers';
import { debounceTime, filter, Subject, Subscription, timeout, TimeoutError } from 'rxjs';

// Such as 2021-arid-0151. Shorter texts are still being typed.
const COMPLETE = /^\d{4}-[a-z]+-\d{3,5}$/i;

@Component({
  selector: 'app-searchbars',
  templateUrl: './searchbars.component.html',
  styleUrl: './searchbars.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SearchbarsComponent implements OnDestroy {
  firstSearchResult: any;
  secondSearchResult: any;
  loading = false;
  errorMessage = '';

  /** Text and search box while the user types. */
  readonly typed = new Subject<[string, number]>();
  private readonly searches: Subscription[];
  private latest: (Subscription | undefined)[] = [];

  constructor(private sessionPerformance: SessionperformanceService) {
    this.searches = [1, 2].map((box) =>
      this.typed
        .pipe(
          filter(([, type]) => type === box),
          debounceTime(400),
          filter(([text]) => COMPLETE.test(text.trim())),
        )
        .subscribe(([text]) => this.searchMyData(text, box)),
    );
  }

  ngOnDestroy(): void {
    [...this.searches, ...this.latest].forEach((s) => s?.unsubscribe());
  }

  searchMyData(searchTerm: string, searchType: number) {
    searchTerm = searchTerm.trim();
    if (!searchTerm) {
      this.errorMessage = 'Please enter a valid registration number';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    // Clear previous results
    if (searchType === 1) this.firstSearchResult = null;
    else this.secondSearchResult = null;

    const searchObservable =
      searchType === 1
        ? this.sessionPerformance.GetUserTeams(searchTerm).pipe(timeout(10000))
        : this.sessionPerformance
            .Getplayerrunsbybymatches(searchTerm)
            .pipe(timeout(10000));

    // An older answer must not replace a newer one.
    this.latest[searchType]?.unsubscribe();
    this.latest[searchType] = searchObservable.subscribe({
      next: (data) => {
        if (searchType === 1) this.firstSearchResult = data;
        else this.secondSearchResult = data;

        this.loading = false;
      },
      error: (err) => {
        if (err instanceof TimeoutError) {
          this.errorMessage =
            'No data found within 10 seconds. Please try again.';
        } else {
          this.errorMessage =
            errorText(err, 'The data could not be loaded.');
        }
        this.loading = false;
      },
    });
  }

  // Returns an array of unique sport names
  getUniqueSports(data: any[]): string[] {
    return Array.from(new Set(data.map((item) => item.SportName)));
  }

  // Returns an array of matches filtered by the given sport
  getMatchesBySport(sportName: string): any[] {
    return (this.secondSearchResult ?? []).filter(
      (item: any) => item.SportName === sportName,
    );
  }

  // Computes the total runs for the given sport (for Cricket)
  getTotalRuns(sportName: string): number {
    return this.getMatchesBySport(sportName).reduce(
      (sum, match) => sum + match.totalRuns,
      0,
    );
  }

  // Computes the total wickets for the given sport (for Cricket)
  getTotalWickets(sportName: string): number {
    return this.getMatchesBySport(sportName).reduce(
      (sum, match) => sum + match.totalWickets,
      0,
    );
  }

  // Computes the total goals for the given sport (for non-Cricket sports)
  getTotalGoals(sportName: string): number {
    return this.getMatchesBySport(sportName).reduce(
      (sum, match) => sum + match.totalGoals,
      0,
    );
  }
}
