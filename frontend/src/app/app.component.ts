import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { getUserRoleId } from './shared/jwt.util';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, MatToolbarModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  template: `
    <div class="app-shell">
      <mat-toolbar color="primary" class="app-toolbar">
        <span class="app-title">SourceVibe</span>
        <span class="app-spacer"></span>
        <ng-container *ngIf="!hideMenu && isAuthenticated">
          <a *ngIf="isAdmin" mat-button routerLink="/projects">Projects</a>
          <a mat-button routerLink="/tasks">Tasks</a>
          <a *ngIf="isAdmin" mat-button routerLink="/admin/dashboard">Admin</a>
          <a mat-button routerLink="/account">Account</a>
          <button mat-icon-button aria-label="Logout" (click)="logout()">
            <mat-icon>logout</mat-icon>
          </button>
        </ng-container>
      </mat-toolbar>

      <main class="app-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [
    ".app-shell { min-height: 100vh; background: linear-gradient(135deg, #f5f7ff 0%, #eef2ff 100%); display: flex; flex-direction: column; }",
    ".app-toolbar { position: sticky; top: 0; z-index: 10; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08); }",
    ".app-title { font-weight: 800; letter-spacing: 0.05em; font-size: 18px; }",
    ".app-spacer { flex: 1 1 auto; }",
    ".app-content { flex: 1; padding: 32px 24px; max-width: 1400px; margin: 0 auto; width: 100%; }",
    "a[mat-button] { color: white; text-transform: none; font-weight: 500; margin: 0 8px; border-radius: 8px; transition: 0.2s ease; }",
    "a[mat-button]:hover { background: rgba(255, 255, 255, 0.1); }",
    "@media (max-width: 768px) { .app-content { padding: 20px 16px; } }"
  ]
})
export class AppComponent {
  isAdmin = false;
  isAuthenticated = false;
  hideMenu = false;

  constructor(private router: Router) {
    this.syncAuth();
    this.router.events.subscribe(evt => {
      if (evt instanceof NavigationEnd) this.onRouteChange(evt.urlAfterRedirects);
    });
    // update auth state when other tabs/windows update token
    window.addEventListener('storage', (e: StorageEvent) => {
      if (e.key === 'access_token') this.syncAuth();
    });
  }

  ngOnInit() {
    this.onRouteChange(this.router.url);
  }

  private syncAuth() {
    const token = localStorage.getItem('access_token');
    this.isAuthenticated = !!token;
    this.isAdmin = getUserRoleId() === 1;
  }

  private onRouteChange(url: string) {
    // hide menu on login/register routes
    const path = url.split('?')[0].replace(/\/$/, '');
    this.hideMenu = path === '/login' || path === '/register';
    // refresh auth in case token changed
    this.syncAuth();
  }
  logout() {
    localStorage.removeItem('access_token');
    this.syncAuth();
    this.router.navigate(['/login']);
  }
}
