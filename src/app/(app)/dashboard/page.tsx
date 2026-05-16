import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CarFront, AlertCircle, Wrench, DollarSign, Calendar } from "lucide-react";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return null;

  const userId = session.user.id;

  // Consultas a base de datos en paralelo
  const [
    totalVehiculos,
    alertasActivas,
    mantenimientosRecientes,
    alertasUrgentes,
    gastosMes
  ] = await Promise.all([
    prisma.vehiculo.count({ where: { userId } }),
    prisma.alerta.count({ where: { vehiculo: { userId }, activa: true } }),
    prisma.mantenimiento.findMany({
      where: { vehiculo: { userId } },
      orderBy: { fecha: "desc" },
      take: 5,
      include: { vehiculo: { select: { placa: true, marca: true } } },
    }),
    prisma.alerta.findMany({
      where: { 
        vehiculo: { userId }, 
        activa: true,
        OR: [
          { fechaLimite: { lte: new Date() } },
          // Nota: kmLimite requeriría un join complejo para comparar con el km actual del vehículo,
          // por lo que filtraremos las más urgentes por fecha primero en este dashboard resumido.
        ]
      },
      orderBy: { fechaLimite: "asc" },
      take: 4,
      include: { vehiculo: { select: { placa: true } } },
    }),
    // Gastos del mes actual
    prisma.mantenimiento.aggregate({
      where: {
        vehiculo: { userId },
        fecha: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1), // Primer día del mes
        }
      },
      _sum: { costo: true }
    })
  ]);

  const formatoMoneda = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
  const totalGasto = gastosMes._sum.costo || 0;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Bienvenido, {session.user.name.split(" ")[0]}</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Mis Vehículos</CardTitle>
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg">
              <CarFront className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-800 dark:text-slate-100">{totalVehiculos}</div>
            <p className="text-xs text-slate-500 mt-1">Registrados en cuenta</p>
          </CardContent>
        </Card>

        <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Alertas Activas</CardTitle>
            <div className="p-2 bg-red-100 dark:bg-red-900/50 rounded-lg">
              <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-800 dark:text-slate-100">{alertasActivas}</div>
            <p className="text-xs text-slate-500 mt-1">Requieren revisión</p>
          </CardContent>
        </Card>

        <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Servicios (Mes)</CardTitle>
            <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
              <Wrench className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-800 dark:text-slate-100">
              {mantenimientosRecientes.filter(m => new Date(m.fecha).getMonth() === new Date().getMonth()).length}
            </div>
            <p className="text-xs text-slate-500 mt-1">Mantenimientos realizados</p>
          </CardContent>
        </Card>

        <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Gasto Mensual</CardTitle>
            <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-lg">
              <DollarSign className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-800 dark:text-slate-100">{formatoMoneda.format(totalGasto)}</div>
            <p className="text-xs text-slate-500 mt-1">Acumulado en mantenimiento</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 bg-white/50 dark:bg-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Historial Reciente</CardTitle>
              <CardDescription>Últimos mantenimientos registrados</CardDescription>
            </div>
            <Link href="/mantenimiento" className="text-sm text-emerald-600 hover:underline">Ver todos</Link>
          </CardHeader>
          <CardContent>
            {mantenimientosRecientes.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No hay registros recientes.</p>
            ) : (
              <div className="space-y-4">
                {mantenimientosRecientes.map((m) => (
                  <div key={m.id} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 last:border-0 pb-3 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded-full">
                        <Wrench className="h-4 w-4 text-slate-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {m.vehiculo.marca} - {m.vehiculo.placa}
                        </p>
                        <p className="text-xs text-slate-500 truncate max-w-[200px]">
                          {m.tipo.replace(/_/g, ' ')}: {m.descripcion}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{formatoMoneda.format(m.costo)}</p>
                      <p className="text-xs text-slate-500">{format(new Date(m.fecha), "dd MMM", { locale: es })}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3 border-red-200 dark:border-red-900/50 bg-red-50/30 dark:bg-red-950/10 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-red-600 flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Alertas Urgentes
              </CardTitle>
              <CardDescription>Vencidas o por vencer pronto</CardDescription>
            </div>
            <Link href="/alertas" className="text-sm text-red-600 hover:underline">Ir a alertas</Link>
          </CardHeader>
          <CardContent>
            {alertasUrgentes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-emerald-600">
                <Calendar className="h-8 w-8 mb-2 opacity-50" />
                <p className="text-sm font-medium">No hay alertas urgentes</p>
              </div>
            ) : (
              <div className="space-y-4">
                {alertasUrgentes.map((alerta) => (
                  <div key={alerta.id} className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-red-100 dark:border-red-900 shadow-sm">
                    <div className="flex justify-between items-start mb-1">
                      <Badge variant="outline" className="border-red-200 text-red-700 dark:border-red-800 dark:text-red-400">
                        {alerta.vehiculo.placa}
                      </Badge>
                      {alerta.fechaLimite && (
                        <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                          {format(new Date(alerta.fechaLimite), "dd MMM", { locale: es })}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                      {alerta.mensaje}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
