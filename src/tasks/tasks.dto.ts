export interface CreateTaskDto {
    title: string;
}

export interface UpdateTaskDto {
    title?: string;
    completed?: boolean;
}

export interface TaskIdParams {
    id: string;
}

export interface TaskListQuery {
    page?: string;
    limit?: string;
    completed?: string;
    search?: string;
}