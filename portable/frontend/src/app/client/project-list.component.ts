import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../shared/api.service';
import { getUserRoleId } from '../shared/jwt.util';

import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatDividerModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    RouterLink
  ],
  template: `
    <div class="page-shell">

      <div class="page-header">
        <div>
          <h1>Projects</h1>
          <p>Manage and monitor all your active projects</p>
        </div>

        <div class="header-actions">
          <button mat-stroked-button color="primary" (click)="refresh()">
            <mat-icon>refresh</mat-icon>
            Refresh
          </button>

          <a *ngIf="canManageProject" mat-flat-button color="primary" [routerLink]="['/projects/create']">
            <mat-icon>add</mat-icon>
            Create Project
          </a>
        </div>
      </div>

      <div class="loading-wrapper" *ngIf="loading">
        <mat-spinner diameter="50"></mat-spinner>
      </div>

      <div class="empty-state" *ngIf="!loading && projects.length === 0">
        <mat-icon>folder_off</mat-icon>
        <h2>No Projects Found</h2>
        <p>Start by creating your first project</p>
        <a *ngIf="canManageProject" mat-flat-button color="primary" [routerLink]="['/projects/create']">
          <mat-icon>add</mat-icon>
          Create Project
        </a>
      </div>

      <div class="card-grid" *ngIf="!loading && projects.length > 0">
        <mat-card class="project-card" *ngFor="let project of projects">
          <div class="card-top">
            <div class="project-icon"><mat-icon>folder_open</mat-icon></div>
            <button mat-icon-button class="menu-btn"><mat-icon>more_vert</mat-icon></button>
          </div>

          <div class="card-content">
            <h2>{{ project.name }}</h2>
            <p>{{ project.description || 'No description available for this project.' }}</p>
          </div>

          <mat-divider></mat-divider>

          <div class="card-footer">
            <mat-chip highlighted color="primary">Active</mat-chip>
            <div class="footer-actions">
              <button mat-button color="primary" [routerLink]="['/tasks']" [queryParams]="{ projectId: project.id }">View</button>
              <button mat-button color="accent" *ngIf="canManageProject" [routerLink]="['/projects', project.id, 'edit']">Edit</button>
              <button mat-button color="warn" *ngIf="canManageProject" (click)="deleteProject(project)">Delete</button>
            </div>
          </div>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .page-shell{ min-height:100vh; padding:32px; background: linear-gradient(135deg,#f5f7ff 0%,#eef2ff 100%); }
    .page-header{ display:flex; justify-content:space-between; align-items:center; gap:20px; margin-bottom:28px; flex-wrap:wrap; }
    .page-header h1{ margin:0; font-size:36px; font-weight:800; color:#111827; }
    .page-header p{ margin:8px 0 0; color:#6b7280; font-size:15px; }
    .header-actions{ display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
    .card-grid{ display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap:24px; }
    .project-card{ border-radius:28px; padding:24px; transition:0.25s ease; cursor:pointer; overflow:hidden; box-shadow:0 12px 32px rgba(0,0,0,0.08) !important; }
    .project-card:hover{ transform:translateY(-6px); box-shadow:0 18px 40px rgba(0,0,0,0.12) !important; }
    .card-top{ display:flex; justify-content:space-between; align-items:center; margin-bottom:22px; }
    .project-icon{ width:68px; height:68px; border-radius:22px; display:flex; align-items:center; justify-content:center; background: linear-gradient(135deg,#4f46e5,#7c3aed); color:white; box-shadow:0 12px 24px rgba(79,70,229,0.3); }
    .project-icon mat-icon{ font-size:34px; width:34px; height:34px; }
    .card-content h2{ margin:0; font-size:22px; font-weight:700; color:#111827; }
    .card-content p{ margin-top:14px; color:#6b7280; line-height:1.7; font-size:14px; min-height:72px; }
    .card-footer{ margin-top:18px; display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; padding-top:18px; border-top:1px solid #f0f0f0; }
    .footer-actions{ display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
    .loading-wrapper{ display:flex; justify-content:center; align-items:center; padding:80px 0; }
    .empty-state{ text-align:center; padding:100px 20px; color:#6b7280; }
    .empty-state mat-icon{ font-size:90px; width:90px; height:90px; margin-bottom:18px; opacity:0.7; }
    .empty-state h2{ margin:0; font-size:28px; color:#111827; }
    .empty-state p{ margin-top:12px; }
    button[mat-flat-button], a[mat-flat-button]{ height:44px; border-radius:12px; padding:0 20px; font-weight:600; display:flex; align-items:center; gap:8px; transition:0.2s ease; }
    button[mat-flat-button]:hover, a[mat-flat-button]:hover{ transform:translateY(-2px); }
    button[mat-stroked-button]{ height:44px; border-radius:12px; padding:0 20px; font-weight:600; display:flex; align-items:center; gap:8px; }
    .mdc-button__ripple, .mat-mdc-button-persistent-ripple, .mat-mdc-focus-indicator, .mat-ripple, .mat-mdc-button-touch-target{ display:none !important; width:0 !important; height:0 !important; margin:0 !important; padding:0 !important; }
    @media (max-width: 768px){ .page-shell{ padding:20px; } .card-grid{ grid-template-columns:1fr; } }
  `]
})
export class ProjectListComponent implements OnInit {

  projects: any[] = [];

  loading = true;

  canManageProject = false;

  constructor(private api: ApiService) {}

  async ngOnInit() {
    try {
      const roleId = getUserRoleId();
      // Only admin (1) and manager (2) can manage projects
      this.canManageProject = roleId === 1 || roleId === 2;
      this.projects = await this.api.get('/projects');
    } finally {
      this.loading = false;
    }
  }

  async refresh() {
    this.loading = true;
    try { this.projects = await this.api.get('/projects'); } finally { this.loading = false; }
  }

  async deleteProject(project: any) {
    if (!confirm('Delete this project?')) return;
    try {
      await this.api.delete(`/projects/${project.id}`);
      this.projects = this.projects.filter(p => p.id !== project.id);
    } catch (e) {}
  }
}
