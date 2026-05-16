import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mantenimientoSchema } from "@/lib/validators";
import { TipoMantenimiento, TipoAlerta } from "@prisma/client";
import { enviarAlertaEmail } from "@/lib/email";

export async function GET(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const mantenimientos = await prisma.mantenimiento.findMany({
      where: {
        vehiculo: {
          userId: session.user.id,
        },
      },
      orderBy: { fecha: "desc" },
      include: {
        vehiculo: {
          select: { placa: true, marca: true, modelo: true },
        },
      },
    });

    return NextResponse.json(mantenimientos);
  } catch (error) {
    return NextResponse.json({ error: "Error al obtener mantenimientos" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const body = await req.json();
    const data = mantenimientoSchema.parse({
      ...body,
      fecha: new Date(body.fecha),
    });

    // Validar que el vehículo pertenece al usuario
    const vehiculo = await prisma.vehiculo.findUnique({
      where: { id: data.vehiculoId, userId: session.user.id },
    });

    if (!vehiculo) return NextResponse.json({ error: "Vehículo no encontrado" }, { status: 404 });

    // 1. Crear el mantenimiento
    const mantenimiento = await prisma.mantenimiento.create({
      data,
    });

    // 2. Actualizar kilometraje del vehículo si es mayor al actual
    if (data.kilometraje > vehiculo.kilometraje) {
      await prisma.vehiculo.update({
        where: { id: vehiculo.id },
        data: { kilometraje: data.kilometraje },
      });
    }

    // 3. Lógica para generar la próxima alerta automática
    let tipoAlerta: TipoAlerta | null = null;
    let fechaLimite: Date | null = null;
    let kmLimite: number | null = null;
    let mensaje = "";

    const fechaBase = new Date(data.fecha);

    switch (data.tipo) {
      case TipoMantenimiento.ACEITE:
        tipoAlerta = TipoAlerta.CAMBIO_ACEITE;
        kmLimite = data.kilometraje + 5000;
        fechaLimite = new Date(fechaBase.setMonth(fechaBase.getMonth() + 3));
        mensaje = `Próximo cambio de aceite a los ${kmLimite.toLocaleString()} km`;
        break;
      case TipoMantenimiento.SOAT:
        tipoAlerta = TipoAlerta.VENCIMIENTO_SOAT;
        fechaLimite = new Date(fechaBase.setFullYear(fechaBase.getFullYear() + 1));
        fechaLimite.setDate(fechaLimite.getDate() - 30); // Alertar 30 días antes
        mensaje = `Renovación de SOAT en menos de 30 días`;
        break;
      case TipoMantenimiento.TECNOMECANICA:
        tipoAlerta = TipoAlerta.TECNOMECANICA;
        fechaLimite = new Date(fechaBase.setFullYear(fechaBase.getFullYear() + 1));
        fechaLimite.setDate(fechaLimite.getDate() - 30);
        mensaje = `Renovación de Tecnomecánica en menos de 30 días`;
        break;
      default:
        tipoAlerta = TipoAlerta.MANTENIMIENTO_PREVENTIVO;
        fechaLimite = new Date(fechaBase.setMonth(fechaBase.getMonth() + 6));
        mensaje = `Revisión general recomendada (${data.tipo})`;
    }

    if (tipoAlerta) {
      // Opcional: Desactivar alertas anteriores del mismo tipo para este vehículo
      await prisma.alerta.updateMany({
        where: { vehiculoId: vehiculo.id, tipo: tipoAlerta, activa: true },
        data: { activa: false },
      });

      // Crear nueva alerta
      await prisma.alerta.create({
        data: {
          vehiculoId: vehiculo.id,
          tipo: tipoAlerta,
          mensaje,
          fechaLimite,
          kmLimite,
          activa: true,
        },
      });

      // Enviar email de notificación (sin bloquear la respuesta)
      enviarAlertaEmail({
        to: session.user.email,
        userName: session.user.name || "Usuario",
        vehiculo: {
          marca: vehiculo.marca,
          modelo: vehiculo.modelo,
          placa: vehiculo.placa,
        },
        alerta: {
          tipo: tipoAlerta,
          mensaje,
          fechaLimite,
          kmLimite,
        },
      }).catch((err) => console.error("Error enviando email:", err));
    }

    return NextResponse.json(mantenimiento, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Error al registrar mantenimiento" }, { status: 400 });
  }
}
