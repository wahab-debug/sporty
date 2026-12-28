import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CricketspecialService } from '../../../service/cricketspecial.service';
import { errorText, serverImage } from '../../../shared/helpers';

@Component({
  selector: 'app-motm',
  templateUrl: './motm.component.html',
  styleUrl: './motm.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MotmComponent implements OnInit {
  image = '';
  player: any = null;
  deliveries: any[] = [];
  loading = true;
  failed = false;

  constructor(
    private cricketService: CricketspecialService,
    private activatedRoute: ActivatedRoute,
    private toastr: ToastrService,
  ) {}

  ngOnInit() {
    const fixtureId = Number(this.activatedRoute.snapshot.paramMap.get('id'));
    this.cricketService.GetImagePath(fixtureId).subscribe({
      next: (data: any) => {
        this.loading = false;
        this.image = serverImage(data.MOMimagepath);
        this.player = Array.isArray(data.playerDetails) ? data.playerDetails[0] : data.playerDetails;
        this.deliveries = data.Deliveryimages;
      },
      error: (err) => {
        this.loading = false;
        this.failed = true;
        this.toastr.error(errorText(err, 'The pictures could not be loaded.'));
      },
    });
  }
}
