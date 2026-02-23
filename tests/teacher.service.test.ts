import { TeacherService } from '../src/services/teacher.service';
import { ITeacherRepository } from '../src/types/teacher';
import { Teacher } from '../src/models/teacher.pg.entity';

// Helper: crea un repo mockeado (sin implementaciones reales)
function makeRepoMock(): jest.Mocked<ITeacherRepository> {
    return {
        create: jest.fn(),
        findAll: jest.fn(),
        findById: jest.fn(),
        update: jest.fn(),
        updateStatus: jest.fn(),
        search: jest.fn(),
        delete: jest.fn(),
    } as any;
}

describe('TeacherService', () => {
    let repo: jest.Mocked<ITeacherRepository>;
    let service: TeacherService;

    beforeEach(() => {
        repo = makeRepoMock();
        service = new TeacherService(repo);
    });

    describe('create', () => {
        it('returns created teacher when repository returns teacher', async () => {
            const created = { id: '1' } as Teacher;
            repo.create.mockResolvedValue(created);

            const result = await service.create({} as any);

            expect(repo.create).toHaveBeenCalledTimes(1);
            expect(result).toBe(created);
        });

        it('throws 409 when repository returns null/undefined', async () => {
            repo.create.mockResolvedValue(undefined as any);

            await expect(service.create({} as any)).rejects.toMatchObject({
                statusCode: 409,
                message: 'Teacher already exists',
            });
        });
    });

    describe('update', () => {
        it('calls repository.update when teacher exists', async () => {
            repo.findById.mockResolvedValue({ id: '1' } as Teacher);
            repo.update.mockResolvedValue(undefined as any);

            await service.update('1', { firstName: 'A' } as any);

            expect(repo.findById).toHaveBeenCalledWith('1');
            expect(repo.update).toHaveBeenCalledWith('1', { firstName: 'A' });
        });

        it('throws 404 when teacher not found', async () => {
            repo.findById.mockResolvedValue(null);

            await expect(service.update('404', { firstName: 'A' } as any)).rejects.toMatchObject({
                statusCode: 404,
                message: 'Teacher not found',
            });

            expect(repo.update).not.toHaveBeenCalled();
        });

        it('propagates repository.update error (requires await in service.update)', async () => {
            repo.findById.mockResolvedValue({ id: '1' } as Teacher);
            repo.update.mockRejectedValue(new Error('DB error'));

            await expect(service.update('1', { firstName: 'A' } as any)).rejects.toBeDefined();
        });
    });

    describe('updateStatus', () => {
        it('updates status when teacher exists and not deleted', async () => {
            repo.findById.mockResolvedValue({ id: '1', deletedAt: null } as any);
            repo.updateStatus.mockResolvedValue(undefined as any);

            await service.updateStatus('1', 'active' as any);

            expect(repo.findById).toHaveBeenCalledWith('1');
            expect(repo.updateStatus).toHaveBeenCalledWith('1', 'active');
        });

        it('throws 404 when teacher not found', async () => {
            repo.findById.mockResolvedValue(null);

            await expect(service.updateStatus('404', 'active' as any)).rejects.toMatchObject({
                statusCode: 404,
                message: 'Teacher not found',
            });

            expect(repo.updateStatus).not.toHaveBeenCalled();
        });

        it('throws 400 when teacher is already deleted', async () => {
            repo.findById.mockResolvedValue({ id: '1', deletedAt: new Date() } as any);

            await expect(service.updateStatus('1', 'active' as any)).rejects.toMatchObject({
                statusCode: 400,
                message: 'Teacher is already deleted',
            });

            expect(repo.updateStatus).not.toHaveBeenCalled();
        });
    });

    describe('delete', () => {
        it('deletes when teacher exists and not deleted', async () => {
            repo.findById.mockResolvedValue({ id: '1', deletedAt: null } as any);
            repo.delete.mockResolvedValue(undefined as any);

            await service.delete('1');

            expect(repo.findById).toHaveBeenCalledWith('1');
            expect(repo.delete).toHaveBeenCalledWith('1');
        });

        it('throws 404 when not found', async () => {
            repo.findById.mockResolvedValue(null);

            await expect(service.delete('404')).rejects.toMatchObject({
                statusCode: 404,
                message: 'Teacher not found',
            });

            expect(repo.delete).not.toHaveBeenCalled();
        });

        it('throws 400 when already deleted', async () => {
            repo.findById.mockResolvedValue({ id: '1', deletedAt: new Date() } as any);

            await expect(service.delete('1')).rejects.toMatchObject({
                statusCode: 400,
                message: 'Teacher is already deleted',
            });

            expect(repo.delete).not.toHaveBeenCalled();
        });
    });
});