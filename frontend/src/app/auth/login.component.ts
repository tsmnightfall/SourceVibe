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
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatProgressSpinnerModule
    ,RouterLink
  ],
  template: `
    <div class="auth-shell">

      <!-- LEFT SIDE -->
      <div class="auth-brand">

        <div class="brand-logo">
          <mat-icon>hub</mat-icon>
        </div>

        <h1>SourceVibe</h1>

        <p>
          Manage projects, tasks and collaboration
          in one modern workspace.
        </p>

        <div class="feature-list">

          <div class="feature-item">
            <mat-icon>task_alt</mat-icon>
            <span>Task & Project Management</span>
          </div>

          <div class="feature-item">
            <mat-icon>groups</mat-icon>
            <span>Team Collaboration</span>
          </div>

          <div class="feature-item">
            <mat-icon>analytics</mat-icon>
            <span>Realtime Dashboard Analytics</span>
          </div>

        </div>

      </div>

      <!-- LOGIN CARD -->
      <mat-card class="auth-card">

        <div class="auth-header">

          <div class="lock-icon">
            <mat-icon>lock</mat-icon>
          </div>

          <h2>Welcome Back</h2>

          <p>
            Sign in to continue to your account
          </p>

        </div>

        <mat-divider></mat-divider>

        <form
          [formGroup]="form"
          (ngSubmit)="submit()"
          class="auth-form"
        >

          <!-- EMAIL -->
          <mat-form-field
            appearance="outline"
            class="full-width"
          >

            <mat-label>Email Address</mat-label>

            <input
              matInput
              type="email"
              formControlName="email"
              placeholder="Enter your email"
            />

            <mat-icon matSuffix>mail</mat-icon>

            <mat-error *ngIf="form.controls['email'].hasError('required')">
              Email is required
            </mat-error>

            <mat-error *ngIf="form.controls['email'].hasError('email')">
              Invalid email format
            </mat-error>

          </mat-form-field>

          <!-- PASSWORD -->
          <mat-form-field
            appearance="outline"
            class="full-width"
          >

            <mat-label>Password</mat-label>

            <input
              matInput
              [type]="hidePassword ? 'password' : 'text'"
              formControlName="password"
              placeholder="Enter your password"
            />

            <button
              mat-icon-button
              matSuffix
              type="button"
              (click)="hidePassword = !hidePassword"
            >
              <mat-icon>
                {{ hidePassword ? 'visibility_off' : 'visibility' }}
              </mat-icon>
            </button>

            <mat-error *ngIf="form.controls['password'].hasError('required')">
              Password is required
            </mat-error>

          </mat-form-field>

          <!-- OPTIONS -->
          <div class="auth-options">

            <a class="forgot-password" routerLink="/forgot">Forgot password?</a>

          </div>

          <!-- SUBMIT -->
          <button
            mat-flat-button
            color="primary"
            class="login-btn"
            type="submit"
            [disabled]="loading || form.invalid"
          >

            <mat-spinner
              *ngIf="loading"
              diameter="22"
            ></mat-spinner>

            <span *ngIf="!loading">
              Sign In
            </span>

          </button>

        </form>

        <div class="bottom-text">
          Don’t have an account?
          <a routerLink="/register" class="create-link">Create Account</a>
        </div>

      </mat-card>

    </div>
  `,
  styles: [`
    .auth-shell{
      min-height:100vh;
      display:grid;
      grid-template-columns:1fr 480px;

      background:
        linear-gradient(135deg,#eef2ff 0%,#f8fafc 100%);
    }

    /* LEFT SIDE */
    .auth-brand{
      padding:64px;
      display:flex;
      flex-direction:column;
      justify-content:center;
    }

    .brand-logo{
      width:84px;
      height:84px;
      border-radius:24px;

      display:flex;
      align-items:center;
      justify-content:center;

      background:
        linear-gradient(135deg,#4f46e5,#7c3aed);

      color:white;

      box-shadow:
        0 16px 30px rgba(79,70,229,0.3);

      margin-bottom:28px;
    }

    .brand-logo mat-icon{
      font-size:42px;
      width:42px;
      height:42px;
    }

    .auth-brand h1{
      margin:0;
      font-size:54px;
      font-weight:800;
      color:#111827;
      letter-spacing:-1px;
    }

    .auth-brand p{
      margin-top:18px;
      max-width:520px;
      font-size:18px;
      line-height:1.7;
      color:#6b7280;
    }

    .feature-list{
      margin-top:48px;
      display:flex;
      flex-direction:column;
      gap:18px;
    }

    .feature-item{
      display:flex;
      align-items:center;
      gap:14px;

      font-size:16px;
      font-weight:500;
      color:#374151;
    }

    .feature-item mat-icon{
      color:#4f46e5;
    }

    /* RIGHT SIDE */
    .auth-card{
      margin:32px;
      border-radius:32px;

      padding:40px;

      display:flex;
      flex-direction:column;
      justify-content:center;

      box-shadow:
        0 20px 40px rgba(0,0,0,0.08) !important;

      border:1px solid rgba(255,255,255,0.6);

      backdrop-filter:blur(10px);
    }

    .auth-header{
      text-align:center;
      margin-bottom:28px;
    }

    .lock-icon{
      width:72px;
      height:72px;
      border-radius:22px;

      margin:0 auto 20px;

      display:flex;
      align-items:center;
      justify-content:center;

      background:
        linear-gradient(135deg,#4f46e5,#7c3aed);

      color:white;

      box-shadow:
        0 12px 25px rgba(79,70,229,0.3);
    }

    .lock-icon mat-icon{
      font-size:34px;
      width:34px;
      height:34px;
    }

    .auth-header h2{
      margin:0;
      font-size:32px;
      font-weight:700;
      color:#111827;
    }

    .auth-header p{
      margin-top:10px;
      color:#6b7280;
      font-size:15px;
    }

    .auth-form{
      margin-top:28px;

      display:flex;
      flex-direction:column;
      gap:22px;
    }

    .full-width{
      width:100%;
    }

    .auth-options{
      display:flex;
      justify-content:flex-end;
      margin-top:-4px;
    }

    .forgot-password{
      font-size:14px;
      color:#4f46e5;
      font-weight:600;
      cursor:pointer;
    }

    .forgot-password:hover{
      text-decoration:underline;
    }

    .login-btn{
      height:48px;
      border-radius:12px;
      font-size:16px;
      font-weight:600;

      margin-top:12px;

      display:flex;
      align-items:center;
      justify-content:center;
      gap:10px;

      transition:0.2s ease;
    }

    .login-btn:hover:not([disabled]){
      transform:translateY(-2px);
    }

    .bottom-text{
      margin-top:28px;
      text-align:center;
      color:#6b7280;
      font-size:14px;
    }

    .bottom-text .create-link{
      color:#4f46e5;
      font-weight:600;
      cursor:pointer;
      text-decoration:none;
      transition:0.2s ease;
    }

    .bottom-text .create-link:hover{
      text-decoration:underline;
      color:#7c3aed;
    }

    ::ng-deep .mat-mdc-form-field-subscript-wrapper{
      padding:0 !important;
    }

    @media (max-width: 992px){

      .auth-shell{
        grid-template-columns:1fr;
      }

      .auth-brand{
        display:none;
      }

      .auth-card{
        max-width:480px;
        width:100%;
        margin:auto;
      }
    }

    @media (max-width: 600px){

      .auth-card{
        margin:20px;
        padding:28px;
        border-radius:24px;
      }

      .auth-header h2{
        font-size:28px;
      }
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

      const response: any =
        await this.api.post(
          '/auth/login',
          this.form.value
        );

      localStorage.setItem(
        'access_token',
        response.token
      );

      this.notify.success('Login successful');

      this.router.navigate(['/home']);

    } catch (err: any) {

      if (err?.status === 401) {

        this.notify.error(
          'Invalid email or password'
        );

        return;
      }

      this.notify.error('Login failed');

    } finally {

      this.loading = false;
    }
  }
}