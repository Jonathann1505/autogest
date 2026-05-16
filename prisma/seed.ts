import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Iniciando seed de datos...');

  // Limpiar base de datos
  await prisma.alerta.deleteMany();
  await prisma.mantenimiento.deleteMany();
  await prisma.vehiculo.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  // Crear usuario administrador
  const admin = await prisma.user.create({
    data: {
      name: 'Administrador',
      email: 'admin@autogest.com',
      emailVerified: true,
      password: 'hashed_password_placeholder', // Better Auth usará esto temporalmente si usamos credenciales manuales
      role: 'ADMIN',
    },
  });

  // Crear usuario normal
  const user = await prisma.user.create({
    data: {
      name: 'Usuario Prueba',
      email: 'user@autogest.com',
      emailVerified: true,
      password: 'hashed_password_placeholder',
      role: 'USER',
    },
  });

  // Crear vehículos para el usuario normal
  const vehiculo1 = await prisma.vehiculo.create({
    data: {
      placa: 'ABC-123',
      marca: 'Toyota',
      modelo: 'Corolla',
      color: 'Blanco',
      kilometraje: 45000,
      anio: 2020,
      userId: user.id,
    },
  });

  const vehiculo2 = await prisma.vehiculo.create({
    data: {
      placa: 'XYZ-987',
      marca: 'Chevrolet',
      modelo: 'Spark',
      color: 'Gris',
      kilometraje: 85000,
      anio: 2018,
      userId: user.id,
    },
  });

  // Crear mantenimientos
  await prisma.mantenimiento.createMany({
    data: [
      {
        vehiculoId: vehiculo1.id,
        tipo: 'ACEITE',
        fecha: new Date('2023-10-15'),
        kilometraje: 40000,
        descripcion: 'Cambio de aceite sintético 5W30',
        costo: 120000,
      },
      {
        vehiculoId: vehiculo1.id,
        tipo: 'FRENOS',
        fecha: new Date('2023-12-05'),
        kilometraje: 43000,
        descripcion: 'Cambio de pastillas delanteras',
        costo: 180000,
      },
      {
        vehiculoId: vehiculo2.id,
        tipo: 'SOAT',
        fecha: new Date('2023-05-20'),
        kilometraje: 80000,
        descripcion: 'Renovación de SOAT anual',
        costo: 550000,
      },
    ],
  });

  // Crear alertas activas e inactivas
  await prisma.alerta.createMany({
    data: [
      {
        vehiculoId: vehiculo1.id,
        tipo: 'CAMBIO_ACEITE',
        mensaje: 'Próximo cambio de aceite sugerido a los 45,000 km',
        kmLimite: 45000,
        fechaLimite: new Date('2024-04-15'),
        activa: true,
      },
      {
        vehiculoId: vehiculo2.id,
        tipo: 'VENCIMIENTO_SOAT',
        mensaje: 'El SOAT está por vencer pronto',
        fechaLimite: new Date('2024-05-20'),
        activa: true,
      },
      {
        vehiculoId: vehiculo1.id,
        tipo: 'REVISION_KILOMETRAJE',
        mensaje: 'Revisión de 40,000 km realizada',
        kmLimite: 40000,
        activa: false,
      },
    ],
  });

  console.log('✅ Seed de base de datos completado exitosamente.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
