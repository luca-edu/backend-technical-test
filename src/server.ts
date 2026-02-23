import { initApp } from './app';
import { env } from './config/env';
import { connectPostgres } from './config/database.pg';
import { connectMongo } from './config/database.mongo';
import { redis } from './config/redis';
import { initRepository } from './config/repository';
import { TeacherService } from './services/teacher.service';

async function bootstrap(): Promise<void> {
  try {
    await connectPostgres();
    await connectMongo();
    await redis.connect();

    const teacherRepository = initRepository();
    const teacherService = new TeacherService(teacherRepository);
    const app = initApp(teacherService);
    app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

bootstrap();
