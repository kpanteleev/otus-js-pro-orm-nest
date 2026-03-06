import {Controller, Get, Post, Put, Delete, Param, Query, Body, HttpException, HttpStatus} from '@nestjs/common';
import {TasksService} from './tasks.service';
import type {TaskListQuery, CreateTaskDto, UpdateTaskDto} from './tasks.dto';
import {success, error} from '../utils/response';

@Controller('tasks')
export class TasksController {
    constructor(private readonly tasksService: TasksService) {}

    @Get()
    async getAll(@Query() query: TaskListQuery) {
        try {
            const result = await this.tasksService.findAll(query);
            return success(result.data, result.meta);
        } catch (e) {
            throw new HttpException(error('Failed to fetch tasks'), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Get(':id')
    async getById(@Param('id') id: string) {
        const taskId = Number(id);
        if (Number.isNaN(taskId)) {
            throw new HttpException(error('Invalid id', 400), HttpStatus.BAD_REQUEST);
        }

        const task = await this.tasksService.getById(taskId);

        if (!task) {
            throw new HttpException(error('Task not found', 404), HttpStatus.NOT_FOUND);
        }

        return success(task);
    }

    @Post()
    async create(@Body() dto: CreateTaskDto) {
        if (!dto.title || dto.title.trim() === '') {
            throw new HttpException(error('Title is required', 400), HttpStatus.BAD_REQUEST);
        }

        const task = await this.tasksService.create({title: dto.title.trim()});
        return success(task);
    }

    @Put(':id')
    async update(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
        const taskId = Number(id);
        if (Number.isNaN(taskId)) {
            throw new HttpException(error('Invalid id', 400), HttpStatus.BAD_REQUEST);
        }

        if (dto.title !== undefined && dto.title.trim() === '') {
            throw new HttpException(error('Title must be non-empty string', 400), HttpStatus.BAD_REQUEST);
        }

        const task = await this.tasksService.update(taskId, {title: dto.title?.trim(), completed: dto.completed});

        if (!task) {
            throw new HttpException(error('Task not found', 404), HttpStatus.NOT_FOUND);
        }

        return success(task);
    }

    @Delete(':id')
    async delete(@Param('id') id: string) {
        const taskId = Number(id);

        if (Number.isNaN(taskId)) {
            throw new HttpException(error('Invalid id', 400), HttpStatus.BAD_REQUEST);
        }

        const deleted = await this.tasksService.delete(taskId);

        if (!deleted) {
            throw new HttpException(error('Task not found', 404), HttpStatus.NOT_FOUND);
        }

        return success(null);
    }
}