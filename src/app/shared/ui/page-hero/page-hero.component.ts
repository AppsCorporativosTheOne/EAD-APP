import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'ead-page-hero',
  standalone: true,
  template: `
    <header class="mb-8 md:mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between motion-safe:animate-fade-up">
      <div class="space-y-2 max-w-2xl">
        @if (eyebrow) {
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-ead-accent">{{ eyebrow }}</p>
        }
        <h1 class="font-display text-3xl md:text-4xl font-semibold tracking-tight text-ead-fg">
          {{ title }}
        </h1>
        @if (subtitle) {
          <p class="text-ead-muted text-base md:text-lg leading-relaxed">{{ subtitle }}</p>
        }
      </div>
      <div class="shrink-0">
        <ng-content select="[heroActions]" />
      </div>
    </header>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .text-ead-fg {
        color: var(--ead-fg);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeroComponent {
  @Input({ required: true }) title!: string;
  @Input() subtitle = '';
  @Input() eyebrow = '';
}
