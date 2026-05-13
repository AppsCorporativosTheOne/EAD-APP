import { BreakpointObserver } from '@angular/cdk/layout';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  ViewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavContainer, MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ThemeToggleComponent } from '../../ui/theme-toggle/theme-toggle.component';
import { AuthService } from '../../../core/services/auth.service';

const NAV_RAIL_STORAGE = 'ead_shell_nav_expanded';

function readNavRailExpanded(): boolean {
  if (typeof localStorage === 'undefined') return true;
  try {
    return localStorage.getItem(NAV_RAIL_STORAGE) !== '0';
  } catch {
    return true;
  }
}

@Component({
  selector: 'ead-app-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatMenuModule,
    MatTooltipModule,
    ThemeToggleComponent,
  ],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent {
  @ViewChild(MatSidenavContainer) private sidenavContainer?: MatSidenavContainer;

  /** Exposto ao template para itens condicionais (perfil EAD). */
  readonly auth = inject(AuthService);
  readonly isMobile = toSignal(
    inject(BreakpointObserver).observe('(max-width: 959.98px)').pipe(map((r) => r.matches)),
    { initialValue: false },
  );

  /** Desktop: largura completa vs rail só com ícones. */
  readonly navRailExpanded = signal(readNavRailExpanded());

  /** Mobile: drawer em overlay aberto/fechado. */
  readonly mobileDrawerOpened = signal(false);

  /** `mat-sidenav` [opened]: no desktop fica sempre visível (rail ou expandido). */
  readonly sidenavOpened = computed(() => (this.isMobile() ? this.mobileDrawerOpened() : true));

  /** Tooltips nos links só no rail recolhido (desktop). */
  readonly navRailTooltips = computed(() => !this.isMobile() && !this.navRailExpanded());

  toggleNavRail(): void {
    this.navRailExpanded.update((v) => {
      const next = !v;
      try {
        localStorage.setItem(NAV_RAIL_STORAGE, next ? '1' : '0');
      } catch {
        /* ignore */
      }
      return next;
    });
    this.scheduleSidenavContentMarginsReflow('rail');
  }

  toggleMobileDrawer(): void {
    this.mobileDrawerOpened.update((o) => !o);
    this.scheduleSidenavContentMarginsReflow('drawer');
  }

  onSidenavOpenedChange(opened: boolean): void {
    if (this.isMobile()) {
      this.mobileDrawerOpened.set(opened);
    }
    this.scheduleSidenavContentMarginsReflow(this.isMobile() ? 'drawer' : 'rail');
  }

  /** Fim da animação de largura do drawer (desktop rail) — realinha margem do conteúdo. */
  onShellDrawerWidthTransitionEnd(event: TransitionEvent): void {
    if (this.isMobile()) return;
    if (event.propertyName !== 'width') return;
    const el = event.target as HTMLElement | null;
    if (!el?.classList?.contains('shell-drawer')) return;
    this.sidenavContainer?.updateContentMargins();
  }

  /**
   * Com `autosize`, o Material recalcula margens no ngDoCheck (debounce 10ms). Ao mudar só a largura
   * via CSS (rail), o CD pode parar e a margem do `mat-sidenav-content` fica presa — sobrepondo o
   * drawer ao conteúdo ou deixando o header “curto”.
   */
  private scheduleSidenavContentMarginsReflow(kind: 'rail' | 'drawer'): void {
    const c = this.sidenavContainer;
    if (!c) return;
    const run = () => c.updateContentMargins();
    queueMicrotask(run);
    requestAnimationFrame(run);
    const ms = kind === 'drawer' ? 450 : 280;
    setTimeout(run, ms);
  }
}
