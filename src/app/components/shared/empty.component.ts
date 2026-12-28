import { booleanAttribute, ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Says why a list is empty and what to do next. After a failed request it offers to try again. */
@Component({
  selector: 'app-empty',
  template: `
    <div class="text-center text-muted py-5 px-3">
      <i class="bi {{ failed ? 'bi-wifi-off' : icon }} d-block fs-1 mb-2" aria-hidden="true"></i>
      @if (failed) {
        <p class="mb-3">This could not be loaded.</p>
        <button type="button" class="btn btn-outline-primary btn-sm" (click)="reload()">Try again</button>
      } @else {
        <p class="mb-3">{{ text }}</p>
        @if (link) {
          <a class="btn btn-primary btn-sm" [routerLink]="link">{{ linkText }}</a>
        }
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class EmptyComponent {
  @Input({ required: true }) text = '';
  @Input() icon = 'bi-inbox';
  @Input({ transform: booleanAttribute }) failed = false;
  @Input() link = '';
  @Input() linkText = '';

  reload() {
    location.reload();
  }
}
