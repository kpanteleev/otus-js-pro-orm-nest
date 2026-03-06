import {Injectable} from '@nestjs/common';
import {CreateTaskDto, UpdateTaskDto, TaskListQuery} from './tasks.dto';
import {PrismaService} from "../prisma.service";

@Injectable()
export class TasksService {
    constructor(private readonly prisma: PrismaService) {
    }

    async findAll(query?: TaskListQuery) {
        const page = query?.page ? parseInt(query.page, 10) : 1;
        const limit = query?.limit ? parseInt(query.limit, 10) : undefined;
        const completed = query?.completed === undefined ? undefined : query.completed === 'true';

        const where: {
            completed?: boolean;
            title?: { contains: string; mode: 'insensitive' };
        } = {};

        if (completed !== undefined) {
            where.completed = completed;
        }

        if (query?.search) {
            where.title = {contains: query.search, mode: 'insensitive'};
        }

        const total = await this.prisma.task.count({where});
        const data = await this.prisma.task.findMany({
            where,
            skip: limit ? (page - 1) * limit : undefined,
            take: limit,
            orderBy: {createdAt: 'desc'},
        });

        return {
            data,
            meta: {
                total,
                page,
                limit: limit ?? total,
                pages: limit ? Math.ceil(total / limit) : 1,
            },
        };
    }

    async getById(id: number) {
        return this.prisma.task.findUnique({where: {id}});
    }

    async create(dto: CreateTaskDto) {
        return this.prisma.task.create({data: {title: dto.title}});
    }

    async update(id: number, dto: UpdateTaskDto) {
        try {
            return await this.prisma.task.update({where: {id}, data: dto});
        } catch {
            return null;
        }
    }

    async delete(id: number) {
        try {
            await this.prisma.task.delete({where: {id}});
            return true;
        } catch {
            return false;
        }
    }

    async reset() {
        await this.prisma.task.deleteMany({});
    }
}