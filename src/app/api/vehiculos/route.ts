import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vehiculoSchema } from "@/lib/validators";

export async function GET(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const vehiculos = await prisma.vehiculo.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      include: {
        alertas: {
          where: { activa: true },
        },
      },
    });

    return NextResponse.json(vehiculos);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener los vehículos" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const validatedData = vehiculoSchema.parse(body);

    const vehiculo = await prisma.vehiculo.create({
      data: {
        ...validatedData,
        userId: session.user.id,
      },
    });

    return NextResponse.json(vehiculo, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al crear el vehículo" },
      { status: 400 }
    );
  }
}
