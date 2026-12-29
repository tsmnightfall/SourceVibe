export const backendEntityApiMap = {
  User: {
    table: 'users',
    fields: ['id', 'name', 'email', 'password', 'roleId', 'createdAt', 'updatedAt'],
    api: {
      register: {
        method: 'POST',
        path: '/api/auth/register',
        request: ['name', 'email', 'password'],
        response: ['id', 'name', 'email']
      },
      login: {
        method: 'POST',
        path: '/api/auth/login',
        request: ['email', 'password'],
        response: ['token', 'user']
      },
      list: {
        method: 'GET',
        path: '/api/admin/users',
        response: ['id', 'name', 'email', 'roleId']
      }
    }
  },
  Role: {
    table: 'roles',
    fields: ['id', 'name']
  },
  Project: {
    table: 'projects',
    fields: ['id', 'name', 'description', 'ownerId', 'createdAt', 'updatedAt'],
    api: {
      list: {
        method: 'GET',
        path: '/api/projects',
        response: ['id', 'name', 'description', 'ownerId']
      },
      create: {
        method: 'POST',
        path: '/api/projects',
        request: ['name', 'description'],
        response: ['id', 'name', 'description', 'ownerId']
      }
    }
  },
  Task: {
    table: 'tasks',
    fields: ['id', 'title', 'description', 'status', 'projectId', 'assigneeId', 'dueDate', 'createdAt', 'updatedAt'],
    api: {
      list: {
        method: 'GET',
        path: '/api/tasks?projectId={projectId}',
        response: ['id', 'title', 'description', 'status', 'projectId', 'assigneeId', 'dueDate']
      },
      create: {
        method: 'POST',
        path: '/api/tasks',
        request: ['title', 'projectId', 'description', 'status', 'assigneeId', 'dueDate']
      }
    }
  },
  Comment: {
    table: 'comments',
    fields: ['id', 'body', 'taskId', 'authorId', 'createdAt', 'updatedAt']
  },
  FileUpload: {
    table: 'files',
    fields: ['id', 'filename', 'url', 'taskId', 'createdAt', 'updatedAt']
  },
  Notification: {
    table: 'notifications',
    fields: ['id', 'message', 'userId', 'read', 'createdAt', 'updatedAt']
  }
};
