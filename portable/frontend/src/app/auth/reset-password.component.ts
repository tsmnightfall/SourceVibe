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

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
    <div class="page-shell">
      <mat-card>
        <h2>Reset Password</h2>
        <form [formGroup]="form" (ngSubmit)="submit()">

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Reset Token</mat-label>
            <input matInput formControlName="token" />
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>New Password</mat-label>
            <input matInput type="password" formControlName="newPassword" />
          </mat-form-field>

          <button mat-flat-button color="primary" type="submit" [disabled]="loading || form.invalid">
            Reset Password
          </button>
        </form>
      </mat-card>
    </div>
  `
})
export class ResetPasswordComponent {
  loading = false;
  form = this.fb.group({ token: ['', Validators.required], newPassword: ['', [Validators.required, Validators.minLength(6)]] });
  constructor(private fb: FormBuilder, private api: ApiService, private notify: NotificationService) {}

  async submit() {
    if (this.form.invalid) return;
    try {
      this.loading = true;
      await this.api.post('/auth/reset', this.form.value);
      this.notify.success('Password has been reset');
    } catch (e) {
      // ApiService handles error
    } finally { this.loading = false; }
  }
}
