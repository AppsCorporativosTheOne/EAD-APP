import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ThemeToggleComponent } from '../../shared/ui/theme-toggle/theme-toggle.component';

const KEY = 'ead_onboarding_done';

@Component({
  selector: 'ead-onboarding',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule, ThemeToggleComponent],
  templateUrl: './onboarding-page.component.html',
  styleUrl: './onboarding-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OnboardingPageComponent {
  private readonly router = inject(Router);
  step = 0;

  next(): void {
    this.step = Math.min(2, this.step + 1);
  }

  back(): void {
    this.step = Math.max(0, this.step - 1);
  }

  finish(): void {
    localStorage.setItem(KEY, '1');
    void this.router.navigate(['/entrada']);
  }
}
