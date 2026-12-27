import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { EventService } from '../../service/event.service';
import { SessionperformanceService } from '../../service/sessionperformance.service';
import { errorText } from '../../shared/helpers';

interface SessionSummary {
  finalList: any[];
  topScorer: any[];
  bestPlaye: any[];
  wicketTaker: any[];
  goalScoere: any[];
}

@Component({
  selector: 'app-sessionsummary',
  templateUrl: './sessionsummary.component.html',
  styleUrl: './sessionsummary.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SessionsummaryComponent implements OnInit {
  sessionSummary: SessionSummary | null = null;
  errorMessage = '';
  selectedSession: number | null = null;
  sessionList: any[] = [];

  constructor(
    private sessionPerformance: SessionperformanceService,
    private eventService: EventService,
  ) {}

  ngOnInit(): void {
    this.eventService.getAllSession().subscribe({
      next: (res) => {
        this.sessionList = res as any[];
        if (this.sessionList.length === 0) {
          this.errorMessage = 'There is no session yet.';
          return;
        }
        this.selectedSession = this.sessionList[0].id; // the newest session comes first
        this.loadSummary();
      },
      error: (err) => (this.errorMessage = errorText(err, 'The sessions could not be loaded.')),
    });
  }

  loadSummary() {
    this.errorMessage = '';
    this.sessionPerformance.sessionGistforAdmin(this.selectedSession!).subscribe({
      next: (data) => (this.sessionSummary = data as SessionSummary),
      error: (err) => (this.errorMessage = errorText(err, 'The session summary could not be loaded.')),
    });
  }
}
