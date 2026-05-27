import { createServer } from 'http';
import app from './app';
import { initSocket } from './socket';
import { sequelize } from './config/database';

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

const server = createServer(app);
initSocket(server);

sequelize.authenticate()
  .then(() => sequelize.sync())
  .then(async () => {
    const { Role } = await import('./models/index');
    await Role.findOrCreate({ where: { name: 'admin' }, defaults: { name: 'admin' } });
    await Role.findOrCreate({ where: { name: 'manager' }, defaults: { name: 'manager' } });
    await Role.findOrCreate({ where: { name: 'client' }, defaults: { name: 'client' } });
    await Role.findOrCreate({ where: { name: 'developer' }, defaults: { name: 'developer' } });
    server.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch(error => {
    console.error('Database connection failed:', error);
    process.exit(1);
  });
