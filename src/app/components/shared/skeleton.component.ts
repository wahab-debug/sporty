import { ChangeDetectionStrategy, Component, Input, numberAttribute } from '@angular/core';

/** Grey shapes in the size of the content that is still loading. */
@Component({
  selector: 'app-skeleton',
  template: `
    <div class="placeholder-glow" role="status">
      <span class="visually-hidden">Loading...</span>
      @switch (kind) {
        @case ('cards') {
          <div class="row" aria-hidden="true">
            @for (card of repeat(count); track card) {
              <div class="col-md-6 col-lg-4 mb-4">
                <div class="card shadow-sm border-0">
                  <div class="card-body">
                    @for (line of repeat(lines); track line) {
                      <span class="placeholder d-block mx-auto my-2" [class.col-6]="line === 0" [class.col-9]="line > 0"></span>
                    }
                  </div>
                </div>
              </div>
            }
          </div>
        }
        @case ('rows') {
          <div class="list-group" aria-hidden="true">
            @for (row of repeat(count); track row) {
              <div class="list-group-item py-3">
                @for (line of repeat(lines); track line) {
                  <span class="placeholder d-block my-1" [class.col-7]="line === 0" [class.col-4]="line > 0"></span>
                }
              </div>
            }
          </div>
        }
        @case ('match') {
          <div aria-hidden="true">
            <span class="placeholder placeholder-lg d-block col-8 mx-auto my-3"></span>
            <span class="placeholder d-block col-4 mx-auto mb-4"></span>
            <span class="placeholder d-block col-12 rounded mb-4" style="height: 7rem"></span>
            <span class="placeholder d-block col-12 rounded" style="height: 16rem"></span>
          </div>
        }
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class SkeletonComponent {
  @Input() kind: 'cards' | 'rows' | 'match' = 'cards';
  @Input({ transform: numberAttribute }) count = 3;
  @Input({ transform: numberAttribute }) lines = 1;

  repeat(times: number): number[] {
    return Array.from({ length: times }, (_, i) => i);
  }
}
