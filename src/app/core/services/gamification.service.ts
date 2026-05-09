import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';

const STREAK_KEY = 'ead_gam_last_day';
const XP_KEY = 'ead_gam_bonus_xp';

/** Gamificação leve: XP derivado de aulas concluídas + bônus local; streak por dia com estudo. */
@Injectable({ providedIn: 'root' })
export class GamificationService {
  private readonly auth = inject(AuthService);
  private readonly bonusXp = signal(this.readBonusXp());
  private readonly xpFromLessons = signal(0);

  readonly totalXp = computed(() => this.xpFromLessons() + this.bonusXp());

  /** Nível com curva suave (raiz quadrática). */
  readonly level = computed(() => {
    const xp = this.totalXp();
    return Math.max(1, Math.floor(Math.sqrt(xp / 80)) + 1);
  });

  readonly nextLevelProgress = computed(() => {
    const xp = this.totalXp();
    const lvl = this.level();
    const need = lvl * lvl * 80;
    const prev = (lvl - 1) * (lvl - 1) * 80;
    const span = need - prev || 1;
    return Math.min(100, Math.max(0, Math.round(((xp - prev) / span) * 100)));
  });

  /** Registra primeiro contato com conteúdo no dia (bônus simbólico + streak). */
  registerStudyMoment(): void {
    const uid = this.auth.loginSnapshot() ?? '_anon';
    const today = new Date().toISOString().slice(0, 10);
    try {
      const raw = localStorage.getItem(STREAK_KEY);
      const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
      if (map[uid] === today) {
        return;
      }
      map[uid] = today;
      localStorage.setItem(STREAK_KEY, JSON.stringify(map));

      const b = Number(localStorage.getItem(XP_KEY) ?? '0');
      const next = Math.min(b + 5, 200);
      localStorage.setItem(XP_KEY, String(next));
      this.bonusXp.set(next);
    } catch {
      /* ignore */
    }
  }

  streakDays(): number {
    const uid = this.auth.loginSnapshot();
    if (!uid) return 0;
    try {
      const raw = localStorage.getItem(STREAK_KEY);
      if (!raw) return 0;
      const map = JSON.parse(raw) as Record<string, string>;
      const last = map[uid];
      if (!last) return 0;
      const lastDate = new Date(last + 'T12:00:00');
      const diff = Math.floor((Date.now() - lastDate.getTime()) / 86400000);
      return diff <= 1 ? Math.min(30, diff + 1) : 0;
    } catch {
      return 0;
    }
  }

  refreshFromLessons(lessonsCompleted: number): void {
    this.xpFromLessons.set(lessonsCompleted * 18);
  }

  private readBonusXp(): number {
    return Number(localStorage.getItem(XP_KEY) ?? '0');
  }
}
