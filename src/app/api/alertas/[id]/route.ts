import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Marcar alerta como completada/inactiva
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

    // Validar propiedad
    const existing = await prisma.alerta.findUnique({
      where: { id },
      include: { vehiculo: true },
    });

    if (!existing || existing.vehiculo.userId !== session.user.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const { activa } = await req.json();

    const alerta = await prisma.alerta.update({
      where: { id },
      data: { activa },
    });

    return NextResponse.json(alerta);
  } catch (error) {
    return NextResponse.json({ error: "Error al actualizar alerta" }, { status: 400 });
  }
}
