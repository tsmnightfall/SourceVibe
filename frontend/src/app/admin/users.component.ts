import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../shared/api.service';
import { getUserRoleId } from '../shared/jwt.util';

import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { NotificationService } from '../shared/notification.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatDividerModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule
  ],
  template: `
    <div class="page-shell">
      <!-- PAGE HEADER -->
      <div class="page-header">
        <div class="header-left">
          <h1>Manage Users</h1>
          <p>View and manage all system users</p>
        </div>
        <button *ngIf="currentRoleId === 1" mat-flat-button color="primary" (click)="showAdd = !showAdd">
          <mat-icon>{{ showAdd ? 'close' : 'person_add' }}</mat-icon>
          {{ showAdd ? 'Cancel' : 'Add User' }}
        </button>
      </div>

      <!-- MAIN CARD -->
      <mat-card class="users-card">
        <!-- HEADER ROW -->
        <div class="card-header">
          <div class="header-icon">
            <mat-icon>groups</mat-icon>
          </div>
          <div class="header-info">
            <h2>User Directory</h2>
            <p>{{ users.length }} user{{ users.length !== 1 ? 's' : '' }} total</p>
          </div>
        </div>

        <mat-divider></mat-divider>

        <!-- ADD FORM -->
        <div *ngIf="showAdd" class="add-section">
          <div class="add-title">
            <mat-icon>person_add</mat-icon>
            <span>Create New User</span>
          </div>
          <div class="add-form">
            <mat-form-field appearance="outline">
              <mat-label>Full Name</mat-label>
              <input matInput [(ngModel)]="newUser.name" placeholder="John Doe">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Email Address</mat-label>
              <input matInput type="email" [(ngModel)]="newUser.email" placeholder="john@example.com">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Password</mat-label>
              <input matInput type="password" [(ngModel)]="newUser.password" placeholder="Enter password">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Role</mat-label>
              <mat-select [(value)]="newUser.roleId">
                <mat-option *ngFor="let r of rolesFiltered" [value]="r.id">{{ r.name }}</mat-option>
              </mat-select>
            </mat-form-field>
            <button mat-flat-button color="primary" (click)="createUser()" class="create-btn">
              <mat-icon>check</mat-icon>
              Create User
            </button>
          </div>
        </div>

        <!-- LOADING -->
        <div *ngIf="loading" class="loading-section">
          <mat-spinner diameter="50"></mat-spinner>
        </div>

        <!-- USERS LIST -->
        <div *ngIf="!loading && users.length > 0" class="users-list">
          <div *ngFor="let user of users; let last = last" class="user-row">
            <div class="row-content">
              <!-- AVATAR -->
              <div class="avatar">
                {{ user.name?.charAt(0)?.toUpperCase() || 'U' }}
              </div>

              <!-- USER INFO -->
              <div class="user-info">
                <div class="info-name">
                  <span class="name">{{ user.name }}</span>
                </div>
                <div class="info-details">
                  <span class="email">{{ user.email }}</span>
                </div>
              </div>

              <!-- ROLE CHIP -->
              <div class="role-section">
                <mat-chip color="primary" highlighted>
                  {{ user.role?.name || 'Unknown' }}
                </mat-chip>
              </div>

              <!-- ACTIONS -->
              <div class="actions-section">
                <ng-container *ngIf="currentRoleId === 1 && user.roleId > currentRoleId">
                  <mat-form-field appearance="outline" class="role-select">
                    <mat-select [value]="user.roleId" (selectionChange)="changeRole(user, $event.value)">
                      <mat-option *ngFor="let r of roles" [value]="r.id">{{ r.name }}</mat-option>
                    </mat-select>
                  </mat-form-field>
                  <button mat-icon-button color="warn" (click)="deleteUser(user)" matTooltip="Delete user">
                    <mat-icon>delete_outline</mat-icon>
                  </button>
                </ng-container>
              </div>
            </div>
            <mat-divider *ngIf="!last" class="row-divider"></mat-divider>
          </div>
        </div>

        <!-- EMPTY STATE -->
        <div *ngIf="!loading && users.length === 0" class="empty-state">
          <div class="empty-icon">
            <mat-icon>group_off</mat-icon>
          </div>
          <h3>No Users Found</h3>
          <p>There are no users in the system yet.</p>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    * {
      box-sizing: border-box;
    }

    .page-shell {
      padding: 32px;
      min-height: 100vh;
      background: linear-gradient(135deg, #f5f7ff 0%, #eef2ff 100%);
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
      gap: 24px;
    }

    .header-left {
      flex: 1;
    }

    .page-header h1 {
      margin: 0;
      font-size: 32px;
      font-weight: 700;
      color: #111827;
    }

    .page-header p {
      margin: 8px 0 0;
      font-size: 14px;
      color: #6b7280;
    }

    .users-card {
      border-radius: 20px;
      padding: 0;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08) !important;
      overflow: hidden;
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 24px;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
    }

    .header-icon {
      width: 56px;
      height: 56px;
      border-radius: 14px;
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .header-icon mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .header-info h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: #111827;
    }

    .header-info p {
      margin: 4px 0 0;
      font-size: 13px;
      color: #6b7280;
    }

    /* ADD SECTION */
    .add-section {
      padding: 24px;
      background: #f9fafb;
      border-bottom: 1px solid #e5e7eb;
    }

    .add-title {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
      font-size: 14px;
      font-weight: 600;
      color: #374151;
    }

    .add-title mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .add-form {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      align-items: flex-end;
    }

    .add-form mat-form-field {
      width: 100%;
    }

    .add-form .create-btn {
      height: 56px;
      border-radius: 8px;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    /* LOADING */
    .loading-section {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 60px 24px;
    }

    /* USERS LIST */
    .users-list {
      padding: 0;
    }

    .user-row {
      padding: 0;
    }

    .row-content {
      display: grid;
      grid-template-columns: auto 1fr auto auto;
      align-items: center;
      gap: 20px;
      padding: 16px 24px;
    }

    .avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      color: white;
      font-weight: 700;
      font-size: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .info-name .name {
      font-weight: 600;
      font-size: 15px;
      color: #111827;
    }

    .info-details .email {
      font-size: 13px;
      color: #6b7280;
    }

    .role-section {
      display: flex;
      align-items: center;
    }

    .role-section mat-chip {
      border-radius: 20px;
    }

    .actions-section {
      display: flex;
      align-items: center;
      gap: 8px;
      justify-self: end;
    }

    .role-select {
      max-width: 140px;
    }

    .row-divider {
      grid-column: 1 / -1;
    }

    /* EMPTY STATE */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 80px 24px;
      text-align: center;
      color: #6b7280;
    }

    .empty-icon {
      width: 80px;
      height: 80px;
      border-radius: 20px;
      background: #f3f4f6;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 20px;
    }

    .empty-icon mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: #9ca3af;
    }

    .empty-state h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #111827;
    }

    .empty-state p {
      margin: 8px 0 0;
      font-size: 14px;
    }

    /* BUTTONS */
    button[mat-flat-button],
    button[mat-icon-button] {
      border-radius: 8px;
    }

    button[mat-flat-button] {
      height: 44px;
      padding: 0 20px;
      font-weight: 600;
    }

    /* RESPONSIVE */
    @media (max-width: 1024px) {
      .row-content {
        grid-template-columns: auto 1fr;
        gap: 16px;
      }

      .role-section,
      .actions-section {
        grid-column: 1 / -1;
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px solid #f3f4f6;
      }
    }

    @media (max-width: 768px) {
      .page-shell {
        padding: 16px;
      }

      .page-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .page-header button {
        align-self: flex-end;
      }

      .row-content {
        grid-template-columns: auto 1fr;
      }

      .add-form {
        grid-template-columns: 1fr;
      }

      .add-form .create-btn {
        grid-column: 1;
      }
    }
  `]
})
export class UsersComponent implements OnInit {

  users: any[] = [];
  loading = true;
  roles: any[] = [];
  currentRoleId: number | null = null;
  showAdd = false;
  newUser: any = { name: '', email: '', password: '', roleId: null };
  rolesFiltered: any[] = [];

  constructor(private api: ApiService, private notify: NotificationService) {}

  async ngOnInit() {

    try {

      this.currentRoleId = getUserRoleId();
      this.users = await this.api.get('/admin/users');
      try { this.roles = await this.api.get('/admin/roles'); } catch (e) {}
      this.rolesFiltered = this.roles.filter((r:any) => r.id > (this.currentRoleId || 0));

    } finally {

      this.loading = false;

    }
  }

  async changeRole(user: any, roleId: number) {
    try {
      await this.api.put(`/admin/users/${user.id}/role`, { roleId });
      user.roleId = roleId;
      const role = this.roles.find((r:any) => r.id === roleId);
      user.role = { name: role?.name };
    } catch (e) {
      // handled by ApiService
    }
  }

  async createUser() {
    try {
      const payload = { ...this.newUser };
      await this.api.post('/admin/users', payload);
      this.notify.success('User created');
      this.showAdd = false;
      this.newUser = { name: '', email: '', password: '', roleId: null };
      this.users = await this.api.get('/admin/users');
    } catch (e) {}
  }

  async deleteUser(user: any) {
    if (!confirm('Delete this user?')) return;
    try {
      await this.api.delete(`/admin/users/${user.id}`);
      this.users = this.users.filter(u => u.id !== user.id);
    } catch (e) {}
  }
}