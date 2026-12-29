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
      <nav class="app-navbar">
        <div class="navbar-content">
          <!-- Logo -->
          <a class="app-logo" routerLink="/home">
            <div class="logo-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
                <path d="M12 2v8m0 4v8M4.22 4.22l5.66 5.66M14.12 14.12l5.66 5.66M2 12h8m4 0h8M4.22 19.78l5.66-5.66M14.12 9.88l5.66-5.66"/>
              </svg>
            </div>
            <span>SourceVibe</span>
          </a>

          <!-- Navigation Links -->
          <div class="nav-links">
            <ng-container *ngIf="!hideMenu && isAuthenticated">
              <a *ngIf="isAdmin" routerLink="/projects" class="nav-link">Projects</a>
              <a routerLink="/tasks" class="nav-link">Tasks</a>
              <a *ngIf="isAdmin" routerLink="/admin/dashboard" class="nav-link">Dashboard</a>
              <a routerLink="/account" class="nav-link">Account</a>
            </ng-container>
          </div>

          <!-- Right Actions -->
          <div class="nav-actions" *ngIf="!hideMenu && isAuthenticated">
            <button class="icon-btn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
            </button>
            <button class="logout-btn" (click)="logout()">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main class="app-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
      width: 100vw;
      overflow: hidden;
    }

    .app-shell {
      height: 100vh;
      background: linear-gradient(135deg, #0f0f1e 0%, #1a1a3e 50%, #0b0d14 100%);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    /* ── NAVBAR ── */
    .app-navbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: linear-gradient(135deg, rgba(6, 12, 34, 0.8) 0%, rgba(15, 23, 42, 0.8) 100%);
      backdrop-filter: blur(16px);
      border-bottom: 1px solid rgba(99, 102, 241, 0.15);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    }

    .navbar-content {
      max-width: 1400px;
      margin: 0 auto;
      width: 100%;
      padding: 0 24px;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 32px;
    }

    /* ── LOGO ── */
    .app-logo {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: white;
      font-weight: 700;
      font-size: 18px;
      letter-spacing: -0.5px;
      transition: opacity 0.2s;
      flex-shrink: 0;
    }

    .app-logo:hover {
      opacity: 0.8;
    }

    .logo-icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: linear-gradient(135deg, #ec4899 0%, #a855f7 50%, #6366f1 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      flex-shrink: 0;
      box-shadow: 0 0 24px rgba(168, 85, 247, 0.4);
    }

    /* ── NAV LINKS ── */
    .nav-links {
      display: flex;
      align-items: center;
      gap: 4px;
      flex: 1;
    }

    .nav-link {
      padding: 8px 14px;
      color: #cbd5e1;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      border-radius: 8px;
      transition: all 0.2s;
    }

    .nav-link:hover {
      color: #f1f5f9;
      background: rgba(99, 102, 241, 0.15);
    }

    /* ── NAV ACTIONS ── */
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }

    .icon-btn {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: rgba(99, 102, 241, 0.1);
      border: 1px solid rgba(99, 102, 241, 0.2);
      color: #cbd5e1;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }

    .icon-btn:hover {
      background: rgba(99, 102, 241, 0.2);
      color: #f1f5f9;
    }

    .logout-btn {
      padding: 8px 16px;
      background: linear-gradient(135deg, #6366f1, #a855f7);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
    }

    .logout-btn:hover {
      opacity: 0.9;
      transform: translateY(-1px);
      box-shadow: 0 6px 16px rgba(99, 102, 241, 0.4);
    }

    /* ── CONTENT ── */
    .app-content {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      padding: 32px 24px;
      width: 100%;
    }

    .app-content > * {
      max-width: 1400px;
      margin: 0 auto;
      width: 100%;
    }

    /* ── RESPONSIVE ── */
    @media (max-width: 768px) {
      .navbar-content {
        padding: 0 16px;
        gap: 16px;
      }

      .app-logo span {
        display: none;
      }

      .nav-link {
        display: none;
      }

      .app-content {
        padding: 20px 16px;
      }

      .logout-btn span {
        display: none;
      }
    }
  `]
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
