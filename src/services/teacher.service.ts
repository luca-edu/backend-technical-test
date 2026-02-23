import { ITeacherRepository, CreateTeacherDto, FilterTeacherDto, ResponseTeacherDto, UpdateTeacherDto } from "../types/teacher";
import { Teacher } from "../models/teacher.pg.entity";
import { UpdateResult } from "typeorm";
import { createAppError } from "../middlewares/errorHandler";

export class TeacherService {
    constructor(private readonly teacherRepository: ITeacherRepository) { }

    async create(teacher: CreateTeacherDto): Promise<Teacher> {
        const teacherCreated = await this.teacherRepository.create(teacher);
        if (!teacherCreated) {
            throw createAppError('Teacher already exists', '409', 409);
        }
        return teacherCreated;
    }

    async findAll(filter: FilterTeacherDto): Promise<ResponseTeacherDto> {
        return this.teacherRepository.findAll(filter);
    }

    async findById(id: string): Promise<Teacher | null> {
        const teacher = await this.teacherRepository.findById(id);
        if (!teacher) {
            throw createAppError('Teacher not found', '404', 404);
        }
        return teacher;
    }

    async update(id: string, teacher: Omit<UpdateTeacherDto, 'email'>): Promise<void> {
        const teacherFound = await this.teacherRepository.findById(id);
        if (!teacherFound) {
            throw createAppError('Teacher not found', '404', 404);
        }
        await this.teacherRepository.update(id, teacher);
    }

    async updateStatus(id: string, status: UpdateTeacherDto['status']): Promise<void> {
        const teacherFound = await this.teacherRepository.findById(id);
        if (!teacherFound) {
            throw createAppError('Teacher not found', '404', 404);
        }
        if (teacherFound.deletedAt) {
            throw createAppError('Teacher is already deleted', '400', 400);
        }
        await this.teacherRepository.updateStatus(id, status);
    }

    async search(q: string, specialization?: string): Promise<ResponseTeacherDto> {
        return this.teacherRepository.search(q, specialization);
    }

    async delete(id: string): Promise<void> {
        const teacherFound = await this.teacherRepository.findById(id);
        if (!teacherFound) {
            throw createAppError('Teacher not found', '404', 404);
        }
        if (teacherFound.deletedAt) {
            throw createAppError('Teacher is already deleted', '400', 400);
        }
        await this.teacherRepository.delete(id);
    }
}