import {Injectable} from '@nestjs/common';
import {PrismaClient} from '@prisma/client';
import {PrismaPg} from '@prisma/adapter-pg';
import 'dotenv/config';

@Injectable()
export class PrismaService extends PrismaClient {
    constructor() {
        const connectionString = process.env.DATABASE_URL;
        const adapter = new PrismaPg({
            connectionString: connectionString,
        });
        super({adapter, log: ['query', 'info', 'warn', 'error']});
    }
}