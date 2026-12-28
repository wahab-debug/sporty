import { ChangeDetectionStrategy, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CricketspecialService } from '../../../service/cricketspecial.service';
import { errorText } from '../../../shared/helpers';

interface InningsCard {
  name: string;
  total: { runs: number; wickets: number; overs: string } | null;
  batting: any[];
  bowling: any[];
}

@Component({
  selector: 'app-cricketscore',
  templateUrl: './cricketscore.component.html',
  styleUrls: ['./cricketscore.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CricketscoreComponent implements OnInit, OnDestroy {
  @Input() showPerballUpdate = true;
  teams: InningsCard[] = [];
  showGallery = false;
  loading = true;
  failed = false;
  private timer?: ReturnType<typeof setInterval>;

  constructor(
    private cricketService: CricketspecialService,
    private route: ActivatedRoute,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.load(true);
    this.timer = setInterval(() => this.load(false), 30000);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  private load(showErrors: boolean): void {
    const matchId = Number(this.route.snapshot.paramMap.get('id'));
    this.cricketService.getMatchScore(matchId).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.failed = false;
        this.teams = [1, 2].map((n) => ({
          name: res[`team${n}Name`] ?? res.RunwithExtra[`team${n}Total`][0]?.teamName ?? `Team ${n}`,
          total: res.RunwithExtra[`team${n}Total`][0] ?? null,
          batting: res.PlayersScore[`team${n}Score`],
          bowling: res.bowlingStats[`team${n}Stats`],
        }));
      },
      error: (err) => {
        this.loading = false;
        if (showErrors) this.failed = true;
        if (showErrors) this.toastr.error(errorText(err, 'The score could not be loaded.'));
      },
    });
  }
}
