export function success<T, M = unknown>(data: T, meta?: M) {
    const response: {
        success: true;
        data: T;
        error: null;
        meta?: M;
    } = {
        success: true,
        data,
        error: null,
    };

    if (meta !== undefined) {
        response.meta = meta;
    }

    return response;
}

export function error(message: string, code = 500) {
    return {
        success: false,
        data: null,
        error: {
            code,
            message,
        },
    };
}