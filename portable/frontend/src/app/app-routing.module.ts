import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login.component';
import { RegisterComponent } from './auth/register.component';
import { HomeComponent } from './home/home.component';
import { DashboardComponent } from './admin/dashboard.component';
import { DashboardComponent as ModernDashboardComponent } from './dashboard/dashboard.component';
import { UsersComponent } from './admin/users.component';
import { ProjectListComponent } from './client/project-list.component';
import { TaskBoardComponent } from './client/task-board.component';
import { ProjectCreateComponent } from './admin/project-create.component';
import { TaskCreateComponent } from './client/task-create.component';
import { ForgotPasswordComponent } from './auth/forgot-password.component';
import { ChangePasswordComponent } from './auth/change-password.component';
import { AccountComponent } from './account/account.component';
import { ResetPasswordComponent } from './auth/reset-password.component';
import { roleGuard } from './core/role.guard';
import { AuthGuard } from './core/auth.guard';

export const appRoutes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'home', component: HomeComponent, canActivate: [AuthGuard] },
  { path: 'dashboard', component: ModernDashboardComponent, canActivate: [AuthGuard] },
  { path: 'projects', component: ProjectListComponent, canActivate: [AuthGuard] },
  { path: 'projects/create', component: ProjectCreateComponent, canActivate: [AuthGuard, roleGuard(['admin'])] },
  { path: 'projects/:id/edit', component: ProjectCreateComponent, canActivate: [AuthGuard, roleGuard(['admin'])] },
  { path: 'tasks', component: TaskBoardComponent, canActivate: [AuthGuard] },
  { path: 'tasks/create', component: TaskCreateComponent, canActivate: [AuthGuard, roleGuard(['admin','manager'])] },
  { path: 'tasks/:id/edit', component: TaskCreateComponent, canActivate: [AuthGuard, roleGuard(['admin','manager'])] },
  { path: 'forgot', component: ForgotPasswordComponent },
  { path: 'reset', component: ResetPasswordComponent },
  { path: 'change-password', component: ChangePasswordComponent, canActivate: [AuthGuard] },
  { path: 'account', component: AccountComponent, canActivate: [AuthGuard] },
  { path: 'admin/dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'admin/users', component: UsersComponent, canActivate: [AuthGuard] },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' }
];
