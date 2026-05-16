import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const alertas = await prisma.alerta.findMany({
      where: {
        vehiculo: {
          userId: session.user.id,
        },
      },
      orderBy: [
        { activa: "desc" },
        { fechaLimite: "asc" }
      ],
      include: {
        vehiculo: {
          select: { placa: true, marca: true, modelo: true, kilometraje: true },
        },
      },
    });

    return NextResponse.json(alertas);
  } catch (error) {
    return NextResponse.json({ error: "Error al obtener alertas" }, { status: 500 });
  }
}
