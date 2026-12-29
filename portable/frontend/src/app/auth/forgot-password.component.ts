import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { ApiService } from '../shared/api.service';
import { NotificationService } from '../shared/notification.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-shell">
      <div class="auth-card">
        <!-- Header -->
        <div class="auth-header">
          <div class="auth-badge">
            <span class="badge-dot"></span>
            PASSWORD RECOVERY
          </div>
          <h1>Reset Your Password</h1>
          <p>Follow the steps below to recover your account</p>
        </div>

        <!-- Progress Indicator -->
        <div class="progress-steps">
          <div [class.step-active]="currentStep >= 1" class="step">
            <div class="step-num">1</div>
            <span>Email</span>
          </div>
          <div [class.step-active]="currentStep >= 2" class="step-divider"></div>
          <div [class.step-active]="currentStep >= 2" class="step">
            <div class="step-num">2</div>
            <span>Token</span>
          </div>
          <div [class.step-active]="currentStep >= 3" class="step-divider"></div>
          <div [class.step-active]="currentStep >= 3" class="step">
            <div class="step-num">3</div>
            <span>Password</span>
          </div>
        </div>

        <!-- Step 1: Email -->
        <form *ngIf="currentStep === 1" [formGroup]="emailForm" (ngSubmit)="submitEmail()" class="auth-form">
          <div class="field-wrap">
            <label class="field-label">Email Address</label>
            <div class="field-inner">
              <input
                type="email"
                formControlName="email"
                placeholder="you@company.com"
                [class.field-error]="emailForm.controls['email'].invalid && emailForm.controls['email'].touched"
              />
              <svg class="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
            </div>
            <span class="err-msg" *ngIf="emailForm.controls['email'].hasError('required') && emailForm.controls['email'].touched">
              Email is required
            </span>
          </div>

          <button type="submit" class="btn-primary" [disabled]="loading || emailForm.invalid">
            <span *ngIf="!loading">Send Reset Link</span>
            <span *ngIf="loading">Sending...</span>
          </button>
        </form>

        <!-- Step 2: Token -->
        <form *ngIf="currentStep === 2" [formGroup]="tokenForm" (ngSubmit)="submitToken()" class="auth-form">
          <p class="step-desc">A reset token has been sent to <strong>{{ emailForm.value.email }}</strong></p>

          <div class="field-wrap">
            <label class="field-label">Reset Token</label>
            <div class="field-inner">
              <input
                type="text"
                formControlName="token"
                placeholder="Enter token from email"
                [class.field-error]="tokenForm.controls['token'].invalid && tokenForm.controls['token'].touched"
              />
              <svg class="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </div>
            <span class="err-msg" *ngIf="tokenForm.controls['token'].hasError('required') && tokenForm.controls['token'].touched">
              Token is required
            </span>
          </div>

          <!-- Dev: Display token if available -->
          <div *ngIf="devToken" class="dev-token">
            <p class="dev-label">🔧 Dev Mode - Copy Token:</p>
            <div class="token-display">{{ devToken }}</div>
            <button type="button" class="copy-btn" (click)="copyToken()">Copy Token</button>
          </div>

          <div class="btn-group">
            <button type="submit" class="btn-primary" [disabled]="loading || tokenForm.invalid">
              <span *ngIf="!loading">Verify Token</span>
              <span *ngIf="loading">Verifying...</span>
            </button>
            <button type="button" class="btn-secondary" (click)="backToEmail()">Back</button>
          </div>
        </form>

        <!-- Step 3: New Password -->
        <form *ngIf="currentStep === 3" [formGroup]="passwordForm" (ngSubmit)="submitPassword()" class="auth-form">
          <p class="step-desc">Create a strong new password for your account</p>

          <div class="field-wrap">
            <label class="field-label">New Password</label>
            <div class="field-inner">
              <input
                [type]="hidePassword ? 'password' : 'text'"
                formControlName="password"
                placeholder="••••••••••"
                [class.field-error]="passwordForm.controls['password'].invalid && passwordForm.controls['password'].touched"
              />
              <button
                type="button"
                class="field-icon-btn"
                (click)="hidePassword = !hidePassword"
              >
                <svg *ngIf="hidePassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
                <svg *ngIf="!hidePassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </button>
            </div>
            <span class="err-msg" *ngIf="passwordForm.controls['password'].hasError('required') && passwordForm.controls['password'].touched">
              Password is required
            </span>
            <span class="err-msg" *ngIf="passwordForm.controls['password'].hasError('minlength') && passwordForm.controls['password'].touched">
              Password must be at least 8 characters
            </span>
          </div>

          <div class="field-wrap">
            <label class="field-label">Confirm Password</label>
            <div class="field-inner">
              <input
                [type]="hideConfirm ? 'password' : 'text'"
                formControlName="confirmPassword"
                placeholder="••••••••••"
                [class.field-error]="passwordForm.controls['confirmPassword'].invalid && passwordForm.controls['confirmPassword'].touched"
              />
              <button
                type="button"
                class="field-icon-btn"
                (click)="hideConfirm = !hideConfirm"
              >
                <svg *ngIf="hideConfirm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
                <svg *ngIf="!hideConfirm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </button>
            </div>
            <span class="err-msg" *ngIf="passwordForm.controls['confirmPassword'].hasError('required') && passwordForm.controls['confirmPassword'].touched">
              Confirm password is required
            </span>
            <span class="err-msg" *ngIf="passwordForm.hasError('mismatch') && passwordForm.controls['confirmPassword'].touched">
              Passwords do not match
            </span>
          </div>

          <div class="btn-group">
            <button type="submit" class="btn-primary" [disabled]="loading || passwordForm.invalid">
              <span *ngIf="!loading">Reset Password</span>
              <span *ngIf="loading">Resetting...</span>
            </button>
            <button type="button" class="btn-secondary" (click)="backToToken()">Back</button>
          </div>
        </form>

        <!-- Links -->
        <div class="auth-footer">
          <span>Remember your password?</span>
          <a routerLink="/login" class="link-primary">Sign In</a>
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

    .auth-shell {
      height: 100vh;
      width: 100vw;
      background: #0b0d14;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      overflow: auto;
      position: fixed;
      top: 0;
      left: 0;
    }

    .auth-shell::before {
      content: '';
      position: absolute;
      top: -120px; left: -80px;
      width: 480px; height: 480px;
      background: radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%);
      pointer-events: none;
    }

    .auth-card {
      width: 100%;
      max-width: 420px;
      background: #1a2235;
      border: 1.5px solid transparent;
      border-radius: 24px;
      padding: 40px 36px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.4);
      background-image: 
        linear-gradient(#1a2235, #1a2235),
        linear-gradient(135deg, #6366f1, #a855f7, #06b6d4);
      background-origin: padding-box, border-box;
      background-clip: padding-box, border-box;
      position: relative;
      z-index: 1;
    }

    /* ── HEADER ── */
    .auth-header {
      margin-bottom: 28px;
      text-align: center;
    }

    .auth-badge {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-family: 'DM Mono', monospace;
      font-size: 11px;
      color: #94a3b8;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-bottom: 12px;
    }

    .badge-dot {
      width: 7px; height: 7px;
      border-radius: 50%;
      background: #22c55e;
      box-shadow: 0 0 7px rgba(34, 197, 94, 0.75);
    }

    .auth-header h1 {
      font-size: 28px; font-weight: 700;
      color: #f1f5f9; letter-spacing: -0.5px;
      margin: 0 0 6px;
    }

    .auth-header p {
      font-size: 13px; color: #64748b; margin: 0;
    }

    /* ── PROGRESS STEPS ── */
    .progress-steps {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-bottom: 32px;
      padding-bottom: 24px;
      border-bottom: 1px solid rgba(99,102,241,0.15);
    }

    .step {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      opacity: 0.4;
      transition: opacity 0.3s;
    }

    .step.step-active {
      opacity: 1;
    }

    .step-num {
      width: 32px; height: 32px;
      border-radius: 50%;
      background: rgba(99,102,241,0.15);
      border: 1px solid rgba(99,102,241,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #6366f1;
      font-size: 14px;
      font-weight: 600;
      transition: all 0.3s;
    }

    .step.step-active .step-num {
      background: linear-gradient(135deg, #6366f1, #a855f7);
      border-color: transparent;
      color: white;
      box-shadow: 0 4px 12px rgba(99,102,241,0.4);
    }

    .step span {
      font-size: 12px;
      color: #94a3b8;
    }

    .step.step-active span {
      color: #f1f5f9;
    }

    .step-divider {
      width: 24px; height: 1px;
      background: rgba(99,102,241,0.15);
      transition: all 0.3s;
    }

    .step.step-active + .step-divider {
      background: linear-gradient(90deg, #6366f1, #a855f7);
    }

    /* ── FORM ── */
    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .step-desc {
      font-size: 13px;
      color: #64748b;
      margin: 0 0 8px;
      text-align: center;
    }

    .field-wrap {
      margin-bottom: 8px;
    }

    .field-label {
      font-size: 12px; font-weight: 500;
      color: #94a3b8; margin-bottom: 6px;
      display: block; letter-spacing: 0.3px;
    }

    .field-inner {
      position: relative;
    }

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

    /* ── DEV TOKEN ── */
    .dev-token {
      background: rgba(99,102,241,0.1);
      border: 1px solid rgba(99,102,241,0.2);
      border-radius: 8px;
      padding: 12px;
      margin: 12px 0;
    }

    .dev-label {
      font-size: 11px;
      color: #94a3b8;
      margin: 0 0 8px;
      font-weight: 600;
    }

    .token-display {
      background: #1e2a3a;
      border: 1px solid rgba(99,102,241,0.2);
      border-radius: 6px;
      padding: 10px;
      font-family: 'DM Mono', monospace;
      font-size: 12px;
      color: #6366f1;
      word-break: break-all;
      margin-bottom: 8px;
    }

    .copy-btn {
      width: 100%;
      padding: 6px;
      background: rgba(99,102,241,0.2);
      border: 1px solid rgba(99,102,241,0.3);
      color: #6366f1;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .copy-btn:hover {
      background: rgba(99,102,241,0.3);
    }

    /* ── BUTTONS ── */
    .btn-primary, .btn-secondary {
      height: 46px;
      border: none;
      border-radius: 10px;
      font-family: 'Sora', sans-serif;
      font-size: 14px; font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-primary {
      background: linear-gradient(135deg, #6366f1, #a855f7);
      color: white;
      box-shadow: 0 4px 20px rgba(99,102,241,0.35);
    }

    .btn-primary:hover:not([disabled]) {
      opacity: 0.9;
      transform: translateY(-1px);
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-secondary {
      background: transparent;
      border: 1px solid rgba(99,102,241,0.3);
      color: #6366f1;
    }

    .btn-secondary:hover:not([disabled]) {
      background: rgba(99,102,241,0.1);
    }

    .btn-group {
      display: flex;
      gap: 10px;
    }

    .btn-group .btn-primary {
      flex: 1;
    }

    .btn-group .btn-secondary {
      flex: 1;
    }

    /* ── FOOTER ── */
    .auth-footer {
      text-align: center;
      font-size: 13px;
      color: #475569;
      margin-top: 20px;
      padding-top: 16px;
      border-top: 1px solid rgba(255,255,255,0.05);
    }

    .link-primary {
      color: #6366f1;
      font-weight: 600;
      text-decoration: none;
      margin-left: 4px;
      transition: color 0.2s;
    }

    .link-primary:hover {
      color: #818cf8;
    }

    @media (max-width: 768px) {
      .auth-shell {
        padding: 12px;
      }

      .auth-card {
        padding: 32px 24px;
      }
    }
  `]
})
export class ForgotPasswordComponent {
  currentStep = 1;
  loading = false;
  hidePassword = true;
  hideConfirm = true;
  devToken: string | null = null;

  emailForm: FormGroup;
  tokenForm: FormGroup;
  passwordForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private notify: NotificationService
  ) {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });

    this.tokenForm = this.fb.group({
      token: ['', Validators.required]
    });

    this.passwordForm = this.fb.group(
      {
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required]
      },
      { validators: this.passwordMatchValidator }
    );
  }

  private passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  async submitEmail() {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }

    try {
      this.loading = true;
      const res: any = await this.api.post('/auth/forgot', this.emailForm.value);
      this.devToken = res.token;
      this.notify.success('Reset token sent to your email');
      this.currentStep = 2;
    } catch (err: any) {
      this.notify.error(err?.error?.message || 'Failed to send reset token');
    } finally {
      this.loading = false;
    }
  }

  async submitToken() {
    if (this.tokenForm.invalid) {
      this.tokenForm.markAllAsTouched();
      return;
    }

    try {
      this.loading = true;
      await this.api.post('/auth/verify-reset-token', {
        email: this.emailForm.value.email,
        token: this.tokenForm.value.token
      });
      this.notify.success('Token verified successfully');
      this.currentStep = 3;
    } catch (err: any) {
      this.notify.error(err?.error?.message || 'Invalid or expired token');
    } finally {
      this.loading = false;
    }
  }

  async submitPassword() {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    try {
      this.loading = true;
      await this.api.post('/auth/reset', {
        email: this.emailForm.value.email,
        token: this.tokenForm.value.token,
        newPassword: this.passwordForm.value.password
      });
      this.notify.success('Password reset successfully. Please log in.');
      // Redirect to login after a short delay
      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);
    } catch (err: any) {
      this.notify.error(err?.error?.message || 'Failed to reset password');
    } finally {
      this.loading = false;
    }
  }

  backToEmail() {
    this.currentStep = 1;
    this.tokenForm.reset();
  }

  backToToken() {
    this.currentStep = 2;
    this.passwordForm.reset();
  }

  copyToken() {
    if (this.devToken) {
      navigator.clipboard.writeText(this.devToken);
      this.notify.success('Token copied to clipboard');
    }
  }
}
