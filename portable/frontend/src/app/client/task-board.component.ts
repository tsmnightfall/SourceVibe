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

import { getUserRole, getUserRoleId, getUserId } from '../shared/jwt.util';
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

          <!-- CARD HEADER -->
          <div class="card-header">

            <div class="header-top">

              <div class="task-title-wrapper">

                <div
                  class="task-status-icon"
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

                <div class="title-section">

                  <h2
                    class="task-title"
                    (click)="toggleComments(task)"
                  >
                    {{ task.title }}
                  </h2>

                  <p class="task-description">
                    {{ task.description || 'No description available' }}
                  </p>

                </div>

              </div>

              <mat-chip
                class="status-badge"
                [color]="
                  task.status === 'completed'
                    ? 'primary'
                    : task.status === 'in_progress'
                    ? 'accent'
                    : undefined
                "
                selected
              >
                {{ task.status }}
              </mat-chip>

            </div>

            <!-- META INFO -->
            <div class="meta-info">

              <div class="meta-item">
                <mat-icon>calendar_today</mat-icon>
                <span>
                  {{
                    task.dueDate
                      ? (task.dueDate | date:'MMM dd, yyyy')
                      : 'No due date'
                  }}
                </span>
              </div>

              <div class="meta-item">
                <mat-icon>person</mat-icon>
                <span>
                  {{ task.assignee?.name || 'Unassigned' }}
                </span>
              </div>

              <div class="meta-item">
                <mat-icon>folder</mat-icon>
                <span>
                  {{ task.project?.name || 'Unknown Project' }}
                </span>
              </div>

              <div class="meta-item">
                <mat-icon>flag</mat-icon>
                <span>
                  {{ task.priority || 'Medium' }}
                </span>
              </div>

              <div class="meta-item">
                <mat-icon>schedule</mat-icon>
                <span>
                  {{ task.createdAt | date:'short' }}
                </span>
              </div>

              <div class="meta-item comment-badge">
                <mat-icon>comment</mat-icon>
                <span>
                  {{ task.comments?.length || 0 }} comments
                </span>
              </div>

            </div>

          </div>

          <mat-divider></mat-divider>

          <!-- STATUS UPDATE -->
          <div class="card-section">

            <label class="section-title">
              Update Status
            </label>

            <div class="status-controls">

              <mat-form-field
                appearance="outline"
                class="status-field"
              >
                <mat-select [(ngModel)]="task._newStatus">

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

              <div>
                <button
                  *ngIf="canUpdateStatus"
                  mat-flat-button
                  color="primary"
                  (click)="updateStatus(task)"
                >
                  <mat-icon>save</mat-icon>
                  Save
                </button>

                <a
                  *ngIf="canEdit"
                  mat-stroked-button
                  color="accent"
                  [routerLink]="['/tasks', task.id, 'edit']"
                >
                  <mat-icon>edit</mat-icon>
                  Edit
                </a>

                <button
                  *ngIf="canEdit"
                  mat-stroked-button
                  color="warn"
                  (click)="deleteTask(task)"
                >
                  <mat-icon>delete</mat-icon>
                  Delete
                </button>
              </div>

            </div>

          </div>

          <mat-divider></mat-divider>

          <!-- COMMENTS -->
          <div class="card-section">

            <label class="section-title">
              Comments
            </label>

            <div
              *ngIf="
                task._showComments &&
                task.comments &&
                task.comments.length > 0
              "
              class="comments-wrapper"
            >

              <div class="comments-list">

                <div
                  *ngFor="let c of task.comments"
                  class="comment-item"
                >

                  <div class="comment-header">

                    <strong class="comment-author">
                      {{ c.author?.name || 'Unknown' }}
                    </strong>

                    <div class="comment-actions">
                      <small class="comment-time">
                        {{ c.createdAt | date:'short' }}
                      </small>

                      <button
                        *ngIf="c.authorId === currentUserId"
                        class="delete-comment-btn"
                        (click)="deleteComment(c, task)"
                        title="Delete comment"
                      >
                        <mat-icon>close</mat-icon>
                      </button>
                    </div>

                  </div>

                  <div class="comment-body">
                    {{ c.body }}
                  </div>

                </div>

              </div>

            </div>

            <button
              mat-stroked-button
              class="toggle-comments-btn"
              (click)="toggleComments(task)"
            >

              <mat-icon>
                {{
                  task._showComments
                    ? 'expand_less'
                    : 'expand_more'
                }}
              </mat-icon>

              {{
                task._showComments
                  ? 'Hide Comments'
                  : 'Show Comments'
              }}

            </button>

            <!-- ADD COMMENT -->
            <div class="comment-input-wrapper">

              <mat-form-field
                appearance="outline"
                class="comment-field"
              >

                <mat-label>
                  Write a comment...
                </mat-label>

                <textarea
                  matInput
                  [(ngModel)]="commentsDraft[task.id]"
                  rows="2"
                  placeholder="Share your thoughts..."
                ></textarea>

              </mat-form-field>

              <button
                mat-flat-button
                color="accent"
                class="send-btn"
                (click)="addComment(task)"
              >
                <mat-icon>send</mat-icon>
              </button>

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
      min-height: 100%;
      width: 100%;
      padding: 0;
      background:
        radial-gradient(circle at top left, #dbeafe 0%, transparent 25%),
        radial-gradient(circle at bottom right, #ede9fe 0%, transparent 25%),
        linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%);
      display: flex;
      flex-direction: column;
    }

    .page-shell > * {
      padding: 32px 24px;
    }

    .page-shell > .page-header {
      padding-bottom: 0;
    }

    .page-shell > .task-grid {
      padding-top: 24px;
      padding-bottom: 32px;
    }

    /* HEADER */

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
      padding: 32px 24px 12px 24px;
      margin-bottom: 20px;
      gap: 20px;
    }

    .page-header h1 {
      margin: 0;

      font-size: 34px;
      font-weight: 700;

      color: #111827;
    }

    .page-header p {
      margin-top: 6px;

      color: #6b7280;

      font-size: 14px;
    }

    .header-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    /* TASK GRID */

    .task-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
      gap: 24px;
      width: 100%;
    }

    /* TASK CARD */

    .task-card {
      display: flex;
      flex-direction: column;

      height: 100%;

      overflow: hidden;

      border-radius: 20px;

      background: rgba(255,255,255,0.9);

      backdrop-filter: blur(12px);

      border: 1px solid rgba(255,255,255,0.4);

      box-shadow:
        0 10px 30px rgba(0,0,0,0.08),
        0 2px 10px rgba(0,0,0,0.04);

      transition: all 0.3s ease;
    }

    .task-card:hover {
      transform: translateY(-6px);

      box-shadow:
        0 20px 50px rgba(79,70,229,0.15),
        0 10px 20px rgba(0,0,0,0.08);
    }

    /* CARD HEADER */

    .card-header {
      padding: 22px;

      background:
        linear-gradient(
          135deg,
          #ffffff 0%,
          #f8fafc 100%
        );
    }

    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;

      gap: 16px;

      margin-bottom: 18px;
    }

    .task-title-wrapper {
      display: flex;
      gap: 14px;

      flex: 1;
    }

    .task-status-icon {
      width: 50px;
      height: 50px;

      border-radius: 14px;

      display: flex;
      align-items: center;
      justify-content: center;

      color: white;
      flex-shrink: 0;
    }

    .task-status-icon.todo {
      background: linear-gradient(135deg, #64748b, #475569);
    }

    .task-status-icon.in_progress {
      background: linear-gradient(135deg, #f59e0b, #d97706);
    }

    .task-status-icon.completed {
      background: linear-gradient(135deg, #10b981, #059669);
    }

    .title-section {
      flex: 1;
    }

    .task-title {
      margin: 0 0 8px;

      font-size: 20px;
      font-weight: 700;

      color: #111827;

      cursor: pointer;

      transition: all 0.2s ease;
    }

    .task-title:hover {
      color: #4f46e5;
    }

    .task-description {
      margin: 0;

      color: #6b7280;

      font-size: 13px;

      line-height: 1.6;

      display: -webkit-box;

      -webkit-line-clamp: 2;

      -webkit-box-orient: vertical;

      overflow: hidden;
    }

    /* STATUS BADGE */

    .status-badge {
      border-radius: 999px !important;

      padding: 8px 14px !important;

      font-size: 11px !important;

      font-weight: 700;

      letter-spacing: 0.5px;

      text-transform: uppercase;
    }

    /* META INFO */

    .meta-info {
      display: grid;

      grid-template-columns: repeat(2, 1fr);

      gap: 12px;
    }

    .meta-item {
      display: flex;
      align-items: center;

      gap: 8px;

      padding: 10px 12px;

      border-radius: 10px;

      background: #f8fafc;

      border: 1px solid #edf2f7;

      color: #475569;

      font-size: 12px;
      font-weight: 500;
    }

    .meta-item mat-icon {
      font-size: 16px;

      width: 16px;
      height: 16px;
    }

    .comment-badge {
      background: rgba(79, 70, 229, 0.1);

      color: #4f46e5;

      font-weight: 600;
    }

    /* CARD SECTION */

    .card-section {
      padding: 16px 18px;
    }

    .section-title {
      display: block;

      margin-bottom: 10px;

      font-size: 11px;
      font-weight: 700;

      color: #374151;

      text-transform: uppercase;

      letter-spacing: 0.5px;
    }

    /* STATUS CONTROLS */

    .status-controls {
      display: flex;

      justify-content: center;
      align-items: stretch;

      gap: 14px;

      padding: 8px 12px;

      background: #f8fafc;

      border-radius: 10px;

      border: 1px solid #edf2f7;

      flex-wrap: nowrap;
    }

    .status-field {
      width: 130px;
      min-width: 130px;
      height: 40px;
      display: flex;
      align-items: center;
    }

    .status-field ::ng-deep .mat-mdc-form-field {
      width: 130px;
      height: 40px;
    }

    .status-field ::ng-deep .mat-mdc-text-field-wrapper {
      padding-bottom: 0 !important;
      height: 40px;
      display: flex;
      align-items: center;
    }

    .status-field ::ng-deep .mdc-text-field {
      height: 40px !important;
      display: flex;
      align-items: center;
    }

    .status-field ::ng-deep .mdc-text-field__input {
      padding: 8px 10px !important;
      font-size: 12px !important;
      line-height: 24px !important;
      height: 24px !important;
    }

    .status-field ::ng-deep .mat-mdc-select-trigger {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      width: 100%;
    }

    .status-field ::ng-deep .mat-mdc-select-value {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 1;
    }

    .status-field ::ng-deep .mat-mdc-select-arrow-wrapper {
      position: absolute;
      right: 8px;
    }

    .status-controls > :nth-child(2) {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: center;
      align-items: center;
    }

    .status-controls button,
    .status-controls a {
      height: 40px;

      border-radius: 6px;

      font-size: 11px;

      font-weight: 600;

      padding: 0 10px;

      transition: all 0.2s ease;

      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
    }

    .status-controls button:hover,
    .status-controls a:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }

    /* COMMENTS */

    .comments-wrapper {
      margin-bottom: 12px;

      padding: 10px;

      background: #fafbfc;

      border-radius: 8px;

      border: 1px solid #edf2f7;
    }

    .comments-list {
      display: flex;
      flex-direction: column;

      gap: 8px;

      max-height: 240px;

      overflow-y: auto;
    }

    .comment-item {
      padding: 10px 12px;

      border-radius: 8px;

      background: white;

      border: 1px solid #e5e7eb;

      border-left: 2px solid #6366f1;

      box-shadow: 0 1px 2px rgba(0,0,0,0.04);

      transition: all 0.2s ease;
    }

    .comment-item:hover {
      box-shadow: 0 1px 4px rgba(79,70,229,0.08);
    }

    .comment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      margin-bottom: 4px;
    }

    .comment-author {
      font-size: 12px;
      font-weight: 600;

      color: #111827;
    }

    .comment-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .comment-time {
      font-size: 10px;

      color: #9ca3af;

      white-space: nowrap;
    }

    .delete-comment-btn {
      width: 24px;
      height: 24px;
      border: none;
      background: transparent;
      color: #ef4444;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      transition: background 0.15s ease;
      padding: 0;
    }

    .delete-comment-btn:hover {
      background: rgba(239, 68, 68, 0.1);
    }

    .delete-comment-btn mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .comment-body {
      font-size: 12px;

      line-height: 1.5;

      color: #374151;

      word-break: break-word;
    }

    /* COMMENT INPUT */

    .comment-input-wrapper {
      display: grid;

      grid-template-columns: 1fr auto;

      gap: 8px;

      align-items: center;

      padding: 10px;

      background: #f8fafc;

      border-radius: 10px;

      border: 1px solid #edf2f7;
    }

    .comment-field {
      width: 100%;
    }

    .comment-field textarea {
      border-radius: 6px !important;
      font-size: 12px !important;
      line-height: 1.4 !important;
      max-height: 80px;
    }

    .send-btn {
      width: 40px !important;
      height: 40px;

      border-radius: 6px !important;

      display: flex !important;
      align-items: center;
      justify-content: center;

      flex-shrink: 0;
    }

    .send-btn mat-icon {
      font-size: 18px;
    }

    /* TOGGLE BTN */

    .toggle-comments-btn {
      width: auto;
      max-width: 260px;
      margin: 12px auto;
      display: block;
      border-radius: 6px;
      font-weight: 600;
      font-size: 12px;
      padding: 0 12px;
      height: 32px;
    }

    /* EMPTY */

    .empty-state {
      text-align: center;

      padding: 120px 20px;
    }

    .empty-state mat-icon {
      font-size: 80px;

      width: 80px;
      height: 80px;

      color: #9ca3af;
    }

    .empty-state h2 {
      margin-top: 20px;

      color: #111827;
    }

    .empty-state p {
      color: #6b7280;
    }

    /* LOADING */

    .loading-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;

      padding: 120px 0;
    }

    /* RESPONSIVE */

    @media (max-width: 1600px) {
      .task-grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    @media (max-width: 1200px) {
      .task-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 768px) {
      .page-shell {
        padding: 20px 16px;
      }

      .page-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      .header-actions {
        width: 100%;
      }

      .task-grid {
        grid-template-columns: 1fr;
      }

      .status-controls {
        grid-template-columns: 1fr;
      }

      .comment-input-wrapper {
        grid-template-columns: 1fr;
      }

      .send-btn {
        width: 100% !important;
      }
    }
  `]
})
export class TaskBoardComponent implements OnInit {

  tasks: any[] = [];

  canCreate = false;
  canEdit = false;
  canUpdateStatus = false;

  loading = true;

  commentsDraft: Record<number, string> = {};

  selectedProjectId: number | null = null;

  currentUserId: number | null = null;

  constructor(
    private api: ApiService,
    private notify: NotificationService,
    private route: ActivatedRoute
  ) {}

  async ngOnInit() {

    const role = getUserRole();

    this.canCreate =
      role === 'admin' ||
      role === 'manager';

    const rid = getUserRoleId();

    this.canEdit =
      rid === 1 || rid === 2;

    // Only admin, manager, developer can update task status. Client (role 4) cannot.
    this.canUpdateStatus =
      rid === 1 || rid === 2 || rid === 3;

    this.currentUserId = getUserId();

    this.route.queryParams.subscribe(async params => {

      const pid =
        Number(params['projectId']) || null;

      this.selectedProjectId = pid;

      await this.loadTasks();
    });
  }

  async loadTasks() {

    try {

      this.loading = true;

      const q =
        this.selectedProjectId
          ? `?projectId=${this.selectedProjectId}`
          : '';

      this.tasks =
        await this.api.get(`/tasks${q}`);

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

    } catch (e) {}
  }

  async addComment(task: any) {

    const body =
      this.commentsDraft[task.id];

    if (!body?.trim()) {
      return;
    }

    try {

      const comment =
        await this.api.post('/comments', {
          body,
          taskId: task.id
        });

      this.notify.success(
        'Comment added'
      );

      this.commentsDraft[task.id] = '';

      task.comments =
        task.comments || [];

      task.comments.push(comment);

      task._showComments = true;

    } catch (e) {}
  }

  toggleComments(task: any) {

    task._showComments =
      !task._showComments;
  }

  async deleteTask(task: any) {

    if (!confirm('Delete this task?')) {
      return;
    }

    try {

      await this.api.delete(
        `/tasks/${task.id}`
      );

      this.notify.success(
        'Task deleted'
      );

      this.tasks =
        this.tasks.filter(
          t => t.id !== task.id
        );

    } catch (e) {}
  }

  async deleteComment(comment: any, task: any) {

    if (!confirm('Delete this comment?')) {
      return;
    }

    try {

      await this.api.delete(
        `/comments/${comment.id}`
      );

      this.notify.success(
        'Comment deleted'
      );

      task.comments =
        task.comments.filter(
          c => c.id !== comment.id
        );

    } catch (e) {}
  }
}
