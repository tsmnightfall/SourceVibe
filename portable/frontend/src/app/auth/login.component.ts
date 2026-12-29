import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router } from '@angular/router';
import { RouterLink } from '@angular/router';

import { ApiService } from '../shared/api.service';
import { NotificationService } from '../shared/notification.service';

import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    RouterLink
  ],
  template: `
    <div class="sv-shell">

      <!-- LEFT -->
      <div class="sv-left">

        <div class="logo-mark">
          <svg viewBox="0 0 24 24" fill="white" width="28" height="28">
            <!-- Snowflake icon -->
            <path d="M12 2v8m0 4v8M4.22 4.22l5.66 5.66M14.12 14.12l5.66 5.66M2 12h8m4 0h8M4.22 19.78l5.66-5.66M14.12 9.88l5.66-5.66" 
                  stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          </svg>
        </div>

        <h1 class="brand-name">Source<span>Vibe</span></h1>

        <p class="brand-sub">
          Manage projects, tasks and collaboration<br>
          in one modern workspace.
        </p>

        <div class="feat">

          <div class="feat-row">
            <div class="feat-ico">
              <svg viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2" width="18" height="18">
                <path d="M9 11l3 3L22 4"/>
                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
              </svg>
            </div>
            <div class="feat-txt">
              <strong>Task &amp; Project Management</strong>
              <small>Kanban, sprints, and deadlines in one place</small>
            </div>
          </div>

          <div class="feat-row">
            <div class="feat-ico">
              <svg viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2" width="18" height="18">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87"/>
                <path d="M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </div>
            <div class="feat-txt">
              <strong>Team Collaboration</strong>
              <small>Real-time updates, mentions &amp; comments</small>
            </div>
          </div>

          <div class="feat-row">
            <div class="feat-ico">
              <svg viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2" width="18" height="18">
                <line x1="18" y1="20" x2="18" y2="10"/>
                <line x1="12" y1="20" x2="12" y2="4"/>
                <line x1="6"  y1="20" x2="6"  y2="14"/>
              </svg>
            </div>
            <div class="feat-txt">
              <strong>Realtime Dashboard Analytics</strong>
              <small>Track velocity, burndown &amp; team load</small>
            </div>
          </div>

        </div>

      </div>

      <!-- DIVIDER -->
      <div class="sv-divider"></div>

      <!-- RIGHT -->
      <div class="sv-right">
        <div class="card-inner">

          <!-- FIX 1: SECURE ACCESS label với dot xanh -->
          <div class="card-tag">
            <span class="card-tag-dot"></span>
            SECURE ACCESS
          </div>

          <h2 class="card-title">Welcome back</h2>
          <p class="card-desc">Sign in to continue to your workspace</p>

          <form [formGroup]="form" (ngSubmit)="submit()">

            <!-- EMAIL -->
            <div class="field-wrap">
              <label class="field-label">Email address</label>
              <div class="field-inner">
                <input
                  type="email"
                  formControlName="email"
                  placeholder="you@company.com"
                  [class.field-error]="form.controls['email'].invalid && form.controls['email'].touched"
                />
                <svg class="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <span class="err-msg"
                *ngIf="form.controls['email'].hasError('required') && form.controls['email'].touched">
                Email is required
              </span>
              <span class="err-msg"
                *ngIf="form.controls['email'].hasError('email') && form.controls['email'].touched">
                Invalid email format
              </span>
            </div>

            <!-- PASSWORD -->
            <div class="field-wrap">
              <label class="field-label">Password</label>
              <div class="field-inner">
                <input
                  [type]="hidePassword ? 'password' : 'text'"
                  formControlName="password"
                  placeholder="••••••••••"
                  [class.field-error]="form.controls['password'].invalid && form.controls['password'].touched"
                />
                <button
                  type="button"
                  class="field-icon-btn"
                  (click)="hidePassword = !hidePassword"
                  [attr.aria-label]="hidePassword ? 'Show password' : 'Hide password'"
                >
                  <svg *ngIf="hidePassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
                    <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                  <svg *ngIf="!hidePassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                </button>
              </div>
              <span class="err-msg"
                *ngIf="form.controls['password'].hasError('required') && form.controls['password'].touched">
                Password is required
              </span>
            </div>

            <!-- OPTIONS -->
            <div class="row-opts">
              <div class="check-row">
                <input type="checkbox" id="remember" />
                <label for="remember">Remember me</label>
              </div>
              <a routerLink="/forgot" class="link-sm">Forgot password?</a>
            </div>

            <!-- SUBMIT -->
            <button
              type="submit"
              class="btn-signin"
              [disabled]="loading || form.invalid"
            >
              <mat-spinner *ngIf="loading" diameter="20"></mat-spinner>
              <ng-container *ngIf="!loading">
                <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" width="16" height="16">
                  <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4"/>
                  <polyline points="10 17 15 12 10 7"/>
                  <line x1="15" y1="12" x2="3" y2="12"/>
                </svg>
                Sign In
              </ng-container>
            </button>

          </form>

          <div class="bottom-row">
            Don't have an account?
            <a routerLink="/register">Create Account</a>
          </div>

          <div class="status-bar">
            <div class="status-dot"></div>
            <span class="status-txt">All systems operational</span>
          </div>

        </div>
      </div>

    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');

    :host {
      display: block;
      height: 100vh;
      width: 100vw;
      font-family: 'Sora', sans-serif;
    }

    /* ── SHELL ── */
    .sv-shell {
      height: 100vh;
      width: 100vw;
      background: #0b0d14;
      display: flex;
      flex-direction: row;
      overflow: hidden;
      position: fixed;
      top: 0;
      left: 0;
    }

    .sv-shell::before {
      content: '';
      position: absolute;
      top: -120px; left: -80px;
      width: 480px; height: 480px;
      background: radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%);
      pointer-events: none;
    }

    /* ── LEFT ── */
    .sv-left {
      flex: 1 1 0;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      padding: 56px 52px;
      position: relative;
      z-index: 1;
    }

    /* FIX 2: Logo gradient hồng → tím → indigo như trong ảnh */
    .logo-mark {
      width: 52px; height: 52px;
      border-radius: 14px;
      background: linear-gradient(135deg, #ec4899 0%, #a855f7 50%, #6366f1 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 28px;
      box-shadow: 0 0 32px rgba(168, 85, 247, 0.55);
    }

    .brand-name {
      font-size: 40px;
      font-weight: 700;
      color: #f1f5f9;
      letter-spacing: -1.5px;
      line-height: 1;
      margin: 0 0 14px;
    }

    .brand-name span { color: #a855f7; }

    .brand-sub {
      font-size: 14px;
      color: #64748b;
      margin: 0 0 40px;
      line-height: 1.7;
    }

    .feat { display: flex; flex-direction: column; gap: 12px; width: 100%; }

    /* FIX 3: Feat rows — card tối với border rõ, align trái */
    .feat-row {
      display: flex;
      align-items: center;
      gap: 14px;
      justify-content: flex-start;
      background: rgba(30, 27, 60, 0.6);
      border: 1px solid rgba(99, 102, 241, 0.22);
      border-radius: 14px;
      padding: 14px 18px;
      transition: border-color 0.2s, background 0.2s;
    }

    .feat-row:hover {
      border-color: rgba(99, 102, 241, 0.4);
      background: rgba(99, 102, 241, 0.08);
    }

    .feat-ico {
      width: 38px; height: 38px;
      border-radius: 10px;
      background: rgba(99,102,241,0.12);
      border: 1px solid rgba(99,102,241,0.25);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }

    .feat-txt strong {
      display: block;
      font-size: 13px; font-weight: 600;
      color: #e2e8f0; margin-bottom: 2px;
    }

    .feat-txt small { font-size: 12px; color: #64748b; }

    /* ── DIVIDER ── */
    .sv-divider {
      width: 1px;
      flex-shrink: 0;
      background: linear-gradient(
        to bottom,
        transparent 5%,
        rgba(99,102,241,0.25) 30%,
        rgba(99,102,241,0.25) 70%,
        transparent 95%
      );
    }

    /* ── RIGHT ── */
    .sv-right {
      flex: 1 1 0;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 56px 52px;
      background: #111827;
      position: relative;
      z-index: 1;
    }

    .sv-right::before {
      content: '';
      position: absolute; top: 0; right: 0;
      width: 220px; height: 220px;
      background: radial-gradient(circle at top right, rgba(99,102,241,0.1), transparent 70%);
      pointer-events: none;
    }

    .card-inner {
      width: 100%;
      max-width: 380px;
      background: #1a2235;
      border: 1px solid rgba(99,102,241,0.2);
      border-radius: 24px;
      padding: 40px 36px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(99,102,241,0.08);
    }

    /* ── CARD HEADER ── */
    /* FIX 4: card-tag với dot xanh + text SECURE ACCESS */
    .card-tag {
      display: flex;
      align-items: center;
      gap: 7px;
      font-family: 'DM Mono', monospace;
      font-size: 11px;
      color: #94a3b8;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-bottom: 12px;
    }

    .card-tag-dot {
      width: 7px; height: 7px;
      border-radius: 50%;
      background: #22c55e;
      box-shadow: 0 0 7px rgba(34, 197, 94, 0.75);
      flex-shrink: 0;
    }

    .card-title {
      font-size: 28px; font-weight: 700;
      color: #f1f5f9; letter-spacing: -0.5px;
      margin: 0 0 6px;
    }

    .card-desc { font-size: 13px; color: #64748b; margin: 0 0 28px; }

    /* ── FORM FIELDS ── */
    .field-wrap { margin-bottom: 14px; }

    .field-label {
      font-size: 12px; font-weight: 500;
      color: #94a3b8; margin-bottom: 6px;
      display: block; letter-spacing: 0.3px;
    }

    .field-inner { position: relative; }

    .field-inner input {
      width: 100%; height: 44px;
      background: #1e2a3a;
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 10px;
      padding: 0 44px 0 16px;
      font-family: 'Sora', sans-serif;
      font-size: 14px; color: #e2e8f0;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
      box-sizing: border-box;
    }

    .field-inner input::placeholder { color: #334155; }

    .field-inner input:focus {
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99,102,241,0.15);
    }

    .field-inner input.field-error {
      border-color: #ef4444;
      box-shadow: 0 0 0 3px rgba(239,68,68,0.15);
    }

    .field-icon {
      position: absolute; right: 14px; top: 50%;
      transform: translateY(-50%);
      color: #475569; pointer-events: none;
    }

    .field-icon-btn {
      position: absolute; right: 10px; top: 50%;
      transform: translateY(-50%);
      background: none; border: none; padding: 4px;
      color: #475569; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      border-radius: 6px;
      transition: color 0.2s;
    }

    .field-icon-btn:hover { color: #94a3b8; }

    .err-msg {
      display: block;
      font-size: 11px; color: #f87171;
      margin-top: 5px;
    }

    /* ── OPTIONS ── */
    .row-opts {
      display: flex; justify-content: space-between; align-items: center;
      margin: 6px 0 22px;
    }

    .check-row { display: flex; align-items: center; gap: 8px; }

    .check-row input[type=checkbox] {
      width: 14px; height: 14px;
      accent-color: #6366f1;
    }

    .check-row label { font-size: 12px; color: #64748b; cursor: pointer; }

    .link-sm {
      font-size: 12px; color: #6366f1;
      text-decoration: none; font-weight: 600;
      transition: color 0.2s;
    }

    .link-sm:hover { color: #818cf8; }

    /* ── BUTTON ── */
    .btn-signin {
      width: 100%; height: 46px;
      background: linear-gradient(135deg, #6366f1, #7c3aed);
      border: none; border-radius: 10px;
      color: white; font-family: 'Sora', sans-serif;
      font-size: 14px; font-weight: 600;
      cursor: pointer; letter-spacing: 0.3px;
      display: flex; align-items: center; justify-content: center; gap: 8px;
      box-shadow: 0 4px 20px rgba(99,102,241,0.35);
      transition: opacity 0.2s, transform 0.15s;
    }

    .btn-signin:hover:not([disabled]) {
      opacity: 0.9;
      transform: translateY(-1px);
    }

    .btn-signin:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    /* ── BOTTOM ── */
    .bottom-row {
      text-align: center; font-size: 13px;
      color: #475569; margin-top: 22px;
    }

    .bottom-row a {
      color: #6366f1; font-weight: 600;
      text-decoration: none; transition: color 0.2s;
    }

    .bottom-row a:hover { color: #818cf8; }

    .status-bar {
      display: flex; align-items: center; gap: 6px;
      margin-top: 24px; padding-top: 18px;
      border-top: 1px solid rgba(255,255,255,0.05);
    }

    .status-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: #22c55e;
      box-shadow: 0 0 6px rgba(34,197,94,0.6);
    }

    .status-txt {
      font-size: 11px; color: #475569;
      font-family: 'DM Mono', monospace;
    }

    /* ── RESPONSIVE ── */
    @media (max-width: 768px) {
      .sv-shell { flex-direction: column; height: auto; min-height: 100vh; }
      .sv-left { display: none; }
      .sv-divider { display: none; }
      .sv-right { padding: 48px 28px; min-height: 100vh; }
    }
  `]
})
export class LoginComponent {

  loading = false;
  hidePassword = true;
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private router: Router,
    private notify: NotificationService
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    try {
      this.loading = true;

      const response: any = await this.api.post('/auth/login', this.form.value);

      localStorage.setItem('access_token', response.token);

      this.notify.success('Login successful');

      this.router.navigate(['/home']);

    } catch (err: any) {

      if (err?.status === 401) {
        this.notify.error('Invalid email or password');
        return;
      }

      this.notify.error('Login failed');

    } finally {
      this.loading = false;
    }
  }
}