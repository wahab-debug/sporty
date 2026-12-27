import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { SportruleService } from '../../../service/sportrule.service';
import { errorText } from '../../../shared/helpers';

@Component({
  selector: 'app-game-rules-mod',
  templateUrl: './game-rules-mod.component.html',
  styleUrl: './game-rules-mod.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GameRulesModComponent implements OnInit {
  rule: { sport: string; rule_of_game: string } | null = null;
  message = 'Loading...';

  constructor(private rulesService: SportruleService) {}

  ngOnInit() {
    this.rulesService.viewRulesPerEM().subscribe({
      next: (res) => {
        this.rule = (res as any[])[0] ?? null;
        this.message = 'No rules have been written for your sport yet.';
      },
      error: (err) => (this.message = errorText(err, 'The rules could not be loaded.')),
    });
  }
}
