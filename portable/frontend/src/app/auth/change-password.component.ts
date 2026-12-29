import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../shared/api.service';
import { NotificationService } from '../shared/notification.service';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    RouterLink
  ],
  template: `
    <div class="sv-shell">

      <div class="sv-center">

        <div class="card-inner">

          <div class="form-header">
            <div class="header-icon">
              <mat-icon>lock_open</mat-icon>
            </div>
            <h2>Change Password</h2>
            <p>Update your password to keep your account secure</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()">

            <!-- OLD PASSWORD -->
            <mat-form-field appearance="outline" class="form-field">
              <mat-label>Current Password</mat-label>
              <input
                matInput
                type="password"
                formControlName="oldPassword"
                placeholder="Enter your current password"
              />
              <mat-icon matSuffix>lock</mat-icon>
            </mat-form-field>

            <!-- NEW PASSWORD -->
            <mat-form-field appearance="outline" class="form-field">
              <mat-label>New Password</mat-label>
              <input
                matInput
                type="password"
                formControlName="newPassword"
                placeholder="Enter your new password"
              />
              <mat-icon matSuffix>lock</mat-icon>
            </mat-form-field>

            <!-- REQUIREMENTS -->
            <div class="password-requirements">
              <p class="requirement-title">Password must contain:</p>
              <ul>
                <li [class.met]="newPassword && newPassword.length >= 6">
                  <mat-icon>{{ newPassword && newPassword.length >= 6 ? 'check_circle' : 'radio_button_unchecked' }}</mat-icon>
                  At least 6 characters
                </li>
              </ul>
            </div>

            <!-- ACTION BUTTONS -->
            <div class="form-actions">
              <button
                mat-flat-button
                color="primary"
                type="submit"
                [disabled]="loading || form.invalid"
                class="submit-btn"
              >
                <mat-icon *ngIf="!loading">save</mat-icon>
                <mat-icon *ngIf="loading" class="spinner">sync</mat-icon>
                {{ loading ? 'Updating...' : 'Update Password' }}
              </button>

              <a
                mat-stroked-button
                routerLink="/account"
                class="cancel-btn"
              >
                Cancel
              </a>
            </div>

          </form>

        </div>

      </div>

    </div>
  `,
  styles: [`
    * {
      box-sizing: border-box;
    }

    .sv-shell {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      width: 100vw;
      padding: 40px 20px;
      background:
        radial-gradient(circle at top left, #dbeafe 0%, transparent 25%),
        radial-gradient(circle at bottom right, #ede9fe 0%, transparent 25%),
        linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%);
    }

    .sv-center {
      width: 100%;
      max-width: 420px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .card-inner {
      width: 100%;
      padding: 40px 36px;
      background: white;
      border-radius: 20px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.6);
    }

    .form-header {
      margin-bottom: 32px;
      text-align: center;
    }

    .header-icon {
      font-size: 56px;
      width: 56px;
      height: 56px;
      margin: 0 auto 16px;
      background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 14px;
      color: white;
    }

    .header-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .form-header h2 {
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 700;
      color: #111827;
    }

    .form-header p {
      margin: 0;
      font-size: 14px;
      color: #6b7280;
    }

    /* FORM */

    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .form-field {
      width: 100%;
    }

    .form-field ::ng-deep .mat-mdc-form-field {
      width: 100%;
    }

    .form-field ::ng-deep .mdc-text-field {
      background-color: #f8fafc;
    }

    /* PASSWORD REQUIREMENTS */

    .password-requirements {
      padding: 16px;
      background: #f0f9ff;
      border: 1px solid #bfdbfe;
      border-radius: 10px;
      margin: 16px 0 24px 0;
    }

    .requirement-title {
      margin: 0 0 10px 0;
      font-size: 12px;
      font-weight: 700;
      color: #1e40af;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .password-requirements ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .password-requirements li {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #1e40af;
      transition: all 0.2s ease;
    }

    .password-requirements li.met {
      color: #10b981;
    }

    .password-requirements li mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    /* FORM ACTIONS */

    .form-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 16px;
    }

    .submit-btn,
    .cancel-btn {
      height: 44px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .submit-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(99, 102, 241, 0.25);
    }

    .submit-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .submit-btn mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .submit-btn .spinner {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .cancel-btn {
      color: #6b7280;
      border: 1px solid #e5e7eb;
    }

    .cancel-btn:hover {
      background: #f9fafb;
    }

    /* RESPONSIVE */

    @media (max-width: 768px) {
      .sv-shell {
        padding: 24px 16px;
      }

      .card-inner {
        padding: 28px 24px;
      }

      .form-header h2 {
        font-size: 24px;
      }

      .form-header p {
        font-size: 13px;
      }

      .header-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        margin-bottom: 14px;
      }

      .header-icon mat-icon {
        font-size: 28px;
        width: 28px;
        height: 28px;
      }

      .password-requirements {
        padding: 12px;
        margin: 12px 0 16px 0;
      }

      .requirement-title {
        font-size: 11px;
      }

      .password-requirements li {
        font-size: 12px;
      }
    }

    @media (max-width: 480px) {
      .sv-shell {
        padding: 20px 12px;
      }

      .card-inner {
        padding: 20px 16px;
      }

      .form-header h2 {
        font-size: 20px;
        margin-bottom: 4px;
      }

      .form-header {
        margin-bottom: 24px;
      }

      .header-icon {
        width: 44px;
        height: 44px;
        margin-bottom: 12px;
        font-size: 44px;
      }

      .header-icon mat-icon {
        font-size: 24px;
        width: 24px;
        height: 24px;
      }

      form {
        gap: 12px;
      }

      .submit-btn,
      .cancel-btn {
        height: 40px;
        font-size: 13px;
      }
    }
  `]
})
export class ChangePasswordComponent {
  loading = false;

  form = this.fb.group({
    oldPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(6)]]
  });

  get newPassword() {
    return this.form.get('newPassword')?.value;
  }

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private notify: NotificationService
  ) {}

  async submit() {
    if (this.form.invalid) return;

    try {
      this.loading = true;
      await this.api.post('/auth/change-password', this.form.value);
      this.notify.success('Password changed successfully');
      this.form.reset();
    } catch (error) {
      this.notify.error('Failed to change password');
    } finally {
      this.loading = false;
    }
  }
}
