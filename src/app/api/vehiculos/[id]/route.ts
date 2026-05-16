import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vehiculoSchema } from "@/lib/validators";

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

    const vehiculo = await prisma.vehiculo.findUnique({
      where: { id, userId: session.user.id },
    });

    if (!vehiculo) return NextResponse.json({ error: "Vehículo no encontrado" }, { status: 404 });

    return NextResponse.json(vehiculo);
  } catch (error) {
    return NextResponse.json({ error: "Error al obtener vehículo" }, { status: 500 });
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

    const body = await req.json();
    const validatedData = vehiculoSchema.parse(body);

    const vehiculo = await prisma.vehiculo.update({
      where: { id, userId: session.user.id },
      data: validatedData,
    });

    return NextResponse.json(vehiculo);
  } catch (error) {
    return NextResponse.json({ error: "Error al actualizar vehículo" }, { status: 400 });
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

    await prisma.vehiculo.delete({
      where: { id, userId: session.user.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Error al eliminar vehículo" }, { status: 500 });
  }
}
