import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { EventService } from '../../../../service/event.service';
import { errorText } from '../../../../shared/helpers';

@Component({
  selector: 'app-addsport',
  templateUrl: './addsport.component.html',
  styleUrl: './addsport.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AddsportComponent {
  gameObj = { game: '', game_type: '', scoring_type: '' };
  saving = false;

  constructor(
    private router: Router,
    private toastr: ToastrService,
    private service: EventService,
  ) {}

  onClicking() {
    this.saving = true;
    this.service.addGameToSports(this.gameObj).subscribe({
      next: () => {
        this.toastr.success('Sport added');
        this.router.navigate(['/appgames']);
      },
      error: (err) => {
        this.saving = false;
        this.toastr.warning(errorText(err, 'The sport could not be added.'));
      },
    });
  }
}
