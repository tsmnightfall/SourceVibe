import { sequelize } from './config/database';
import { Role, User, Project, Task, Comment, FileUpload, Notification } from './models';
import crypto from 'crypto';
import util from 'util';

const scrypt = util.promisify(crypto.scrypt);

const hashPassword = async (password: string) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey: any = await scrypt(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
};

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log('Database connected and synced.');

    // 1. Roles
    const roles = ['admin', 'manager', 'client', 'developer'];
    for (const r of roles) {
      await Role.findOrCreate({ where: { name: r }, defaults: { name: r } });
    }
    const adminRole = await Role.findOne({ where: { name: 'admin' } });
    const managerRole = await Role.findOne({ where: { name: 'manager' } });
    const clientRole = await Role.findOne({ where: { name: 'client' } });
    const devRole = await Role.findOne({ where: { name: 'developer' } });

    // 2. Users
    const hashedPassword = await hashPassword('Admin@123');
    const devPassword = await hashPassword('Dev@123');
    const clientPassword = await hashPassword('Client@123');
    const managerPassword = await hashPassword('Manager@123');

    const [adminUser] = await User.findOrCreate({
      where: { email: 'admin@sourcevibe.com' },
      defaults: { name: 'System Admin', email: 'admin@sourcevibe.com', password: hashedPassword, roleId: adminRole!.id }
    });

    const [managerUser] = await User.findOrCreate({
      where: { email: 'manager@sourcevibe.com' },
      defaults: { name: 'Project Manager', email: 'manager@sourcevibe.com', password: managerPassword, roleId: managerRole!.id }
    });

    const [devUser1] = await User.findOrCreate({
      where: { email: 'dev1@sourcevibe.com' },
      defaults: { name: 'Frontend Developer', email: 'dev1@sourcevibe.com', password: devPassword, roleId: devRole!.id }
    });

    const [devUser2] = await User.findOrCreate({
      where: { email: 'dev2@sourcevibe.com' },
      defaults: { name: 'Backend Developer', email: 'dev2@sourcevibe.com', password: devPassword, roleId: devRole!.id }
    });

    const [clientUser] = await User.findOrCreate({
      where: { email: 'client@sourcevibe.com' },
      defaults: { name: 'Key Client', email: 'client@sourcevibe.com', password: clientPassword, roleId: clientRole!.id }
    });

    // 3. Projects
    const [project1] = await Project.findOrCreate({
      where: { name: 'SourceVibe E-Commerce Platform' },
      defaults: {
        name: 'SourceVibe E-Commerce Platform',
        description: 'Building a modern e-commerce web application with Angular and Node.js.',
        ownerId: managerUser.id,
        completed: false
      }
    });

    const [project2] = await Project.findOrCreate({
      where: { name: 'Mobile App Redesign' },
      defaults: {
        name: 'Mobile App Redesign',
        description: 'Redesigning user dashboard and checkout flow for mobile users.',
        ownerId: adminUser.id,
        completed: false
      }
    });

    // 4. Tasks
    const [task1] = await Task.findOrCreate({
      where: { title: 'Setup Authentication Module' },
      defaults: {
        title: 'Setup Authentication Module',
        description: 'Implement JWT authentication, login, and registration screens.',
        status: 'done',
        projectId: project1.id,
        assigneeId: devUser2.id,
        dueDate: new Date(Date.now() + 86400000 * 3)
      }
    });

    const [task2] = await Task.findOrCreate({
      where: { title: 'Implement Product Catalog' },
      defaults: {
        title: 'Implement Product Catalog',
        description: 'Create Angular components for product listing, filtering, and detail view.',
        status: 'in_progress',
        projectId: project1.id,
        assigneeId: devUser1.id,
        dueDate: new Date(Date.now() + 86400000 * 7)
      }
    });

    const [task3] = await Task.findOrCreate({
      where: { title: 'Design Checkout Wireframes' },
      defaults: {
        title: 'Design Checkout Wireframes',
        description: 'Create high-fidelity wireframes for single-page checkout.',
        status: 'todo',
        projectId: project2.id,
        assigneeId: devUser1.id,
        dueDate: new Date(Date.now() + 86400000 * 10)
      }
    });

    // 5. Comments
    await Comment.findOrCreate({
      where: { body: 'Great progress on the auth module! Ready for review.' },
      defaults: {
        body: 'Great progress on the auth module! Ready for review.',
        taskId: task1.id,
        authorId: devUser2.id
      }
    });

    await Comment.findOrCreate({
      where: { body: 'Please make sure pagination is added to the product listing.' },
      defaults: {
        body: 'Please make sure pagination is added to the product listing.',
        taskId: task2.id,
        authorId: managerUser.id
      }
    });

    // 6. File Uploads (Mock sample images / documents)
    await FileUpload.findOrCreate({
      where: { filename: 'architecture-diagram.png' },
      defaults: {
        filename: 'architecture-diagram.png',
        url: '/uploads/architecture-diagram.png',
        taskId: task1.id
      }
    });

    await FileUpload.findOrCreate({
      where: { filename: 'wireframe-checkout.png' },
      defaults: {
        filename: 'wireframe-checkout.png',
        url: '/uploads/wireframe-checkout.png',
        taskId: task3.id
      }
    });

    // 7. Notifications
    await Notification.findOrCreate({
      where: { message: 'You have been assigned to task: Implement Product Catalog' },
      defaults: {
        message: 'You have been assigned to task: Implement Product Catalog',
        userId: devUser1.id
      }
    });

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
