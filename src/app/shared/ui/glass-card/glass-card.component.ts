import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'ead-glass-card',
  standalone: true,
  template: `
    <div
      class="ead-glass p-5 md:p-6 ead-hover-lift flex flex-col rounded-2xl h-full motion-safe:animate-fade-up"
      [class.opacity-60]="muted"
      [class.pointer-events-none]="muted"
      [attr.aria-disabled]="muted ? 'true' : null"
      role="group"
    >
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GlassCardComponent {
  @Input() muted = false;
}
