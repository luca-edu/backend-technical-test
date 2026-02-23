import express, { Application } from 'express';
import { routes } from './routes';
import { errorHandler } from './middlewares/errorHandler';
import { TeacherService } from './services/teacher.service';

export function initApp(teacherService: TeacherService) {
    const app: Application = express();

    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    app.use('/api', routes(teacherService));

    app.use(errorHandler);

    return app;
}
