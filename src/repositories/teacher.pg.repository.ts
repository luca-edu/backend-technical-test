import { FilterTeacherDto, ITeacherRepository, ResponseTeacherDto, UpdateTeacherDto } from "../types/teacher";
import { Teacher } from "../models/teacher.pg.entity";
import { ILike, Repository, UpdateResult } from "typeorm";

export class TeacherRepository implements ITeacherRepository {
    constructor(private readonly teacherRepository: Repository<Teacher>) { }

    async create(teacher: Teacher): Promise<Teacher | null> {
        const existTeacher = await this.teacherRepository.findOneBy({ email: teacher.email });
        if (existTeacher) {
            return null;
        }
        return this.teacherRepository.save(teacher);
    }

    async findAll(filter: FilterTeacherDto): Promise<any> {
        const [data, total] = await this.teacherRepository.findAndCount({
            where: {
                status: filter.status,
                specialization: filter.specialization,
            },
            order: {
                [filter.sortBy || 'createdAt']: filter.sortOrder || 'desc',
            },
            skip: ((filter.page || 1) - 1) * (filter.limit || 10),
            take: filter.limit || 10,
        });
        return {
            data,
            pagination: {
                page: filter.page || 1,
                limit: filter.limit || 10,
                total,
                totalPages: Math.ceil(total / (filter.limit || 10)),
            },
        };
    }

    async findById(id: string): Promise<Teacher | null> {
        return this.teacherRepository.findOneBy({ id });
    }

    async update(id: string, teacher: Omit<UpdateTeacherDto, 'email'>): Promise<void> {
        this.teacherRepository.update(id, teacher);
    }

    async updateStatus(id: string, status: UpdateTeacherDto['status']): Promise<UpdateResult> {
        return await this.teacherRepository.update(id, { status });
    }

    async search(q: string, specialization?: string): Promise<ResponseTeacherDto> {
        const [data, total] = await this.teacherRepository.findAndCount({
            where: [
                { specialization: ILike(`%${specialization}%`) },
                { email: ILike(`%${q}%`) },
                { firstName: ILike(`%${q}%`) },
                { lastName: ILike(`%${q}%`) },
            ],
            order: {
                createdAt: 'desc',
            },
            skip: ((1) - 1) * (10),
            take: 10,
        });
        return {
            data,
            pagination: {
                page: 1,
                limit: 10,
                total,
                totalPages: Math.ceil(total / 10),
            },
        };
    }

    async delete(id: string): Promise<void> {
        await this.teacherRepository.update(id, { deletedAt: new Date(), status: 'inactive' });
    }
}