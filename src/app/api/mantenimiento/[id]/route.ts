import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mantenimientoSchema } from "@/lib/validators";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const mantenimiento = await prisma.mantenimiento.findUnique({
      where: { id },
      include: { vehiculo: true },
    });

    if (!mantenimiento || mantenimiento.vehiculo.userId !== session.user.id) {
      return NextResponse.json({ error: "Mantenimiento no encontrado" }, { status: 404 });
    }

    return NextResponse.json(mantenimiento);
  } catch (error) {
    return NextResponse.json({ error: "Error al obtener mantenimiento" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    // Verificar propiedad
    const existing = await prisma.mantenimiento.findUnique({
      where: { id },
      include: { vehiculo: true },
    });

    if (!existing || existing.vehiculo.userId !== session.user.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const body = await req.json();
    const data = mantenimientoSchema.parse({
      ...body,
      fecha: new Date(body.fecha),
    });

    const mantenimiento = await prisma.mantenimiento.update({
      where: { id },
      data,
    });

    return NextResponse.json(mantenimiento);
  } catch (error) {
    return NextResponse.json({ error: "Error al actualizar mantenimiento" }, { status: 400 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const existing = await prisma.mantenimiento.findUnique({
      where: { id },
      include: { vehiculo: true },
    });

    if (!existing || existing.vehiculo.userId !== session.user.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    await prisma.mantenimiento.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Error al eliminar mantenimiento" }, { status: 500 });
  }
}
