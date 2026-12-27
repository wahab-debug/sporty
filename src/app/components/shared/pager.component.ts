import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

/** Buttons to move through the pages of a list. Hidden when everything fits on one page. */
@Component({
  selector: 'app-pager',
  template: `
    @if (pages > 1) {
      <nav class="d-flex justify-content-center align-items-center gap-3 my-3" aria-label="Pages">
        <button type="button" class="btn btn-outline-primary btn-sm" [disabled]="page <= 1" (click)="pageChange.emit(page - 1)">
          Previous
        </button>
        <span>Page {{ page }} of {{ pages }}</span>
        <button type="button" class="btn btn-outline-primary btn-sm" [disabled]="page >= pages" (click)="pageChange.emit(page + 1)">
          Next
        </button>
      </nav>
    }
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PagerComponent {
  @Input({ required: true }) page = 1;
  @Input({ required: true }) pageSize = 25;
  @Input({ required: true }) total = 0;
  @Output() pageChange = new EventEmitter<number>();

  get pages(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize));
  }
}
