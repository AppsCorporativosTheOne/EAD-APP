import { DOCUMENT } from '@angular/common';
import { Injectable, Renderer2, RendererFactory2, inject, signal } from '@angular/core';

const STORAGE_KEY = 'ead_theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private renderer: Renderer2;
  readonly darkMode = signal(this.readInitial());

  constructor(rendererFactory: RendererFactory2) {
    this.renderer = rendererFactory.createRenderer(null, null);
    this.apply(this.darkMode());
  }

  private readInitial(): boolean {
    if (typeof localStorage !== 'undefined') {
      const s = localStorage.getItem(STORAGE_KEY);
      if (s === 'dark') return true;
      if (s === 'light') return false;
    }
    return this.prefersDark();
  }

  private prefersDark(): boolean {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false;
  }

  toggle(): void {
    this.setDark(!this.darkMode());
  }

  setDark(value: boolean): void {
    this.darkMode.set(value);
    localStorage.setItem(STORAGE_KEY, value ? 'dark' : 'light');
    this.apply(value);
  }

  private apply(isDark: boolean): void {
    const html = this.doc.documentElement;
    const body = this.doc.body;
    if (isDark) {
      this.renderer.addClass(html, 'dark');
    } else {
      this.renderer.removeClass(html, 'dark');
    }
    this.renderer.addClass(body, 'ead-mesh-bg');
  }
}
