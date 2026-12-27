import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { EventService } from '../../../service/event.service';
import { SportruleService } from '../../../service/sportrule.service';
import { errorText } from '../../../shared/helpers';

@Component({
  selector: 'app-instructionsall',
  templateUrl: './instructionsall.component.html',
  styleUrl: './instructionsall.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class InstructionsallComponent implements OnInit {
  selectedSportId: number | null = null;
  sports: any[] = [];
  rule = '';

  constructor(
    private gameService: EventService,
    private toastr: ToastrService,
    private ruleService: SportruleService,
  ) {}

  ngOnInit(): void {
    this.gameService.getAllSports().subscribe({
      next: (res) => (this.sports = res as any[]),
      error: (err) => this.toastr.error(errorText(err, 'The sports could not be loaded.')),
    });
  }

  onSelect() {
    this.rule = '';
    this.ruleService.viewRules(this.selectedSportId).subscribe({
      // The server answers with a text when the sport has no rules yet.
      next: (res: any) => (this.rule = res?.rule_of_game ?? ''),
      error: (err) => this.toastr.warning(errorText(err, 'The rules could not be loaded.')),
    });
  }
}
