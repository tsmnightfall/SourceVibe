import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../shared/api.service';
import { NotificationService } from '../shared/notification.service';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-project-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule
  ],
  template: `
    <div class="page-shell">
      <mat-card class="project-card">

        <div class="header">
          <div class="icon-wrapper">
            <mat-icon>folder_open</mat-icon>
          </div>

          <div>
            <h1>{{ editMode ? 'Edit Project' : 'Create Project' }}</h1>
            <p>{{ editMode ? 'Update the project details' : 'Create a new workspace for your tasks and team.' }}</p>
          </div>
        </div>

        <mat-divider></mat-divider>

        <form [formGroup]="form" (ngSubmit)="submit()" class="form">

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Project Name</mat-label>

            <input
              matInput
              formControlName="name"
              placeholder="Enter project name"
            />

            <mat-icon matSuffix>badge</mat-icon>

            <mat-error *ngIf="form.controls.name.hasError('required')">
              Project name is required
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Description</mat-label>

            <textarea
              matInput
              rows="4"
              formControlName="description"
              placeholder="Write something about this project..."
            ></textarea>

            <mat-icon matSuffix>description</mat-icon>
          </mat-form-field>

          <div class="actions">
            <button
              mat-stroked-button
              type="button"
              routerLink="/projects"
            >
              Cancel
            </button>

            <button
              mat-flat-button
              color="primary"
              type="submit"
              [disabled]="form.invalid || loading"
            >
              <mat-icon>{{ editMode ? 'save' : 'add' }}</mat-icon>
              {{ loading ? (editMode ? 'Saving...' : 'Creating...') : (editMode ? 'Save Changes' : 'Create Project') }}
            </button>
          </div>

        </form>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-shell{
      min-height:100vh;
      display:flex;
      justify-content:center;
      align-items:center;
      padding:32px;
      background:
        linear-gradient(135deg,#f5f7ff 0%,#eef2ff 100%);
    }

    .project-card{
      width:100%;
      max-width:640px;
      padding:32px;
      border-radius:24px;
      box-shadow:
        0 10px 30px rgba(0,0,0,0.08) !important;
    }

    .header{
      display:flex;
      align-items:center;
      gap:18px;
      margin-bottom:24px;
    }

    .icon-wrapper{
      width:64px;
      height:64px;
      border-radius:18px;
      display:flex;
      align-items:center;
      justify-content:center;
      background:linear-gradient(135deg,#3f51b5,#5c6bc0);
      color:white;
      box-shadow:0 8px 20px rgba(63,81,181,0.35);
    }

    .icon-wrapper mat-icon{
      font-size:32px;
      width:32px;
      height:32px;
    }

    h1{
      margin:0;
      font-size:28px;
      font-weight:700;
      color:#1f2937;
    }

    p{
      margin:6px 0 0;
      color:#6b7280;
      font-size:14px;
    }

    .form{
      margin-top:24px;
      display:flex;
      flex-direction:column;
      gap:18px;
    }

    .full-width{
      width:100%;
    }

    textarea{
      resize:none;
    }

    .actions{
      display:flex;
      justify-content:flex-end;
      gap:12px;
      margin-top:8px;
    }

    button[mat-flat-button]{
      padding:0 20px;
      height:44px;
      border-radius:12px;
      font-weight:600;
    }

    button[mat-stroked-button]{
      height:44px;
      border-radius:12px;
    }

    ::ng-deep .mat-mdc-form-field-subscript-wrapper{
      display:none;
    }
  `]
})
export class ProjectCreateComponent {

  loading = false;
  editMode = false;
  projectId: number | null = null;

  form = this.fb.group({
    name: ['', Validators.required],
    description: ['']
  });

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private router: Router,
    private notify: NotificationService
    ,
    private route: ActivatedRoute
  ) {}

  async ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.editMode = true;
      this.projectId = id;
      try {
        const project = await this.api.get(`/projects/${id}`);
        this.form.patchValue({ name: project.name, description: project.description });
      } catch (e) {}
    }
  }

  async submit() {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    try {

      this.loading = true;

      if (this.editMode && this.projectId) {
        await this.api.put(`/projects/${this.projectId}`, this.form.value);
        this.notify.success('Project updated successfully');
      } else {
        await this.api.post('/projects', this.form.value);
        this.notify.success('Project created successfully');
      }

      this.router.navigate(['/projects']);

    } catch (e) {

      // ApiService handles notification

    } finally {

      this.loading = false;

    }
  }
}