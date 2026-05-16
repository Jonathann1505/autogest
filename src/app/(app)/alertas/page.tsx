"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Bell, CarFront, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type AlertaItem = {
  id: string;
  vehiculoId: string;
  tipo: string;
  mensaje: string;
  fechaLimite: string | null;
  kmLimite: number | null;
  activa: boolean;
  vehiculo: { placa: string; marca: string; modelo: string; kilometraje: number };
};

export default function AlertasPage() {
  const queryClient = useQueryClient();

  const { data: alertas, isLoading } = useQuery<AlertaItem[]>({
    queryKey: ["alertas"],
    queryFn: async () => {
      const res = await fetch("/api/alertas");
      if (!res.ok) throw new Error("Error fetching alerts");
      return res.json();
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, activa }: { id: string, activa: boolean }) => {
      const res = await fetch(`/api/alertas/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activa }),
      });
      if (!res.ok) throw new Error("Failed to update");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alertas"] });
      toast.success("Estado de la alerta actualizado");
    },
    onError: () => toast.error("Error al actualizar la alerta"),
  });

  const isUrgente = (alerta: AlertaItem) => {
    if (!alerta.activa) return false;
    if (alerta.fechaLimite) {
      const isPast = new Date(alerta.fechaLimite) < new Date();
      if (isPast) return true;
    }
    if (alerta.kmLimite) {
      if (alerta.vehiculo.kilometraje >= alerta.kmLimite) return true;
    }
    return false;
  };

  const activas = alertas?.filter(a => a.activa) || [];
  const inactivas = alertas?.filter(a => !a.activa) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Centro de Alertas</h1>
        <p className="text-slate-500">Notificaciones automáticas y preventivas para tus vehículos</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="h-24 bg-slate-100 dark:bg-slate-800" />
            </Card>
          ))}
        </div>
      ) : alertas?.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center border-dashed">
          <Bell className="w-16 h-16 text-slate-300 dark:text-slate-700 mb-4" />
          <CardTitle>Todo en orden</CardTitle>
          <CardDescription className="max-w-md mt-2">
            No tienes alertas configuradas ni mantenimientos pendientes detectados.
          </CardDescription>
        </Card>
      ) : (
        <div className="space-y-8">
          {activas.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" /> 
                Requieren Atención ({activas.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activas.map((alerta) => {
                  const urgente = isUrgente(alerta);
                  return (
                    <Card key={alerta.id} className={`overflow-hidden transition-all ${urgente ? 'border-red-300 dark:border-red-900 shadow-sm shadow-red-200 dark:shadow-red-900/50' : 'border-amber-200 dark:border-amber-900'}`}>
                      <CardHeader className={`${urgente ? 'bg-red-50 dark:bg-red-950/30' : 'bg-amber-50 dark:bg-amber-950/30'} pb-3`}>
                        <div className="flex justify-between items-start">
                          <Badge variant="outline" className={`${urgente ? 'border-red-200 text-red-700 dark:border-red-800 dark:text-red-400 bg-white/50 dark:bg-black/20' : 'border-amber-200 text-amber-700 dark:border-amber-800 dark:text-amber-400 bg-white/50 dark:bg-black/20'}`}>
                            {alerta.tipo.replace(/_/g, ' ')}
                          </Badge>
                          {urgente && (
                            <span className="flex h-3 w-3 relative">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                            </span>
                          )}
                        </div>
                        <CardTitle className="text-base mt-2 flex items-center gap-2">
                          <CarFront className="w-4 h-4 text-slate-500" />
                          {alerta.vehiculo.marca} {alerta.vehiculo.modelo}
                        </CardTitle>
                        <CardDescription className="font-mono text-xs">{alerta.vehiculo.placa}</CardDescription>
                      </CardHeader>
                      <CardContent className="pt-4 pb-2">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          {alerta.mensaje}
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                          {alerta.fechaLimite && (
                            <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded border border-slate-100 dark:border-slate-700">
                              <p className="text-slate-500">Fecha Límite</p>
                              <p className={`font-semibold ${new Date(alerta.fechaLimite) < new Date() ? 'text-red-600 dark:text-red-400' : ''}`}>
                                {format(new Date(alerta.fechaLimite), "dd MMM yyyy", { locale: es })}
                              </p>
                              <p className="text-slate-500 italic mt-0.5">
                                {formatDistanceToNow(new Date(alerta.fechaLimite), { addSuffix: true, locale: es })}
                              </p>
                            </div>
                          )}
                          {alerta.kmLimite && (
                            <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded border border-slate-100 dark:border-slate-700">
                              <p className="text-slate-500">Km Límite</p>
                              <p className={`font-semibold ${alerta.vehiculo.kilometraje >= alerta.kmLimite ? 'text-red-600 dark:text-red-400' : ''}`}>
                                {alerta.kmLimite.toLocaleString()} km
                              </p>
                              <p className="text-slate-500 italic mt-0.5">
                                Faltan {(alerta.kmLimite - alerta.vehiculo.kilometraje).toLocaleString()} km
                              </p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                      <CardFooter className="pt-2">
                        <Button 
                          variant="outline" 
                          className="w-full text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-900/20"
                          onClick={() => toggleMutation.mutate({ id: alerta.id, activa: false })}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Marcar como Resuelto
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {inactivas.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold flex items-center gap-2 text-slate-500">
                <CheckCircle2 className="w-5 h-5" /> 
                Historial de Alertas Resueltas
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {inactivas.map((alerta) => (
                  <Card key={alerta.id} className="opacity-70 grayscale hover:grayscale-0 transition-all bg-slate-50 dark:bg-slate-900/50">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <Badge variant="secondary" className="text-xs">
                          {alerta.tipo.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <CardTitle className="text-sm mt-1">
                        {alerta.vehiculo.placa}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pb-4">
                      <p className="text-xs text-slate-500 line-through">
                        {alerta.mensaje}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
