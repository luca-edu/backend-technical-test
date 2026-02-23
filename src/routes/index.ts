import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { AppDataSource } from '../config/database.pg';
import { getRedisStatus, RedisStatus } from '../config/redis';
import { TeacherService } from '../services/teacher.service';
import { CreateTeacherSchema, FilterTeacherDto, SearchTeacherDto, UpdateTeacherSchema, UpdateTeacherStatusSchema, IdSchema } from '../types/teacher';

interface HealthResponse {
  status: 'ok';
  timestamp: string;
  services: {
    postgres: 'connected' | 'disconnected';
    mongo: 'connected' | 'disconnected';
    redis: RedisStatus;
  };
}
export function routes(teacherService: TeacherService) {
  const router = Router();
  router.get('/health', (_req: Request, res: Response<HealthResponse>) => {
    const response: HealthResponse = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: {
        postgres: AppDataSource.isInitialized ? 'connected' : 'disconnected',
        mongo: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        redis: getRedisStatus(),
      },
    };

    res.status(200).json(response);
  });

  router.post('/teachers', async (_req: Request, res: Response) => {
    const result = CreateTeacherSchema.safeParse(_req.body);
    if (!result.success) {
      return res.status(400).json({ errors: result.error.issues });
    }
    const teacher = await teacherService.create(result.data);
    res.status(201).json(teacher);
  });

  router.get('/teachers', async (_req: Request, res: Response) => {
    const teachers = await teacherService.findAll(_req.query as FilterTeacherDto);
    res.status(200).json(teachers);
  });

  router.get('/teachers/search', async (_req: Request, res: Response) => {
    const teachers = await teacherService.search(_req.query.q as string, _req.query.specialization as string);
    res.status(200).json(teachers);
  });

  router.get('/teachers/:id', async (_req: Request, res: Response) => {
    const result = IdSchema.safeParse(_req.params.id);
    if (!result.success) {
      return res.status(400).json({ errors: result.error.issues });
    }
    const teacher = await teacherService.findById(result.data);
    res.status(200).json(teacher);
  });

  router.put('/teachers/:id', async (_req: Request, res: Response) => {
    const resultId = IdSchema.safeParse(_req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ errors: resultId.error.issues });
    }
    const result = UpdateTeacherSchema.safeParse(_req.body);
    if (!result.success) {
      return res.status(400).json({ errors: result.error.issues });
    }
    const teacher = await teacherService.update(resultId.data, result.data);
    res.status(200).json(teacher);
  });

  router.patch('/teachers/:id/status', async (_req: Request, res: Response) => {
    const resultId = IdSchema.safeParse(_req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ errors: resultId.error.issues });
    }
    const result = UpdateTeacherStatusSchema.safeParse(_req.body);
    if (!result.success) {
      return res.status(400).json({ errors: result.error.issues });
    }
    const teacher = await teacherService.updateStatus(_req.params.id as string, result.data.status);
    res.status(200).json(teacher);
  });

  router.delete('/teachers/:id', async (_req: Request, res: Response) => {
    const resultId = IdSchema.safeParse(_req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ errors: resultId.error.issues });
    }
    await teacherService.delete(resultId.data);
    res.status(204).send();
  });
  return router;
}

