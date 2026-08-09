import 'dotenv/config';
import {PrismaNeon} from '@prisma/adapter-neon';
import {PrismaClient} from '@prisma/client';

const connectionString=  process.env.DATABASSE_URL;
const adapter= new PrismaNeon({connectionString})
const prisma=new PrismaClient(adapter);

export default prisma;
