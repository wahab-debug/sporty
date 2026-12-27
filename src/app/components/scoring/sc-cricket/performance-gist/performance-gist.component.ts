import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CricketspecialService } from '../../../../service/cricketspecial.service';
import { errorText, imageProblem, readAsDataUrl } from '../../../../shared/helpers';
import { MatchScoring } from '../../match-scoring';

@Component({
  selector: 'app-performance-gist',
  templateUrl: './performance-gist.component.html',
  styleUrl: './performance-gist.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PerformanceGistComponent extends MatchScoring {
  private readonly cricket = inject(CricketspecialService);
  selectedPlayerId: number | null = null;
  image = '';
  saving = false;

  async onFileSelected(input: HTMLInputElement) {
    const file = input.files?.[0];
    const problem = file ? imageProblem(file, 5) : '';
    if (problem) {
      this.toastr.warning(problem);
      input.value = '';
    }
    this.image = file && !problem ? await readAsDataUrl(file) : '';
  }

  onSubmit() {
    this.saving = true;
    this.cricket
      .AddMotm({ fixture_id: this.fixtureId, player_id: this.selectedPlayerId, image_path: this.image })
      .subscribe({
        next: () => {
          this.toastr.success('Man of the match saved');
          this.showResult();
        },
        error: (err) => {
          this.saving = false;
          this.toastr.error(errorText(err, 'The man of the match could not be saved.'));
        },
      });
  }
}
