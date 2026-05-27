import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router, RouterLink } from '@angular/router';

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
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="auth-shell">

      <!-- LEFT SIDE -->
      <div class="auth-brand">

        <div class="brand-logo">
          <mat-icon>rocket_launch</mat-icon>
        </div>

        <h1>Join SourceVibe</h1>

        <p>
          Create your workspace and collaborate
          with your team in a modern productivity platform.
        </p>

        <div class="feature-list">

          <div class="feature-item">
            <mat-icon>groups</mat-icon>
            <span>Team Collaboration</span>
          </div>

          <div class="feature-item">
            <mat-icon>task_alt</mat-icon>
            <span>Smart Task Management</span>
          </div>

          <div class="feature-item">
            <mat-icon>insights</mat-icon>
            <span>Realtime Analytics Dashboard</span>
          </div>

        </div>

      </div>

      <!-- REGISTER CARD -->
      <mat-card class="auth-card">

        <div class="auth-header">

          <div class="register-icon">
            <mat-icon>person_add</mat-icon>
          </div>

          <h2>Create Account</h2>

          <p>
            Start managing your projects today
          </p>

        </div>

        <mat-divider></mat-divider>

        <form
          [formGroup]="form"
          (ngSubmit)="submit()"
          class="auth-form"
        >

          <!-- NAME -->
          <mat-form-field
            appearance="outline"
            class="full-width"
          >

            <mat-label>Full Name</mat-label>

            <input
              matInput
              formControlName="name"
              placeholder="Enter your full name"
            />

            <mat-icon matSuffix>badge</mat-icon>

            <mat-error *ngIf="form.controls['name'].hasError('required')">
              Full name is required
            </mat-error>

          </mat-form-field>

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
              placeholder="Create a password"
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

            <mat-error *ngIf="form.controls['password'].hasError('minlength')">
              Password must be at least 6 characters
            </mat-error>

          </mat-form-field>

          <!-- SUBMIT -->
          <button
            mat-flat-button
            color="primary"
            class="register-btn"
            type="submit"
            [disabled]="loading || form.invalid"
          >

            <mat-spinner
              *ngIf="loading"
              diameter="22"
            ></mat-spinner>

            <span *ngIf="!loading">
              Create Account
            </span>

          </button>

        </form>

        <div class="bottom-text">

          Already have an account?

          <a routerLink="/login">
            Sign In
          </a>

        </div>

      </mat-card>

    </div>
  `,
  styles: [`
    .auth-shell{
      min-height:100vh;

      display:grid;
      grid-template-columns:1fr 500px;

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
      width:88px;
      height:88px;
      border-radius:26px;

      display:flex;
      align-items:center;
      justify-content:center;

      background:
        linear-gradient(135deg,#4f46e5,#7c3aed);

      color:white;

      box-shadow:
        0 18px 35px rgba(79,70,229,0.3);

      margin-bottom:28px;
    }

    .brand-logo mat-icon{
      font-size:42px;
      width:42px;
      height:42px;
    }

    .auth-brand h1{
      margin:0;

      font-size:56px;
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

      padding:42px;

      display:flex;
      flex-direction:column;
      justify-content:center;

      box-shadow:
        0 20px 40px rgba(0,0,0,0.08) !important;

      border:1px solid rgba(255,255,255,0.7);

      backdrop-filter:blur(10px);
    }

    .auth-header{
      text-align:center;
      margin-bottom:28px;
    }

    .register-icon{
      width:74px;
      height:74px;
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

    .register-icon mat-icon{
      font-size:36px;
      width:36px;
      height:36px;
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
      gap:18px;
    }

    .full-width{
      width:100%;
    }

    .register-btn{
      height:52px;

      border-radius:14px;

      margin-top:10px;

      font-size:16px;
      font-weight:600;

      display:flex;
      align-items:center;
      justify-content:center;
      gap:10px;
    }

    .bottom-text{
      margin-top:28px;

      text-align:center;

      color:#6b7280;
      font-size:14px;
    }

    .bottom-text a{
      color:#4f46e5;
      text-decoration:none;
      font-weight:600;
      margin-left:4px;
    }

    .bottom-text a:hover{
      text-decoration:underline;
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
        width:100%;
        max-width:500px;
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
export class RegisterComponent {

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
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(6)
        ]
      ]
    });
  }

  async submit() {

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      return;
    }

    try {

      this.loading = true;

      await this.api.post(
        '/auth/register',
        this.form.value
      );

      this.notify.success(
        'Account created successfully'
      );

      this.router.navigate(['/login']);

    } catch (err: any) {

      this.notify.error(
        err?.error?.message || 'Register failed'
      );

    } finally {

      this.loading = false;
    }
  }
}