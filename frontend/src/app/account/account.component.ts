import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../shared/api.service';
import { NotificationService } from '../shared/notification.service';
import { Router } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
    <div class="page-shell">
      <mat-card class="account-card">
        <h2>My Account</h2>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Name</mat-label>
            <input matInput formControlName="name" />
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Email</mat-label>
            <input matInput formControlName="email" />
          </mat-form-field>

          <div class="actions">
            <button mat-stroked-button type="button" (click)="gotoChangePassword()">Change Password</button>
            <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || loading">Save</button>
          </div>
        </form>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-shell{
      min-height:100vh;
      padding:32px 16px;
      background:linear-gradient(135deg,#f5f7ff 0%,#eef2ff 100%);
      display:flex;
      align-items:flex-start;
      justify-content:center;
      padding-top:60px;
    }

    .account-card{
      max-width:640px;
      width:100%;
      padding:40px;
      border-radius:24px;
      box-shadow:0 10px 30px rgba(0,0,0,0.08) !important;
      background:white;
    }

    .account-card h2{
      margin:0 0 28px 0;
      font-size:32px;
      font-weight:700;
      color:#111827;
    }

    form{
      display:flex;
      flex-direction:column;
      gap:22px;
    }

    .full-width{
      width:100%;
    }

    ::ng-deep .mat-mdc-form-field{
      width:100%;
    }

    .actions{
      display:flex;
      gap:12px;
      margin-top:12px;
      flex-wrap:wrap;
    }

    button[mat-stroked-button],
    button[mat-flat-button]{
      height:44px;
      border-radius:12px;
      font-weight:600;
      display:flex;
      align-items:center;
      justify-content:center;
      gap:8px;
      flex:1;
      min-width:120px;
      transition:0.2s ease;
    }

    button[mat-flat-button]:hover:not([disabled]){
      transform:translateY(-2px);
    }

    @media (max-width: 768px){
      .page-shell{
        padding:20px 16px;
        padding-top:40px;
      }

      .account-card{
        padding:24px;
      }

      .account-card h2{
        font-size:26px;
      }

      .actions{
        flex-direction:column;
      }

      button[mat-stroked-button],
      button[mat-flat-button]{
        flex:0;
        width:100%;
      }
    }
  `]
})
export class AccountComponent {
  loading = false;
  form = this.fb.group({ name: ['', Validators.required], email: ['', [Validators.required, Validators.email]] });
  constructor(private fb: FormBuilder, private api: ApiService, private notify: NotificationService, private router: Router) {}

  async ngOnInit() {
    try {
      const me: any = await this.api.get('/auth/me');
      this.form.patchValue({ name: me.name, email: me.email });
    } catch (e) {}
  }

  gotoChangePassword() { this.router.navigate(['/change-password']); }

  async submit() {
    if (this.form.invalid) return;
    try {
      this.loading = true;
      await this.api.put('/auth/me', this.form.value);
      this.notify.success('Profile updated');
    } catch (e) {}
    finally { this.loading = false; }
  }
}
