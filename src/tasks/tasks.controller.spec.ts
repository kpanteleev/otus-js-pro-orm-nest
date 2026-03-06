import {Test, TestingModule} from '@nestjs/testing';
import {INestApplication, HttpStatus} from '@nestjs/common';
import {AppModule} from '../app.module';
import {CreateTaskDto, UpdateTaskDto} from './tasks.dto';
import {PrismaService} from "../prisma.service";
import request from "supertest";

describe('TasksController CRUD test', () => {
    let app: INestApplication;
    let prisma: PrismaService;

    beforeAll(async () => {
        process.env.NODE_ENV = 'test';

        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();

        prisma = app.get(PrismaService);

        await prisma.task.deleteMany();
    });

    afterAll(async () => {
        await app.close();
    });

    describe('CRUD /tasks', () => {
        let createdTaskId: number;

        it('GET /tasks - is empty array', async () => {
            const res = await request(app.getHttpServer()).get('/tasks');

            expect(res.status).toBe(HttpStatus.OK);
            expect(res.body.success).toBe(true);
            expect(res.body.data).toEqual([]);
        });

        it('POST /tasks - create task', async () => {
            const dto: CreateTaskDto = {title: 'New test task'};
            const res = await request(app.getHttpServer()).post('/tasks').send(dto);

            expect(res.status).toBe(HttpStatus.CREATED);
            expect(res.body.success).toBe(true);
            expect(res.body.data).toMatchObject({title: dto.title, completed: false});
            expect(typeof res.body.data.id).toBe('number');

            createdTaskId = res.body.data.id;
        });

        it('GET /tasks - added task in array', async () => {
            const res = await request(app.getHttpServer()).get('/tasks');

            expect(res.status).toBe(HttpStatus.OK);
            expect(res.body.data.length).toBe(1);
            expect(res.body.data[0].id).toBe(createdTaskId);
        });

        it('GET /tasks/:id - get added task by id', async () => {
            const res = await request(app.getHttpServer()).get(`/tasks/${createdTaskId}`);

            expect(res.status).toBe(HttpStatus.OK);
            expect(res.body.data.id).toBe(createdTaskId);
            expect(res.body.data.title).toBe('New test task');
        });

        it('PUT /tasks/:id - update added task', async () => {
            const updateDto: UpdateTaskDto = {title: 'Updated test task', completed: true};
            const res = await request(app.getHttpServer()).put(`/tasks/${createdTaskId}`).send(updateDto);

            expect(res.status).toBe(HttpStatus.OK);
            expect(res.body.data.title).toBe(updateDto.title);
            expect(res.body.data.completed).toBe(true);
        });

        it('DELETE /tasks/:id - delete task', async () => {
            const res = await request(app.getHttpServer()).delete(`/tasks/${createdTaskId}`);
            expect(res.status).toBe(HttpStatus.OK);
        });

        it('GET /tasks/:id - check removed task', async () => {
            const res = await request(app.getHttpServer()).get(`/tasks/${createdTaskId}`);

            expect(res.status).toBe(HttpStatus.NOT_FOUND);
            expect(res.body.success).toBe(false);
        });
    });
});