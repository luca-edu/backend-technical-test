import { UpdateResult } from "typeorm";
import { Teacher } from "../models/teacher.pg.entity";
import { z } from "zod";

export interface CreateTeacherDto {
    email: string;
    firstName: string;
    lastName: string;
    specialization: string;
    phoneNumber?: string;
    hireDate: Date;
}

export interface UpdateTeacherDto extends CreateTeacherDto {
    status?: 'active' | 'inactive' | 'on_leave';
}

export interface FilterTeacherDto {
    page?: number;
    limit?: number;
    status?: 'active' | 'inactive' | 'on_leave';
    specialization?: string;
    sortBy?: 'firstName' | 'lastName' | 'hireDate' | 'createdAt';
    sortOrder?: 'asc' | 'desc';
}

export interface SearchTeacherDto {
    q?: string;
    specialization?: string;
}
export interface ResponseTeacherDto {
    data: Teacher[];
    pagination: { page: number, limit: number, total: number, totalPages: number };
}

export interface ITeacherRepository {
    create(teacher: CreateTeacherDto): Promise<Teacher | null>;
    findAll(filter: FilterTeacherDto): Promise<ResponseTeacherDto>;
    findById(id: string): Promise<Teacher | null>;
    update(id: string, teacher: Omit<UpdateTeacherDto, 'email'>): Promise<void>;
    updateStatus(id: string, status: UpdateTeacherDto['status']): Promise<UpdateResult>;
    search(q: string, specialization?: string): Promise<ResponseTeacherDto>;
    delete(id: string): Promise<void>;
}

const today = new Date();
today.setHours(0, 0, 0, 0);
export const CreateTeacherSchema = z.object({
    email: z.email(),
    firstName: z.string().min(2, 'First name is required'),
    lastName: z.string().min(2, 'Last name is required'),
    specialization: z.string(),
    phoneNumber: z.string().optional(),
    hireDate: z.coerce.date().refine((date) => date <= today, 'Hire date cannot be in the future'),
});

export const UpdateTeacherSchema = CreateTeacherSchema.omit({ email: true }).and(z.object({ status: z.enum(['active', 'inactive', 'on_leave']).optional() }));

export const UpdateTeacherStatusSchema = z.object({
    status: z.enum(['active', 'inactive', 'on_leave']),
});

export const IdSchema = z.uuid('Invalid UUID');
