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
        <button *ngIf="currentRoleId === 1" mat-flat-button color="primary" (click)="showAdd = !showAdd" class="add-user-btn">
          <mat-icon>{{ showAdd ? 'close' : 'person_add' }}</mat-icon>
          {{ showAdd ? 'CANCEL' : 'ADD USER' }}
        </button>
      </div>

      <!-- MAIN CARD -->
      <mat-card class="users-card">

        <!-- CARD TOP ROW: icon + title + search -->
        <div class="card-top">
          <div class="card-title-area">
            <div class="header-icon">
              <mat-icon>groups</mat-icon>
            </div>
            <div class="header-info">
              <h2>User Directory</h2>
              <p>{{ filteredUsers.length }} user{{ filteredUsers.length !== 1 ? 's' : '' }} total</p>
            </div>
          </div>
          <div class="search-wrap">
            <mat-icon class="search-icon">search</mat-icon>
            <input
              class="search-input"
              type="text"
              placeholder="Search"
              [(ngModel)]="searchQuery"
              (ngModelChange)="applyFilter()"
            />
          </div>
        </div>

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

        <!-- TABLE -->
        <div *ngIf="!loading && filteredUsers.length > 0" class="table-wrap">
          <table class="users-table">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email</th>
                <th>Role </th>
                <th *ngIf="currentRoleId === 1">Update Role</th>
                <th *ngIf="currentRoleId === 1">Delete</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of filteredUsers" [class.alt-row]="filteredUsers.indexOf(user) % 2 === 1">
                <!-- NAME -->
                <td class="name-cell">
                  <div class="avatar" [ngClass]="getRoleClass(user.role?.name)">
                    {{ user.name?.charAt(0)?.toUpperCase() || 'U' }}
                  </div>
                  <span class="name-text">{{ user.name }}</span>
                </td>

                <!-- EMAIL -->
                <td class="email-cell">{{ user.email }}</td>

                <!-- ROLE CHIP -->
                <td class="role-cell">
                  <span class="role-chip" [ngClass]="getRoleClass(user.role?.name)">
                    {{ user.role?.name || 'Unknown' }}
                  </span>
                </td>

                <!-- CHANGE ROLE -->
                <td *ngIf="currentRoleId === 1" class="select-cell">
                  <ng-container *ngIf="user.roleId > currentRoleId; else noAction">
                    <div class="role-update-wrap">
                      <div class="role-select-wrap">
                        <select 
                          class="role-select" 
                          [(ngModel)]="pendingRoleUpdates[user.id]"
                          (change)="onRoleSelect(user, pendingRoleUpdates[user.id])"
                        >
                          <option *ngFor="let r of roles" [value]="r.id">{{ r.name }}</option>
                        </select>
                        
                      </div>
                      <button
                        *ngIf="pendingRoleUpdates[user.id] && pendingRoleUpdates[user.id] !== user.roleId"
                        class="save-btn"
                        (click)="saveRoleChange(user)"
                        [disabled]="savingRoleFor === user.id"
                      >
                        <mat-icon *ngIf="savingRoleFor !== user.id">check</mat-icon>
                        <mat-spinner *ngIf="savingRoleFor === user.id" diameter="16"></mat-spinner>
                      </button>
                    </div>
                  </ng-container>
                  <ng-template #noAction>
                    <span class="no-action">—</span>
                  </ng-template>
                </td>

                <!-- DELETE -->
                <td *ngIf="currentRoleId === 1" class="delete-cell">
                  <button
                    *ngIf="user.roleId > currentRoleId; else noDelete"
                    class="delete-btn"
                    (click)="deleteUser(user)"
                    title="Delete user"
                  >
                    <mat-icon>delete_outline</mat-icon>
                  </button>
                  <ng-template #noDelete>
                    <span class="no-action">—</span>
                  </ng-template>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- EMPTY STATE -->
        <div *ngIf="!loading && filteredUsers.length === 0" class="empty-state">
          <div class="empty-icon">
            <mat-icon>group_off</mat-icon>
          </div>
          <h3>No Users Found</h3>
          <p>There are no users matching your search.</p>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    * { box-sizing: border-box; }

    /* ── SHELL ── */
    .page-shell {
      padding: 32px;
      min-height: 100vh;
      background: linear-gradient(135deg, #f5f7ff 0%, #eef2ff 100%);
      font-family: 'Segoe UI', sans-serif;
    }

    /* ── HEADER ── */
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 28px;
      gap: 16px;
    }

    .header-left { flex: 1; }

    .page-header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
      color: #111827;
    }

    .page-header p {
      margin: 6px 0 0;
      font-size: 13px;
      color: #6b7280;
    }

    .add-user-btn {
      background: #3b5bdb !important;
      color: #fff !important;
      border-radius: 10px !important;
      height: 44px !important;
      padding: 0 20px !important;
      font-weight: 700 !important;
      font-size: 13px !important;
      letter-spacing: 0.5px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* ── CARD ── */
    .users-card {
      border-radius: 18px !important;
      padding: 0 !important;
      box-shadow: 0 4px 24px rgba(0,0,0,0.07) !important;
      overflow: hidden;
      background: #fff;
    }

    /* ── CARD TOP ROW ── */
    .card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px 24px 16px;
      gap: 16px;
      flex-wrap: wrap;
    }

    .card-title-area {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .header-icon {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .header-icon mat-icon {
      font-size: 26px;
      width: 26px;
      height: 26px;
    }

    .header-info h2 {
      margin: 0;
      font-size: 17px;
      font-weight: 700;
      color: #111827;
    }

    .header-info p {
      margin: 3px 0 0;
      font-size: 12px;
      color: #9ca3af;
    }

    /* ── SEARCH ── */
    .search-wrap {
      display: flex;
      align-items: center;
      border: 1.5px solid #e5e7eb;
      border-radius: 10px;
      padding: 8px 14px;
      gap: 8px;
      background: #fff;
      min-width: 200px;
    }

    .search-wrap:focus-within {
      border-color: #4f46e5;
    }

    .search-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #9ca3af;
    }

    .search-input {
      border: none;
      outline: none;
      font-size: 13px;
      color: #374151;
      width: 100%;
      background: transparent;
    }

    .search-input::placeholder { color: #c0c4cc; }

    /* ── ADD FORM ── */
    .add-section {
      padding: 20px 24px;
      background: #f9fafb;
      border-top: 1px solid #f0f0f0;
      border-bottom: 1px solid #f0f0f0;
    }

    .add-title {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 14px;
      font-size: 14px;
      font-weight: 600;
      color: #374151;
    }

    .add-title mat-icon { font-size: 18px; width: 18px; height: 18px; }

    .add-form {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 14px;
      align-items: flex-end;
    }

    .add-form mat-form-field { width: 100%; }

    .create-btn {
      height: 56px;
      border-radius: 8px;
      font-weight: 600;
    }

    /* ── LOADING ── */
    .loading-section {
      display: flex;
      justify-content: center;
      padding: 60px 24px;
    }

    /* ── TABLE ── */
    .table-wrap {
      overflow-x: auto;
    }

    .users-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }

    .users-table thead tr {
      background: #f8f9fb;
    }

    .users-table th {
      text-align: left;
      padding: 14px 20px;
      font-size: 12.5px;
      font-weight: 600;
      color: #6b7280;
      border-bottom: 1.5px solid #f0f0f0;
      white-space: nowrap;
    }

    .users-table tbody tr {
      transition: background 0.15s;
    }

    .users-table tbody tr:hover {
      background: #f5f7ff;
    }

    .users-table tbody tr.alt-row {
      background: #fafbff;
    }

    .users-table tbody tr.alt-row:hover {
      background: #f0f3ff;
    }

    .users-table td {
      padding: 13px 20px;
      border-bottom: 1px solid #f3f4f6;
      vertical-align: middle;
      color: #374151;
    }

    /* ── NAME CELL ── */
    .name-cell {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      color: white;
      font-weight: 700;
      font-size: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .avatar.role-admin    { background: #4b5563; }
    .avatar.role-manager  { background: #0d9488; }
    .avatar.role-client   { background: #6d8fcc; }
    .avatar.role-default  { background: #9ca3af; }

    .name-text {
      font-weight: 600;
      color: #111827;
    }

    /* ── ROLE CHIP ── */
    .role-chip {
      display: inline-block;
      padding: 4px 14px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.2px;
    }

    .role-chip.role-admin {
      background: #374151;
      color: #fff;
    }

    .role-chip.role-manager {
      background: #0d9488;
      color: #fff;
    }

    .role-chip.role-client {
      background: #bfdbfe;
      color: #1d4ed8;
    }

    .role-chip.role-default {
      background: #e5e7eb;
      color: #6b7280;
    }

    /* ── ROLE SELECT ── */
    .select-cell { min-width: 200px; }

    .role-update-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .role-select-wrap {
      position: relative;
      display: inline-flex;
      align-items: center;
      flex: 1;
    }

    .role-select {
      appearance: none;
      -webkit-appearance: none;
      border: 1.5px solid #d1d5db;
      border-radius: 8px;
      padding: 7px 36px 7px 12px;
      font-size: 13px;
      color: #374151;
      background: #fff;
      cursor: pointer;
      min-width: 120px;
      outline: none;
      transition: border-color 0.15s;
    }

    .role-select:focus { border-color: #4f46e5; }

    .select-arrow {
      position: absolute;
      right: 8px;
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #9ca3af;
      pointer-events: none;
    }

    .save-btn {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      border: 1.5px solid #86efac;
      background: #f0fdf4;
      color: #16a34a;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: background 0.15s, border-color 0.15s;
      flex-shrink: 0;
    }

    .save-btn:hover:not(:disabled) {
      background: #dcfce7;
      border-color: #16a34a;
    }

    .save-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .save-btn mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    /* ── DELETE BTN ── */
    .delete-cell { width: 60px; text-align: center; }

    .delete-btn {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      border: 1.5px solid #fecaca;
      background: #fff5f5;
      color: #ef4444;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: background 0.15s, border-color 0.15s;
    }

    .delete-btn:hover {
      background: #fee2e2;
      border-color: #ef4444;
    }

    .delete-btn mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .no-action { color: #d1d5db; font-size: 18px; }

    /* ── EMPTY ── */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 80px 24px;
      text-align: center;
      color: #6b7280;
    }

    .empty-icon {
      width: 72px;
      height: 72px;
      border-radius: 18px;
      background: #f3f4f6;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;
    }

    .empty-icon mat-icon {
      font-size: 36px;
      width: 36px;
      height: 36px;
      color: #9ca3af;
    }

    .empty-state h3 {
      margin: 0;
      font-size: 17px;
      font-weight: 600;
      color: #111827;
    }

    .empty-state p {
      margin: 8px 0 0;
      font-size: 13px;
    }

    /* ── RESPONSIVE ── */
    @media (max-width: 768px) {
      .page-shell { padding: 16px; }

      .page-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .card-top {
        flex-direction: column;
        align-items: flex-start;
      }

      .search-wrap { width: 100%; }

      .add-form { grid-template-columns: 1fr; }
    }
  `]
})
export class UsersComponent implements OnInit {

  users: any[] = [];
  filteredUsers: any[] = [];
  loading = true;
  roles: any[] = [];
  currentRoleId: number | null = null;
  showAdd = false;
  searchQuery = '';
  newUser: any = { name: '', email: '', password: '', roleId: null };
  rolesFiltered: any[] = [];
  pendingRoleUpdates: { [userId: number]: number } = {};
  savingRoleFor: number | null = null;

  constructor(private api: ApiService, private notify: NotificationService) {}

  async ngOnInit() {
    try {
      this.currentRoleId = getUserRoleId();
      this.users = await this.api.get('/admin/users');
      this.filteredUsers = [...this.users];
      // Initialize pending role updates with current role values
      this.users.forEach((user: any) => {
        this.pendingRoleUpdates[user.id] = user.roleId;
      });
      try { this.roles = await this.api.get('/admin/roles'); } catch (e) {}
      this.rolesFiltered = this.roles.filter((r: any) => r.id > (this.currentRoleId || 0));
    } finally {
      this.loading = false;
    }
  }

  applyFilter() {
    const q = this.searchQuery.trim().toLowerCase();
    this.filteredUsers = q
      ? this.users.filter(u =>
          u.name?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q) ||
          u.role?.name?.toLowerCase().includes(q)
        )
      : [...this.users];
  }

  getRoleClass(roleName: string | undefined): string {
    if (!roleName) return 'role-default';
    const n = roleName.toLowerCase();
    if (n === 'admin') return 'role-admin';
    if (n === 'manager') return 'role-manager';
    if (n === 'client') return 'role-client';
    return 'role-default';
  }

  onRoleSelect(user: any, roleId: number) {
    this.pendingRoleUpdates[user.id] = roleId;
  }

  async saveRoleChange(user: any) {
    const newRoleId = this.pendingRoleUpdates[user.id];
    if (!newRoleId || newRoleId === user.roleId) return;

    this.savingRoleFor = user.id;
    try {
      await this.api.put(`/admin/users/${user.id}/role`, { roleId: newRoleId });
      user.roleId = newRoleId;
      const role = this.roles.find((r: any) => r.id === newRoleId);
      user.role = { name: role?.name };
      // Reset pending update to new role value
      this.pendingRoleUpdates[user.id] = newRoleId;
      this.notify.success('Role updated successfully');
    } catch (e) {
      this.notify.error('Failed to update role');
      delete this.pendingRoleUpdates[user.id];
    } finally {
      this.savingRoleFor = null;
    }
  }

  async changeRole(user: any, roleId: number) {
    try {
      await this.api.put(`/admin/users/${user.id}/role`, { roleId });
      user.roleId = roleId;
      const role = this.roles.find((r: any) => r.id === roleId);
      user.role = { name: role?.name };
    } catch (e) {}
  }

  async createUser() {
    try {
      const payload = { ...this.newUser };
      await this.api.post('/admin/users', payload);
      this.notify.success('User created');
      this.showAdd = false;
      this.newUser = { name: '', email: '', password: '', roleId: null };
      this.users = await this.api.get('/admin/users');
      // Initialize pending role updates with current role values
      this.users.forEach((user: any) => {
        this.pendingRoleUpdates[user.id] = user.roleId;
      });
      this.applyFilter();
    } catch (e) {}
  }

  async deleteUser(user: any) {
    if (!confirm('Delete this user?')) return;
    try {
      await this.api.delete(`/admin/users/${user.id}`);
      this.users = this.users.filter(u => u.id !== user.id);
      this.applyFilter();
    } catch (e) {}
  }
}