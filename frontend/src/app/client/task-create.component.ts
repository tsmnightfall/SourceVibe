import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router, ActivatedRoute } from '@angular/router';

import { ApiService } from '../shared/api.service';
import { NotificationService } from '../shared/notification.service';
import { getUserRoleId } from '../shared/jwt.util';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-task-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,

    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatIconModule,
    MatDividerModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="page-shell">

      <mat-card class="task-card">

        <!-- HEADER -->
        <div class="card-header">

          <div class="header-left">

            <div class="icon-box">
              <mat-icon>add_task</mat-icon>
            </div>

            <div>
              <h1>{{ editMode ? 'Edit Task' : 'Create Task' }}</h1>

              <p>
                {{ editMode ? 'Update task details' : 'Add a new task to your project workspace' }}
              </p>
            </div>

          </div>

        </div>

        <mat-divider></mat-divider>

        <!-- FORM -->
        <form
          [formGroup]="form"
          (ngSubmit)="submit()"
          class="task-form"
        >

          <!-- TITLE -->
          <mat-form-field
            appearance="outline"
            class="full-width"
          >

            <mat-label>Task Title</mat-label>

            <input
              matInput
              formControlName="title"
              placeholder="Enter task title"
            />

            <mat-icon matSuffix>
              task
            </mat-icon>

            <mat-error
              *ngIf="form.controls.title.hasError('required')"
            >
              Task title is required
            </mat-error>

          </mat-form-field>

          <!-- PROJECT -->
          <mat-form-field
            appearance="outline"
            class="full-width"
          >

            <mat-label>Select Project</mat-label>

            <mat-select
              formControlName="projectId"
            >

              <mat-option
                *ngFor="let p of projects"
                [value]="p.id"
              >
                {{ p.name }}
              </mat-option>

            </mat-select>

            <mat-icon matSuffix>
              folder_open
            </mat-icon>

            <mat-error
              *ngIf="form.controls.projectId.hasError('required')"
            >
              Project is required
            </mat-error>

          </mat-form-field>

          <!-- STATUS -->
          <mat-form-field
            appearance="outline"
            class="full-width"
          >

            <mat-label>Status</mat-label>

            <mat-select
              formControlName="status"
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

            <mat-icon matSuffix>
              pending_actions
            </mat-icon>

          </mat-form-field>

          <!-- DESCRIPTION -->
          <mat-form-field
            appearance="outline"
            class="full-width"
          >

            <mat-label>Description</mat-label>

            <textarea
              matInput
              rows="5"
              formControlName="description"
              placeholder="Write task details..."
            ></textarea>

            <mat-icon matSuffix>
              description
            </mat-icon>

          </mat-form-field>

          <!-- DUE DATE -->
          <mat-form-field
            appearance="outline"
            class="full-width"
          >

            <mat-label>Due Date</mat-label>

            <input
              matInput
              type="date"
              formControlName="dueDate"
            />

            <mat-icon matSuffix>
              calendar_today
            </mat-icon>

            <mat-error *ngIf="form.controls.dueDate.hasError('required')">
              Due date is required
            </mat-error>

          </mat-form-field>

          <!-- ASSIGNEE -->
          <mat-form-field
            appearance="outline"
            class="full-width"
          >

            <mat-label>Assign To (Developer)</mat-label>

            <mat-select
              formControlName="assigneeId"
            >

              <mat-option
                *ngFor="let u of developers"
                [value]="u.id"
              >
                {{ u.name }}
              </mat-option>

            </mat-select>

            <mat-icon matSuffix>
              person
            </mat-icon>

          </mat-form-field>

          <!-- ACTIONS -->
          <div class="form-actions">

            <button
              mat-stroked-button
              type="button"
              (click)="router.navigate(['/tasks'])"
            >
              Cancel
            </button>

            <button
              mat-flat-button
              color="primary"
              type="submit"
              [disabled]="loading || form.invalid"
            >

              <mat-spinner
                *ngIf="loading"
                diameter="22"
              ></mat-spinner>

              <span *ngIf="!loading">
                <mat-icon>{{ editMode ? 'save' : 'add' }}</mat-icon>
                {{ editMode ? 'Save Changes' : ( 'Create Task' ) }}
              </span>

            </button>

          </div>

        </form>

      </mat-card>

    </div>
  `,
  styles: [`
    .page-shell{
      min-height:100vh;

      padding:32px;

      display:flex;
      justify-content:center;
      align-items:flex-start;

      background:
        linear-gradient(135deg,#f5f7ff 0%,#eef2ff 100%);
    }

    .task-card{
      width:100%;
      max-width:760px;

      border-radius:30px;

      padding:32px;

      box-shadow:
        0 16px 40px rgba(0,0,0,0.08) !important;
    }

    /* HEADER */
    .card-header{
      margin-bottom:24px;
    }

    .header-left{
      display:flex;
      align-items:center;
      gap:18px;
    }

    .icon-box{
      width:72px;
      height:72px;

      border-radius:22px;

      display:flex;
      align-items:center;
      justify-content:center;

      background:
        linear-gradient(135deg,#4f46e5,#7c3aed);

      color:white;

      box-shadow:
        0 12px 24px rgba(79,70,229,0.3);
    }

    .icon-box mat-icon{
      font-size:34px;
      width:34px;
      height:34px;
    }

    .header-left h1{
      margin:0;

      font-size:32px;
      font-weight:800;

      color:#111827;
    }

    .header-left p{
      margin-top:8px;

      color:#6b7280;
      font-size:15px;
    }

    /* FORM */
    .task-form{
      margin-top:28px;

      display:flex;
      flex-direction:column;
      gap:22px;
    }

    .full-width{
      width:100%;
    }

    textarea{
      resize:none;
    }

    /* ACTIONS */
    .form-actions{
      display:flex;
      justify-content:flex-end;
      gap:14px;

      margin-top:10px;

      flex-wrap:wrap;
    }

    button[mat-flat-button],
    button[mat-stroked-button]{
      height:44px;

      border-radius:12px;

      padding:0 24px;

      font-weight:600;

      transition:0.2s ease;

      display:flex;
      align-items:center;
      gap:8px;
    }

    button[mat-flat-button]:hover:not([disabled]),
    button[mat-stroked-button]:hover{
      transform:translateY(-2px);
    }

    ::ng-deep .mat-mdc-form-field-subscript-wrapper{
      padding:0 !important;
    }

    @media (max-width: 768px){

      .page-shell{
        padding:20px;
      }

      .task-card{
        padding:24px;
        border-radius:24px;
      }

      .header-left{
        align-items:flex-start;
      }

      .header-left h1{
        font-size:28px;
      }

      .form-actions{
        flex-direction:column;
      }

      .form-actions button{
        width:100%;
      }
    }
  `]
})
export class TaskCreateComponent implements OnInit {

  loading = false;

  projects: any[] = [];
  developers: any[] = [];
  editMode = false;
  taskId: number | null = null;
  currentRoleId: number | null = null;

  form = this.fb.group({
    title: ['', Validators.required],
    projectId: ['', Validators.required],
    assigneeId: [''],
    description: [''],
    status: ['todo'],
    dueDate: ['', Validators.required]
  });

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    public router: Router,
    private notify: NotificationService,
    private route: ActivatedRoute
  ) {}

  async ngOnInit() {

    this.currentRoleId = getUserRoleId();
    this.projects = await this.api.get('/projects');
    try {
      const users = await this.api.get('/admin/users');
      // allow assigning only to users with roleId greater than current user's roleId
      this.developers = (users || []).filter((u: any) => {
        if (!this.currentRoleId) return false;
        return typeof u.roleId === 'number' && u.roleId > this.currentRoleId;
      });
    } catch (e) {
      // ignore
    }

    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.editMode = true;
      this.taskId = id;
      try {
        const task = await this.api.get(`/tasks/${id}`);
        this.form.patchValue({
          title: task.title,
          projectId: task.projectId,
          assigneeId: task.assigneeId || '',
          description: task.description,
            status: task.status,
            dueDate: task.dueDate ? (new Date(task.dueDate)).toISOString().slice(0,10) : ''
        });
      } catch (e) {
        // ignore
      }
    }
  }

  async submit() {

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      return;
    }

    try {

      this.loading = true;

      if (this.editMode && this.taskId) {
        await this.api.put(`/tasks/${this.taskId}`, this.form.value);
        this.notify.success('Task updated successfully');
      } else {
        await this.api.post('/tasks', this.form.value);
        this.notify.success('Task created successfully');
      }

      this.router.navigate(['/tasks']);

    } catch (e) {

      // handled by ApiService

    } finally {

      this.loading = false;
    }
  }
}