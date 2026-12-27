import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { firstValueFrom } from 'rxjs';
import { MatchEventsService } from '../../service/match-events.service';
import { MemoriesService } from '../../service/memories.service';
import { errorText, imageProblem, localDateTime } from '../../shared/helpers';
import { TeamWithPlayers } from '../scoring/match-scoring';

const emptyEvent = () => ({
  event_type: '',
  event_description: '',
  player_id: null as number | null,
  secondary_player_id: null as number | null,
});

/** Form that records something that happened in a match, with an optional picture. */
@Component({
  selector: 'app-event-form',
  templateUrl: './event-form.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EventFormComponent {
  @Input({ required: true }) fixtureId!: number;
  @Input({ required: true }) teams: TeamWithPlayers[] = [];
  @Input({ required: true }) eventTypes: string[] = [];
  @Input() playerLabel = 'Player';
  @Input() secondaryLabel = 'Second player (optional)';

  event = emptyEvent();
  image: File | null = null;
  saving = false;

  constructor(
    private toastr: ToastrService,
    private images: MemoriesService,
    private events: MatchEventsService,
  ) {}

  onImage(input: HTMLInputElement) {
    this.image = input.files?.[0] ?? null;
    const problem = this.image ? imageProblem(this.image, 5) : '';
    if (problem) {
      this.toastr.warning(problem);
      input.value = '';
      this.image = null;
    }
  }

  async save(imageInput: HTMLInputElement) {
    this.saving = true;
    try {
      let path = '';
      if (this.image) {
        const form = new FormData();
        form.append('file', this.image);
        const paths = (await firstValueFrom(this.images.UploadImage(this.fixtureId, form))) as string[];
        path = paths[0];
      }
      const event = { ...this.event, fixture_id: this.fixtureId, event_time: localDateTime() };
      await firstValueFrom(this.events.AddMatchEvents(event, path));
      this.toastr.success('Event saved');
      this.event = emptyEvent();
      this.image = null;
      imageInput.value = '';
    } catch (err) {
      this.toastr.error(errorText(err, 'The event could not be saved.'));
    } finally {
      this.saving = false;
    }
  }
}
