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
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
    <div class="page-shell">
      <mat-card>
        <h2>Forgot Password</h2>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Email</mat-label>
            <input matInput formControlName="email" />
          </mat-form-field>

          <button mat-flat-button color="primary" type="submit" [disabled]="loading || form.invalid">
            Send Reset Token
          </button>

        </form>

        <div *ngIf="token" style="margin-top:16px">
          <p><strong>Dev Token (copy to reset):</strong></p>
          <pre>{{ token }}</pre>
        </div>
      </mat-card>
    </div>
  `
})
export class ForgotPasswordComponent {
  loading = false;
  token: string | null = null;
  form = this.fb.group({ email: ['', [Validators.required, Validators.email]] });
  constructor(private fb: FormBuilder, private api: ApiService, private notify: NotificationService) {}

  async submit() {
    if (this.form.invalid) return;
    try {
      this.loading = true;
      const res: any = await this.api.post('/auth/forgot', this.form.value);
      this.token = res.token;
      this.notify.success('Reset token generated (dev)');
    } finally { this.loading = false; }
  }
}
