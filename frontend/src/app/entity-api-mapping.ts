export const frontendEntityApiMap = {
  LoginComponent: {
    component: 'LoginComponent',
    api: { method: 'POST', path: '/api/auth/login' },
    requestFields: ['email', 'password'],
    responseFields: ['token', 'user']
  },
  RegisterComponent: {
    component: 'RegisterComponent',
    api: { method: 'POST', path: '/api/auth/register' },
    requestFields: ['name', 'email', 'password']
  },
  UsersComponent: {
    component: 'UsersComponent',
    api: { method: 'GET', path: '/api/admin/users' },
    responseFields: ['id', 'name', 'email', 'roleId']
  },
  DashboardComponent: {
    component: 'DashboardComponent',
    api: { method: 'GET', path: '/api/dashboard/stats' },
    responseFields: ['users', 'projects', 'tasks', 'comments', 'notifications']
  },
  ProjectListComponent: {
    component: 'ProjectListComponent',
    api: { method: 'GET', path: '/api/projects' },
    responseFields: ['id', 'name', 'description', 'ownerId']
  },
  TaskBoardComponent: {
    component: 'TaskBoardComponent',
    api: { method: 'GET', path: '/api/tasks?projectId={projectId}' },
    responseFields: ['id', 'title', 'description', 'status', 'dueDate', 'assignee']
  }
};
