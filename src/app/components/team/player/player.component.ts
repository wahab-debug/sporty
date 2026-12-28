import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { PlayerService } from '../../../service/player.service';
import { errorText } from '../../../shared/helpers';

@Component({
  selector: 'app-player',
  templateUrl: './player.component.html',
  styleUrl: './player.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PlayerComponent implements OnInit {
  playerList: any[] = [];
  loading = true;
  failed = false;

  constructor(
    private service: PlayerService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.service.getTeamPlayers(this.route.snapshot.paramMap.get('teamid') ?? '').subscribe({
      next: (res) => {
        this.loading = false;
        this.playerList = res;
      },
      error: (err) => {
        this.loading = false;
        this.failed = true;
        this.toastr.warning(errorText(err, 'The players could not be loaded.'));
      },
    });
  }
}
