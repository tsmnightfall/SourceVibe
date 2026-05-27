import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { getUserRoleId, getUserRole } from '../shared/jwt.util';

import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatIconModule, MatButtonModule, MatDividerModule, MatChipsModule],
  template: `
    <div class="home-shell">
      <!-- HERO SECTION -->
      <section class="hero">
        <div class="hero-content">
          <div class="hero-icon">
            <mat-icon>hub</mat-icon>
          </div>
          <h1>Welcome to SourceVibe</h1>
          <p>Your modern workspace for project and task management</p>
          <p class="subtitle">Collaborate with your team, manage tasks efficiently, and track project progress in real-time</p>
        </div>
      </section>

      <!-- FEATURES GRID -->
      <section class="features">
        <h2>Key Features</h2>
        <div class="features-grid">
          <!-- Feature 1: Task Management -->
          <mat-card class="feature-card">
            <div class="feature-icon">
              <mat-icon>task_alt</mat-icon>
            </div>
            <h3>Task Management</h3>
            <p>Create, update, and track tasks with ease. Organize by status (To Do, In Progress, Completed) and assign to team members based on their roles.</p>
            <div class="feature-points">
              <span>• Task creation & editing</span>
              <span>• Status tracking</span>
              <span>• Due date management</span>
              <span>• Role-based assignment</span>
            </div>
          </mat-card>

          <!-- Feature 2: Project Organization -->
          <mat-card class="feature-card">
            <div class="feature-icon">
              <mat-icon>folder_open</mat-icon>
            </div>
            <h3>Project Organization</h3>
            <p>Organize your work into projects. Keep all project-related tasks, comments, and collaboration in one place for better visibility.</p>
            <div class="feature-points">
              <span>• Project creation & management</span>
              <span>• Project description & details</span>
              <span>• Task grouping by project</span>
              <span>• Project completion tracking</span>
            </div>
          </mat-card>

          <!-- Feature 3: Team Collaboration -->
          <mat-card class="feature-card">
            <div class="feature-icon">
              <mat-icon>groups</mat-icon>
            </div>
            <h3>Team Collaboration</h3>
            <p>Work together with team members through comments, role-based permissions, and real-time collaboration features.</p>
            <div class="feature-points">
              <span>• Inline task comments</span>
              <span>• User management</span>
              <span>• Role-based access control</span>
              <span>• Team dashboard</span>
            </div>
          </mat-card>

          <!-- Feature 4: Role-Based Access -->
          <mat-card class="feature-card">
            <div class="feature-icon">
              <mat-icon>security</mat-icon>
            </div>
            <h3>Role-Based Access Control</h3>
            <p>Four-tier role system (Admin, Manager, Developer, Client) ensures secure access and appropriate permissions for team members.</p>
            <div class="feature-points">
              <span>• Admin: Full control</span>
              <span>• Manager: Project & task creation</span>
              <span>• Developer: Task assignment & completion</span>
              <span>• Client: View-only access</span>
            </div>
          </mat-card>

          <!-- Feature 5: Real-Time Dashboard -->
          <mat-card class="feature-card">
            <div class="feature-icon">
              <mat-icon>analytics</mat-icon>
            </div>
            <h3>Analytics Dashboard</h3>
            <p>Get insights into your projects and tasks with real-time statistics and comprehensive dashboards for administrators.</p>
            <div class="feature-points">
              <span>• User statistics</span>
              <span>• Project metrics</span>
              <span>• Task tracking</span>
              <span>• Activity logs</span>
            </div>
          </mat-card>

          <!-- Feature 6: Account Management -->
          <mat-card class="feature-card">
            <div class="feature-icon">
              <mat-icon>account_circle</mat-icon>
            </div>
            <h3>Account Management</h3>
            <p>Manage your personal account with secure password management and profile updates for all users.</p>
            <div class="feature-points">
              <span>• Profile updates</span>
              <span>• Email management</span>
              <span>• Password management</span>
              <span>• Forgot password recovery</span>
            </div>
          </mat-card>
        </div>
      </section>

      <!-- ROLE INFO SECTION -->
      <section class="roles-info">
        <h2>Understanding Roles</h2>
        <div class="roles-grid">
          <div class="role-card role-admin">
            <div class="role-badge">Admin</div>
            <h3>Administrator</h3>
            <p>Full system access. Create/edit/delete projects and tasks. Manage all users and their roles.</p>
            <ul>
              <li>Manage projects & tasks</li>
              <li>User management</li>
              <li>Role assignment</li>
              <li>Dashboard access</li>
              <li>Full admin control</li>
            </ul>
          </div>

          <div class="role-card role-manager">
            <div class="role-badge">Manager</div>
            <h3>Manager</h3>
            <p>Create and manage projects and tasks. Assign tasks to developers and clients.</p>
            <ul>
              <li>Create projects & tasks</li>
              <li>Edit/delete own content</li>
              <li>Assign to role 3+</li>
              <li>Task status updates</li>
              <li>Team collaboration</li>
            </ul>
          </div>

          <div class="role-card role-developer">
            <div class="role-badge">Developer</div>
            <h3>Developer</h3>
            <p>View assigned tasks and complete them. Update task status and participate in project collaboration.</p>
            <ul>
              <li>View assigned tasks</li>
              <li>Update task status</li>
              <li>Add comments</li>
              <li>Task completion</li>
              <li>Team communication</li>
            </ul>
          </div>

          <div class="role-card role-client">
            <div class="role-badge">Client</div>
            <h3>Client</h3>
            <p>View assigned tasks and provide feedback through comments. Limited to assigned tasks only.</p>
            <ul>
              <li>View assigned tasks</li>
              <li>Add task comments</li>
              <li>Provide feedback</li>
              <li>Task visibility</li>
              <li>Limited access</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- CTA SECTION -->
      <section class="cta-section">
        <div class="cta-content">
          <h2>Get Started Now</h2>
          <p>Start managing your projects and tasks with SourceVibe</p>
          <div class="cta-buttons">
            <a mat-flat-button color="primary" routerLink="/projects" *ngIf="isAdmin">
              <mat-icon>folder_open</mat-icon>
              Go to Projects
            </a>
            <a mat-flat-button color="primary" routerLink="/tasks">
              <mat-icon>task_alt</mat-icon>
              View Tasks
            </a>
            <a mat-stroked-button routerLink="/account">
              <mat-icon>account_circle</mat-icon>
              My Account
            </a>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .home-shell {
      min-height: 100vh;
      padding: 0;
      background: linear-gradient(135deg, #f5f7ff 0%, #eef2ff 100%);
    }

    /* HERO SECTION */
    .hero {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      color: white;
      padding: 80px 32px;
      text-align: center;
    }

    .hero-content {
      max-width: 800px;
      margin: 0 auto;
    }

    .hero-icon {
      width: 100px;
      height: 100px;
      border-radius: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.2);
      margin: 0 auto 28px;
      backdrop-filter: blur(10px);
    }

    .hero-icon mat-icon {
      font-size: 56px;
      width: 56px;
      height: 56px;
    }

    .hero h1 {
      margin: 0;
      font-size: 54px;
      font-weight: 800;
      line-height: 1.2;
    }

    .hero p {
      margin: 16px 0;
      font-size: 20px;
      opacity: 0.95;
    }

    .hero .subtitle {
      font-size: 16px;
      opacity: 0.85;
      line-height: 1.6;
    }

    /* FEATURES SECTION */
    .features {
      padding: 80px 32px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .features h2 {
      text-align: center;
      font-size: 42px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 60px;
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
      gap: 28px;
    }

    .feature-card {
      border-radius: 24px;
      padding: 32px;
      transition: all 0.3s ease;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08) !important;
    }

    .feature-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.12) !important;
    }

    .feature-icon {
      width: 72px;
      height: 72px;
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      color: white;
      margin-bottom: 24px;
      box-shadow: 0 12px 24px rgba(79, 70, 229, 0.3);
    }

    .feature-icon mat-icon {
      font-size: 36px;
      width: 36px;
      height: 36px;
    }

    .feature-card h3 {
      margin: 0;
      font-size: 22px;
      font-weight: 700;
      color: #111827;
    }

    .feature-card p {
      margin: 12px 0;
      color: #6b7280;
      font-size: 15px;
      line-height: 1.6;
    }

    .feature-points {
      margin-top: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
    }

    .feature-points span {
      color: #374151;
      font-size: 14px;
      font-weight: 500;
    }

    /* ROLES SECTION */
    .roles-info {
      padding: 80px 32px;
      background: white;
      max-width: 1400px;
      margin: 60px auto;
      border-radius: 32px;
    }

    .roles-info h2 {
      text-align: center;
      font-size: 42px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 60px;
    }

    .roles-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
    }

    .role-card {
      border-radius: 20px;
      padding: 28px;
      border: 2px solid #e5e7eb;
      transition: all 0.3s ease;
      position: relative;
    }

    .role-card:hover {
      border-color: #4f46e5;
      box-shadow: 0 12px 30px rgba(79, 70, 229, 0.15);
      transform: translateY(-4px);
    }

    .role-badge {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      margin-bottom: 16px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .role-admin .role-badge {
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      color: white;
    }

    .role-manager .role-badge {
      background: linear-gradient(135deg, #8b5cf6, #7c3aed);
      color: white;
    }

    .role-developer .role-badge {
      background: linear-gradient(135deg, #10b981, #059669);
      color: white;
    }

    .role-client .role-badge {
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: white;
    }

    .role-card h3 {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      color: #111827;
    }

    .role-card p {
      margin: 10px 0 20px;
      color: #6b7280;
      font-size: 14px;
      line-height: 1.6;
    }

    .role-card ul {
      margin: 0;
      padding-left: 20px;
      list-style: none;
    }

    .role-card li {
      margin: 8px 0;
      padding-left: 24px;
      position: relative;
      color: #374151;
      font-size: 14px;
    }

    .role-card li:before {
      content: "✓";
      position: absolute;
      left: 0;
      font-weight: bold;
      color: #10b981;
    }

    /* CTA SECTION */
    .cta-section {
      padding: 80px 32px;
      text-align: center;
    }

    .cta-content {
      max-width: 800px;
      margin: 0 auto;
    }

    .cta-section h2 {
      font-size: 42px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 12px;
    }

    .cta-section > p {
      font-size: 18px;
      color: #6b7280;
      margin-bottom: 40px;
    }

    .cta-buttons {
      display: flex;
      justify-content: center;
      gap: 16px;
      flex-wrap: wrap;
    }

    .cta-buttons a[mat-flat-button],
    .cta-buttons a[mat-stroked-button] {
      height: 48px;
      border-radius: 12px;
      padding: 0 24px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    @media (max-width: 768px) {
      .hero {
        padding: 60px 20px;
      }

      .hero h1 {
        font-size: 36px;
      }

      .hero p {
        font-size: 16px;
      }

      .features,
      .roles-info,
      .cta-section {
        padding: 60px 20px;
      }

      .features h2,
      .roles-info h2,
      .cta-section h2 {
        font-size: 32px;
      }

      .features-grid,
      .roles-grid {
        grid-template-columns: 1fr;
      }

      .cta-buttons {
        flex-direction: column;
      }

      .cta-buttons a {
        width: 100%;
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  isAdmin = false;

  constructor(private router: Router) {}

  ngOnInit() {
    const roleId = getUserRoleId();
    this.isAdmin = roleId === 1;
  }
}
