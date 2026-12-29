import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../shared/api.service';

import { MatCardModule } from '@angular/material/card';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatButtonModule
  ],
  template: `
    <div class="page-shell">

      <!-- HEADER -->
      <div class="dashboard-header">

        <div>
          <h1>Admin Dashboard</h1>
          <p>Monitor your platform statistics and activity.</p>
        </div>

        <button mat-flat-button color="primary">
          <mat-icon>refresh</mat-icon>
          Refresh
        </button>

      </div>

      <!-- LOADING -->
      <div class="loading-wrapper" *ngIf="loading">
        <mat-spinner diameter="50"></mat-spinner>
      </div>

      <!-- CONTENT -->
      <div *ngIf="!loading">

        <!-- STATS GRID -->
        <div class="dashboard-grid">

          <mat-card
            class="dashboard-card"
            *ngFor="let item of statsList"
            (click)="open(item.label)"
          >

            <div class="card-top">

              <div class="icon-box">
                <mat-icon>{{ item.icon }}</mat-icon>
              </div>

              <div class="card-menu">
                <mat-icon>more_horiz</mat-icon>
              </div>

            </div>

            <div class="card-content">

              <h3>{{ item.label }}</h3>

              <p>{{ item.value }}</p>

              <span class="growth">
                <mat-icon>trending_up</mat-icon>
                +12% this month
              </span>

            </div>

          </mat-card>

        </div>

        <!-- EXTRA SECTION -->
        <div class="bottom-grid">

          <mat-card class="activity-card">

            <div class="section-header">
              <h2>Recent Activity</h2>
              <button mat-button color="primary">View All</button>
            </div>

            <div class="activity-item">
              <div class="activity-icon blue">
                <mat-icon>person_add</mat-icon>
              </div>

              <div>
                <h4>New user registered</h4>
                <p>2 minutes ago</p>
              </div>
            </div>

            <div class="activity-item">
              <div class="activity-icon green">
                <mat-icon>folder_open</mat-icon>
              </div>

              <div>
                <h4>Project created</h4>
                <p>15 minutes ago</p>
              </div>
            </div>

            <div class="activity-item">
              <div class="activity-icon orange">
                <mat-icon>task_alt</mat-icon>
              </div>

              <div>
                <h4>Task completed</h4>
                <p>1 hour ago</p>
              </div>
            </div>

          </mat-card>

          <mat-card class="summary-card">

            <h2>System Summary</h2>

            <div class="summary-item">
              <span>Total Users</span>
              <strong>{{ stats.users || 0 }}</strong>
            </div>

            <div class="summary-item">
              <span>Active Projects</span>
              <strong>{{ stats.projects || 0 }}</strong>
            </div>

            <div class="summary-item">
              <span>Total Tasks</span>
              <strong>{{ stats.tasks || 0 }}</strong>
            </div>

            <div class="summary-item">
              <span>Notifications</span>
              <strong>{{ stats.notifications || 0 }}</strong>
            </div>

          </mat-card>

        </div>

      </div>

    </div>
  `,
  styles: [`
    .page-shell{
      min-height:100vh;
      padding:32px;
      background:
        linear-gradient(135deg,#f5f7ff 0%,#eef2ff 100%);
    }

    .dashboard-header{
      display:flex;
      justify-content:space-between;
      align-items:center;
      margin-bottom:28px;
      gap:16px;
      flex-wrap:wrap;
    }

    .dashboard-header h1{
      margin:0;
      font-size:34px;
      font-weight:700;
      color:#111827;
    }

    .dashboard-header p{
      margin:6px 0 0;
      color:#6b7280;
      font-size:15px;
    }

    .dashboard-grid{
      display:grid;
      grid-template-columns:
        repeat(auto-fit, minmax(240px, 1fr));
      gap:24px;
    }

    .dashboard-card{
      position:relative;
      overflow:hidden;
      border-radius:24px;
      padding:24px;
      transition:0.25s ease;
      cursor:pointer;

      box-shadow:
        0 10px 30px rgba(0,0,0,0.08) !important;
    }

    .dashboard-card:hover{
      transform:translateY(-6px);
    }

    .card-top{
      display:flex;
      justify-content:space-between;
      align-items:center;
      margin-bottom:24px;
    }

    .icon-box{
      width:64px;
      height:64px;
      border-radius:20px;

      display:flex;
      align-items:center;
      justify-content:center;

      background:
        linear-gradient(135deg,#4f46e5,#7c3aed);

      color:white;

      box-shadow:
        0 10px 20px rgba(79,70,229,0.3);
    }

    .icon-box mat-icon{
      font-size:32px;
      width:32px;
      height:32px;
    }

    .card-menu{
      color:#9ca3af;
    }

    .card-content h3{
      margin:0;
      color:#6b7280;
      font-size:15px;
      font-weight:500;
    }

    .card-content p{
      margin:12px 0;
      font-size:42px;
      font-weight:700;
      color:#111827;
      line-height:1;
    }

    .growth{
      display:flex;
      align-items:center;
      gap:6px;
      color:#10b981;
      font-size:14px;
      font-weight:600;
    }

    .growth mat-icon{
      font-size:18px;
      width:18px;
      height:18px;
    }

    .bottom-grid{
      margin-top:28px;

      display:grid;
      grid-template-columns:2fr 1fr;
      gap:24px;
    }

    .activity-card,
    .summary-card{
      border-radius:24px;
      padding:24px;

      box-shadow:
        0 10px 30px rgba(0,0,0,0.08) !important;
    }

    .section-header{
      display:flex;
      justify-content:space-between;
      align-items:center;
      margin-bottom:20px;
    }

    .section-header h2,
    .summary-card h2{
      margin:0;
      font-size:22px;
      font-weight:700;
      color:#111827;
    }

    .activity-item{
      display:flex;
      align-items:center;
      gap:16px;
      padding:16px 0;
      border-bottom:1px solid #f1f5f9;
    }

    .activity-item:last-child{
      border-bottom:none;
    }

    .activity-icon{
      width:48px;
      height:48px;
      border-radius:14px;

      display:flex;
      align-items:center;
      justify-content:center;

      color:white;
    }

    .activity-icon.blue{
      background:linear-gradient(135deg,#3b82f6,#2563eb);
    }

    .activity-icon.green{
      background:linear-gradient(135deg,#10b981,#059669);
    }

    .activity-icon.orange{
      background:linear-gradient(135deg,#f59e0b,#d97706);
    }

    .activity-item h4{
      margin:0;
      font-size:16px;
      font-weight:600;
      color:#111827;
    }

    .activity-item p{
      margin:4px 0 0;
      color:#6b7280;
      font-size:14px;
    }

    .summary-item{
      display:flex;
      justify-content:space-between;
      align-items:center;

      padding:16px 0;

      border-bottom:1px solid #f1f5f9;
    }

    .summary-item:last-child{
      border-bottom:none;
    }

    .summary-item span{
      color:#6b7280;
      font-size:15px;
    }

    .summary-item strong{
      font-size:20px;
      color:#111827;
    }

    .loading-wrapper{
      display:flex;
      justify-content:center;
      align-items:center;
      padding:60px 0;
    }

    button[mat-flat-button]{
      border-radius:12px;
      height:44px;
      padding:0 18px;
      font-weight:600;
    }

    @media (max-width: 992px){

      .bottom-grid{
        grid-template-columns:1fr;
      }
    }

    @media (max-width: 768px){

      .page-shell{
        padding:20px;
      }

      .dashboard-header{
        align-items:flex-start;
      }

      .card-content p{
        font-size:36px;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {

  loading = true;

  stats: any = {};

  statsList: Array<{
    label: string;
    value: number;
    icon: string;
  }> = [];

  constructor(private api: ApiService, private router: Router) {}

  async ngOnInit() {

    try {

      const response: any =
        await this.api.get('/dashboard/stats');

      this.stats = response;

      this.statsList = [
        {
          label: 'Users',
          value: this.stats.users || 0,
          icon: 'groups'
        },
        {
          label: 'Projects',
          value: this.stats.projects || 0,
          icon: 'folder_open'
        },
        {
          label: 'Tasks',
          value: this.stats.tasks || 0,
          icon: 'task'
        },
        {
          label: 'Comments',
          value: this.stats.comments || 0,
          icon: 'chat'
        },
        {
          label: 'Notifications',
          value: this.stats.notifications || 0,
          icon: 'notifications'
        }
      ];

    } finally {

      this.loading = false;

    }
  }

  open(label: string) {
    const key = label.toLowerCase();
    if (key.includes('user')) return this.router.navigate(['/admin/users']);
    if (key.includes('project')) return this.router.navigate(['/projects']);
    if (key.includes('task')) return this.router.navigate(['/tasks']);
    if (key.includes('comment')) return this.router.navigate(['/tasks']);
    this.router.navigate(['/admin/dashboard']);
  }
}