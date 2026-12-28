import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { serverImage } from '../../shared/helpers';

/** Pictures of cricket balls with who was involved. */
@Component({
  selector: 'app-delivery-gallery',
  template: `
    <h2 class="my-4">Gallery</h2>
    <div class="row justify-content-center">
      @for (delivery of deliveries; track delivery.deliveriesid) {
        <div class="col-md-4 mb-4">
          <div class="card shadow-sm">
            <img loading="lazy"
              [src]="serverImage(delivery.imagepath)"
              alt="Delivery"
              class="card-img"
              style="height: 300px; object-fit: cover"
            />
            <div class="card-img-overlay d-flex flex-column justify-content-end p-0">
              <div class="bg-dark bg-opacity-75 text-white p-3 rounded-bottom">
                <h5 class="card-title mb-1">Bowler: {{ delivery.BowlerName }}</h5>
                @if (delivery.score !== '0') {
                  <p class="mb-1"><strong>Score:</strong> {{ delivery.score }}</p>
                }
                <p class="mb-1"><strong>Over:</strong> {{ delivery.OverNumber }}.{{ delivery.BallNumber }}</p>
                @if (delivery.wicket) {
                  <p class="mb-1"><strong>Wicket:</strong> {{ delivery.wicket }}</p>
                } @else {
                  <p class="mb-1"><strong>Striker:</strong> {{ delivery.StrikerName }}</p>
                }
                @if (delivery.DismissedPlayerId) {
                  <p class="mb-1"><strong>Dismissed:</strong> {{ delivery.DismissedPlayerName }}</p>
                }
                @if (delivery.FielderId) {
                  <p class="mb-0"><strong>Fielder:</strong> {{ delivery.FielderName }}</p>
                }
              </div>
            </div>
          </div>
        </div>
      } @empty {
        <app-empty icon="bi-camera" text="No pictures yet." />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DeliveryGalleryComponent {
  @Input({ required: true }) deliveries: any[] = [];
  readonly serverImage = serverImage;
}
