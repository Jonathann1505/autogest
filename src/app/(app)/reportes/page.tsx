"use client";

import { useQuery } from "@tanstack/react-query";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'];

export default function ReportesPage() {
  const { data: mantenimientos, isLoading } = useQuery<any[]>({
    queryKey: ["mantenimientos"],
    queryFn: async () => {
      const res = await fetch("/api/mantenimiento");
      if (!res.ok) throw new Error("Error fetching");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh] text-emerald-600">
        <Loader2 className="w-12 h-12 animate-spin" />
      </div>
    );
  }

  // 1. Procesamiento de datos para Gráfico de Barras (Gasto por Mes)
  const gastosPorMes = mantenimientos?.reduce((acc: any, mant: any) => {
    const fecha = new Date(mant.fecha);
    const mes = `${fecha.toLocaleString('es-ES', { month: 'short' })} ${fecha.getFullYear()}`;
    
    if (!acc[mes]) {
      acc[mes] = { nombre: mes, total: 0 };
    }
    acc[mes].total += mant.costo;
    return acc;
  }, {});

  const dataBarras = Object.values(gastosPorMes || {}).slice(-6); // Últimos 6 meses con datos

  // 2. Procesamiento de datos para Gráfico de Pastel (Distribución por Tipo)
  const gastosPorTipo = mantenimientos?.reduce((acc: any, mant: any) => {
    const tipoStr = mant.tipo.replace(/_/g, ' ');
    if (!acc[tipoStr]) {
      acc[tipoStr] = { name: tipoStr, value: 0 };
    }
    acc[tipoStr].value += mant.costo;
    return acc;
  }, {});

  const dataPastel = Object.values(gastosPorTipo || {});

  const formatoMoneda = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reportes y Análisis</h1>
        <p className="text-slate-500">Visualiza el comportamiento de los gastos de tus vehículos</p>
      </div>

      {(!mantenimientos || mantenimientos.length === 0) ? (
        <Card className="border-dashed bg-slate-50 dark:bg-slate-900/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-slate-500">
            <BarChart className="w-16 h-16 mb-4 opacity-20" />
            <p className="text-lg font-medium text-slate-700 dark:text-slate-300">No hay datos suficientes</p>
            <p className="text-sm">Registra mantenimientos con costos para generar estas gráficas.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-lg border-0 bg-white/50 dark:bg-slate-900/50 backdrop-blur">
            <CardHeader>
              <CardTitle>Inversión Histórica</CardTitle>
              <CardDescription>Evolución del gasto mensual en mantenimiento</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dataBarras}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                  <XAxis 
                    dataKey="nombre" 
                    tick={{fill: 'currentColor', opacity: 0.5}} 
                    axisLine={false} 
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{fill: 'currentColor', opacity: 0.5}} 
                    axisLine={false} 
                    tickLine={false}
                    tickFormatter={(value) => `$${value/1000}k`}
                  />
                  <RechartsTooltip 
                    cursor={{fill: 'currentColor', opacity: 0.05}}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    formatter={(value: any) => [formatoMoneda.format(value), "Inversión"]}
                  />
                  <Legend />
                  <Bar dataKey="total" name="Gasto Total" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0 bg-white/50 dark:bg-slate-900/50 backdrop-blur">
            <CardHeader>
              <CardTitle>Distribución de Gastos</CardTitle>
              <CardDescription>Costo acumulado por tipo de servicio</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dataPastel}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={130}
                    paddingAngle={5}
                    dataKey="value"
                    label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {dataPastel.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    formatter={(value: any) => formatoMoneda.format(value)}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
