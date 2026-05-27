import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';

import { ApiService } from '../shared/api.service';
import { NotificationService } from '../shared/notification.service';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';

import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { getUserRole, getUserRoleId } from '../shared/jwt.util';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-task-board',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,

    MatCardModule,
    MatListModule,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatSelectModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatDividerModule,

    RouterLink
  ],
  template: `
    <div class="page-shell">

      <!-- HEADER -->
      <div class="page-header">

        <div>
          <h1>Task Board</h1>
          <p>
            Manage project tasks and team progress
          </p>
        </div>

        <div class="header-actions">

          <button
            mat-stroked-button
            color="primary"
            (click)="loadTasks()"
          >
            <mat-icon>refresh</mat-icon>
            Refresh
          </button>

          <a
            *ngIf="canCreate"
            mat-flat-button
            color="primary"
            [routerLink]="['/tasks/create']"
          >
            <mat-icon>add</mat-icon>
            Create Task
          </a>

        </div>

      </div>

      <!-- LOADING -->
      <div
        class="loading-wrapper"
        *ngIf="loading"
      >
        <mat-spinner diameter="50"></mat-spinner>
      </div>

      <!-- EMPTY -->
      <div
        class="empty-state"
        *ngIf="!loading && tasks.length === 0"
      >

        <mat-icon>task_alt</mat-icon>

        <h2>No Tasks Found</h2>

        <p>
          Create your first task to get started
        </p>

      </div>

      <!-- TASK LIST -->
      <div
        class="task-grid"
        *ngIf="!loading && tasks.length > 0"
      >

        <mat-card
          class="task-card"
          *ngFor="let task of tasks"
        >

          <!-- TOP -->
          <div class="task-top">

            <div class="task-title-section">

              <div
                class="task-icon"
                [ngClass]="task.status"
              >
                <mat-icon>
                  {{
                    task.status === 'completed'
                      ? 'task_alt'
                      : task.status === 'in_progress'
                      ? 'hourglass_top'
                      : 'radio_button_unchecked'
                  }}
                </mat-icon>
              </div>

              <div>
                <h2 (click)="toggleComments(task)" style="cursor:pointer">
                  {{ task.title }}
                  <mat-chip style="margin-left:12px" color="primary" selected>
                    {{ task.comments?.length || 0 }} comments
                  </mat-chip>
                </h2>

                <p>
                  {{
                    task.description ||
                    'Task details not available yet.'
                  }}
                </p>
              </div>

            </div>

            <mat-chip
              highlighted
              [color]="
                task.status === 'completed'
                  ? 'primary'
                  : task.status === 'in_progress'
                  ? 'accent'
                  : undefined
              "
            >
              {{ task.status }}
            </mat-chip>

          </div>

          <mat-divider></mat-divider>

          <!-- META -->
          <div class="task-meta">

            <div class="meta-item">
              <mat-icon>calendar_today</mat-icon>

              <span>
                {{
                  task.dueDate
                    ? (task.dueDate | date:'mediumDate')
                    : 'No due date'
                }}
              </span>
            </div>

            <div class="meta-item">
              <mat-icon>person</mat-icon>

              <span>
                {{
                  task.assignee?.name ||
                  'Unassigned'
                }}
              </span>
            </div>

            <div class="meta-item">
              <mat-icon>workspaces</mat-icon>
              <span>{{ task.project?.name || 'Unknown Project' }}</span>
            </div>

          </div>

          <!-- STATUS UPDATE -->
          <div class="section">

            <label class="section-label">
              Update Status
            </label>

            <div class="status-row">

              <mat-form-field
                appearance="outline"
                class="status-select"
              >

                <mat-select
                  [(ngModel)]="task._newStatus"
                >

                  <mat-option value="todo">
                    To Do
                  </mat-option>

                  <mat-option value="in_progress">
                    In Progress
                  </mat-option>

                  <mat-option value="completed">
                    Completed
                  </mat-option>

                </mat-select>

              </mat-form-field>

              <button
                mat-flat-button
                color="primary"
                (click)="updateStatus(task)"
              >
                Save
              </button>

              <a
                *ngIf="canEdit"
                mat-button
                color="accent"
                [routerLink]="['/tasks', task.id, 'edit']"
              >
                <mat-icon>edit</mat-icon>
                Edit
              </a>
              <button *ngIf="canEdit" mat-button color="warn" (click)="deleteTask(task)">
                <mat-icon>delete</mat-icon>
                Delete
              </button>

            </div>

          </div>

          <!-- COMMENT -->
          <div class="section">

            <label class="section-label">
              Add Comment
            </label>

            <div class="comment-row">

              <mat-form-field
                appearance="outline"
                class="comment-input"
              >

                <input
                  matInput
                  placeholder="Write a comment..."
                  [(ngModel)]="commentsDraft[task.id]"
                />

              </mat-form-field>

              <button
                mat-flat-button
                color="accent"
                (click)="addComment(task)"
              >
                <mat-icon>send</mat-icon>
              </button>

            </div>

            <div *ngIf="task._showComments" class="comments-list" style="margin-top:16px">
              <div *ngFor="let c of task.comments" style="padding:8px 0;border-bottom:1px solid #eee">
                <div style="font-weight:600;color:#111827">{{ c.author?.name || 'Unknown' }} <small style="color:#6b7280">• {{ c.createdAt | date:'short' }}</small></div>
                <div style="color:#374151;margin-top:6px">{{ c.body }}</div>
              </div>
            </div>

          </div>

        </mat-card>

      </div>

    </div>
  `,
  styles: [`
    * {
      box-sizing: border-box;
    }

    .page-shell {
      min-height: 100vh;
      padding: 32px;
      background: linear-gradient(135deg, #f5f7ff 0%, #eef2ff 100%);
    }

    /* HEADER */
    .page-header {
      display: grid;
      grid-template-columns: 1fr auto auto;
      align-items: center;
      gap: 20px;
      margin-bottom: 32px;
    }

    .page-header h1 {
      margin: 0;
      font-size: 32px;
      font-weight: 700;
      color: #111827;
    }

    .page-header p {
      margin: 8px 0 0;
      color: #6b7280;
      font-size: 14px;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
      justify-self: end;
    }

    .header-actions button {
      border-radius: 8px;
      height: 44px;
      padding: 0 16px;
      font-weight: 600;
    }

    /* TASK GRID */
    .task-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(500px, 1fr));
      gap: 24px;
    }

    /* TASK CARD */
    .task-card {
      border-radius: 16px;
      padding: 0;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08) !important;
      transition: all 0.3s ease;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .task-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 15px 40px rgba(0, 0, 0, 0.12) !important;
    }

    /* TASK TOP SECTION */
    .task-top {
      display: grid;
      grid-template-columns: auto 1fr auto;
      align-items: flex-start;
      gap: 16px;
      padding: 20px;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      border-bottom: 1px solid #e5e7eb;
    }

    .task-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      color: white;
      font-weight: 600;
    }

    .task-icon.todo {
      background: linear-gradient(135deg, #64748b, #475569);
    }

    .task-icon.in_progress {
      background: linear-gradient(135deg, #f59e0b, #d97706);
    }

    .task-icon.completed {
      background: linear-gradient(135deg, #10b981, #059669);
    }

    .task-icon mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .task-title-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
    }

    .task-title-section h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #111827;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .task-title-section h2:hover {
      color: #4f46e5;
    }

    .task-title-section h2 mat-chip {
      font-size: 12px;
      height: 24px;
      padding: 0 8px;
    }

    .task-title-section p {
      margin: 0;
      color: #6b7280;
      font-size: 13px;
      line-height: 1.5;
    }

    /* STATUS CHIP */
    .task-top > mat-chip {
      justify-self: end;
    }

    /* METADATA SECTION */
    .task-meta {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      padding: 16px 20px;
      border-bottom: 1px solid #e5e7eb;
      background: #fafbfc;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #6b7280;
      font-size: 13px;
    }

    .meta-item mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: #9ca3af;
    }

    /* SECTIONS */
    .section {
      padding: 16px 20px;
      border-bottom: 1px solid #e5e7eb;
    }

    .section:last-child {
      border-bottom: none;
      flex-grow: 1;
    }

    .section-label {
      display: block;
      margin-bottom: 12px;
      font-size: 13px;
      font-weight: 600;
      color: #374151;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    /* STATUS ROW */
    .status-row {
      display: grid;
      grid-template-columns: 1fr auto auto auto;
      gap: 8px;
      align-items: center;
    }

    .status-select {
      width: 100%;
    }

    .status-row button,
    .status-row a {
      height: 36px;
      border-radius: 6px;
      font-size: 13px;
      padding: 0 12px;
      font-weight: 600;
    }

    /* COMMENT ROW */
    .comment-row {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 8px;
      align-items: flex-end;
    }

    .comment-input {
      width: 100%;
    }

    .comment-row button {
      height: 56px;
      width: 56px;
      border-radius: 8px;
      padding: 0;
    }

    /* COMMENTS LIST */
    .comments-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 12px;
      max-height: 300px;
      overflow-y: auto;
    }

    .comments-list > div {
      padding: 12px;
      background: #f9fafb;
      border-radius: 8px;
      border-left: 3px solid #4f46e5;
    }

    .comments-list > div {
      padding: 12px;
      border: none !important;
    }

    .comments-list > div > div:first-child {
      font-weight: 600;
      color: #111827;
      font-size: 13px;
    }

    .comments-list > div small {
      color: #9ca3af;
      font-size: 12px;
    }

    .comments-list > div > div:last-child {
      color: #374151;
      margin-top: 6px;
      font-size: 13px;
    }

    /* EMPTY STATE */
    .empty-state {
      text-align: center;
      padding: 100px 20px;
      color: #6b7280;
    }

    .empty-state mat-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      margin-bottom: 20px;
      opacity: 0.6;
    }

    .empty-state h2 {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      color: #111827;
    }

    .empty-state p {
      margin: 8px 0 0;
      font-size: 14px;
    }

    /* LOADING */
    .loading-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 100px 0;
    }

    button[mat-flat-button],
    a[mat-flat-button],
    button[mat-stroked-button],
    button[mat-button],
    a[mat-button] {
      border-radius: 8px;
      font-weight: 600;
    }

    /* RESPONSIVE */
    @media (max-width: 1200px) {
      .task-grid {
        grid-template-columns: repeat(auto-fill, minmax(450px, 1fr));
      }

      .task-meta {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 768px) {
      .page-shell {
        padding: 16px;
      }

      .page-header {
        grid-template-columns: 1fr;
        gap: 12px;
      }

      .header-actions {
        justify-self: start;
        width: 100%;
      }

      .task-grid {
        grid-template-columns: 1fr;
      }

      .task-top {
        grid-template-columns: auto 1fr;
      }

      .task-top > mat-chip {
        grid-column: 1 / -1;
        justify-self: start;
        margin-top: 8px;
      }

      .task-meta {
        grid-template-columns: 1fr;
      }

      .status-row {
        grid-template-columns: 1fr;
      }

      .status-row button,
      .status-row a {
        width: 100%;
      }

      .comment-row {
        grid-template-columns: 1fr;
      }

      .comment-row button {
        width: 100%;
      }
    }
  `]
})
export class TaskBoardComponent implements OnInit {

  tasks: any[] = [];

  canCreate = false;
  canEdit = false;

  loading = true;

  commentsDraft: Record<number, string> = {};

  selectedProjectId: number | null = null;

  constructor(
    private api: ApiService,
    private notify: NotificationService
    ,
    private route: ActivatedRoute
  ) {}

  async ngOnInit() {

    const role = getUserRole();

    this.canCreate =
      role === 'admin' ||
      role === 'manager';
    const rid = getUserRoleId();
    this.canEdit = rid === 1 || rid === 2;

    this.route.queryParams.subscribe(async params => {
      const pid = Number(params['projectId']) || null;
      this.selectedProjectId = pid;
      await this.loadTasks();
    });
  }

  async loadTasks() {

    try {

      this.loading = true;

      const q = this.selectedProjectId ? `?projectId=${this.selectedProjectId}` : '';
      this.tasks = await this.api.get(`/tasks${q}`);

    } finally {

      this.loading = false;
    }
  }

  async updateStatus(task: any) {

    const payload: any = {
      status:
        task._newStatus || task.status
    };

    try {

      await this.api.put(
        `/tasks/${task.id}`,
        payload
      );

      task.status = payload.status;

      this.notify.success(
        'Task status updated'
      );

    } catch (e) {

      // handled by ApiService
    }
  }

  async addComment(task: any) {

    const body =
      this.commentsDraft[task.id];

    if (!body?.trim()) {

      return;
    }

    try {

      const comment = await this.api.post('/comments', { body, taskId: task.id });

      this.notify.success('Comment added');

      this.commentsDraft[task.id] = '';

      task.comments = task.comments || [];
      task.comments.push(comment);
      task._showComments = true;

    } catch (e) {

      // handled by ApiService
    }
  }

  toggleComments(task: any) {
    task._showComments = !task._showComments;
  }

  editTask(task: any) {
    // navigation handled via routerLink in template
  }

  async deleteTask(task: any) {
    if (!confirm('Delete this task?')) return;
    try {
      await this.api.delete(`/tasks/${task.id}`);
      this.notify.success('Task deleted');
      this.tasks = this.tasks.filter(t => t.id !== task.id);
    } catch (e) {
      // handled by ApiService
    }
  }
}