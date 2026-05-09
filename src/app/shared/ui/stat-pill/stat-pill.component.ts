import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'ead-stat-pill',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div
      class="stat-pill-surface inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium text-ead-fg shadow-sm backdrop-blur-md ead-transition hover:shadow-glow border-ead-border/90"
      role="status"
    >
      <mat-icon class="!text-lg !w-[1.25rem] !h-[1.25rem] text-ead-accent">{{ icon }}</mat-icon>
      <span class="text-ead-muted font-normal">{{ label }}</span>
      <span class="font-display font-semibold tracking-tight">{{ value }}</span>
    </div>
  `,
  styles: [
    `
      .stat-pill-surface {
        background: color-mix(in srgb, var(--ead-elevated) 82%, transparent);
        border-color: color-mix(in srgb, var(--ead-border) 90%, transparent);
      }
      :host {
        display: inline-block;
      }
      .text-ead-fg {
        color: var(--ead-fg);
      }
      .text-ead-muted {
        color: var(--ead-muted);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatPillComponent {
  @Input({ required: true }) icon!: string;
  @Input({ required: true }) label!: string;
  @Input({ required: true }) value!: string | number;
}
