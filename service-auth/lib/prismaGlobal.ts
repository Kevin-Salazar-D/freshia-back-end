//LOGICA PARA HACER LA CONEXION A LA DB 

import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from "pg";

//tomamos la URL de la conexion
const connectionString = process.env.DATABASE_URL!;

//creamos el adapatador para conectarnos a POSTGRES SQL
const pool = new pg.Pool({
  connectionString
})

//guardamos el adapatador
const adapter = new PrismaPg(pool);

const prismaDB = global.prisma || new PrismaClient({
  adapter,
  log: ['query', 'error', 'warn'],
});

//cuando el servicio este en produccion 
if (process.env.NODE_ENV !== 'production') global.prisma = prismaDB;


export default prismaDB;