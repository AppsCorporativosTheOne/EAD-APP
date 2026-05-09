import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

function uniqueGradId(): string {
  try {
    return `eadRg_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
  } catch {
    return `eadRg_${Math.random().toString(36).slice(2)}`;
  }
}

@Component({
  selector: 'ead-progress-ring',
  standalone: true,
  template: `
    <div
      class="relative inline-flex items-center justify-center"
      [style.width.px]="size()"
      [style.height.px]="size()"
      role="img"
      [attr.aria-label]="'Progresso ' + clamped() + ' por cento'"
    >
      <svg class="-rotate-90" [attr.width]="size()" [attr.height]="size()" viewBox="0 0 36 36">
        <circle
          cx="18"
          cy="18"
          r="15.5"
          fill="none"
          stroke="var(--ead-border)"
          stroke-width="2.8"
          class="opacity-80"
        />
        <circle
          cx="18"
          cy="18"
          r="15.5"
          fill="none"
          [attr.stroke]="'url(#' + gradId + ')'"
          stroke-width="2.8"
          stroke-linecap="round"
          [attr.stroke-dasharray]="c"
          [attr.stroke-dashoffset]="offset()"
          class="motion-safe:ease-out-expo ead-transition [transition-duration:600ms]"
        />
        <defs>
          <linearGradient [attr.id]="gradId" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="var(--ead-accent)" />
            <stop offset="100%" stop-color="var(--ead-accent-dim)" />
          </linearGradient>
        </defs>
      </svg>
      <span class="absolute font-display text-[0.72rem] font-semibold md:text-xs text-ead-fg" aria-hidden="true">{{
        clamped()
      }}%</span>
    </div>
  `,
  styles: [
    `
      .text-ead-fg {
        color: var(--ead-fg);
      }
      .ease-out-expo {
        transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressRingComponent {
  readonly gradId = uniqueGradId();
  readonly percent = input.required<number>();
  readonly size = input(72);

  readonly clamped = computed(() =>
    Math.round(Math.max(0, Math.min(100, Number(this.percent() || 0)))));

  readonly c = 2 * Math.PI * 15.5;

  readonly offset = computed(() => this.c * (1 - this.clamped() / 100));
}
