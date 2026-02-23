import { Teacher } from "../models/teacher.pg.entity";
import { AppDataSource } from "./database.pg";
import { env } from "./env";
import { TeacherRepository } from "../repositories/teacher.pg.repository";

export function initRepository() {
    if (env.DB_TYPE === 'postgres') {
        if (!AppDataSource.isInitialized) {
            throw new Error('PostgreSQL not initialized');
        }
        const teacherRepository = AppDataSource.getRepository(Teacher);
        return new TeacherRepository(teacherRepository);
    }

    throw new Error('Invalid DB_TYPE');
}