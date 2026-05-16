"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, CarFront, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { VehiculoConDetalles } from "@/types";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { VehicleForm } from "@/components/shared/vehicle-form";

export default function VehiculosPage() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [vehicleToEdit, setVehicleToEdit] = useState<VehiculoConDetalles | null>(null);

  const { data: vehiculos, isLoading } = useQuery<VehiculoConDetalles[]>({
    queryKey: ["vehiculos"],
    queryFn: async () => {
      const res = await fetch("/api/vehiculos");
      if (!res.ok) throw new Error("Network response was not ok");
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/vehiculos/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehiculos"] });
      toast.success("Vehículo eliminado");
    },
    onError: () => toast.error("Error al eliminar el vehículo"),
  });

  const handleEdit = (vehiculo: VehiculoConDetalles) => {
    setVehicleToEdit(vehiculo);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar este vehículo? Se perderá todo su historial.")) {
      deleteMutation.mutate(id);
    }
  };

  const onDialogChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setTimeout(() => setVehicleToEdit(null), 300); // Wait for transition
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mis Vehículos</h1>
          <p className="text-slate-500">Administra y monitorea tu flota de vehículos</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={onDialogChange}>
          <DialogTrigger render={<Button className="bg-emerald-600 hover:bg-emerald-700" />}>
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Vehículo
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{vehicleToEdit ? "Editar Vehículo" : "Nuevo Vehículo"}</DialogTitle>
              <DialogDescription>
                {vehicleToEdit ? "Modifica los datos del vehículo seleccionado." : "Ingresa los datos para registrar un nuevo vehículo en tu cuenta."}
              </DialogDescription>
            </DialogHeader>
            <VehicleForm 
              initialData={vehicleToEdit ? { ...vehicleToEdit } : undefined} 
              onSuccess={() => setIsDialogOpen(false)} 
            />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="h-24 bg-slate-100 dark:bg-slate-800 rounded-t-xl" />
              <CardContent className="h-32" />
            </Card>
          ))}
        </div>
      ) : vehiculos?.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center border-dashed">
          <CarFront className="w-16 h-16 text-slate-300 dark:text-slate-700 mb-4" />
          <CardTitle>No hay vehículos registrados</CardTitle>
          <CardDescription className="max-w-md mt-2">
            Aún no has registrado ningún vehículo. Haz clic en "Agregar Vehículo" para comenzar a gestionar el mantenimiento.
          </CardDescription>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehiculos?.map((vehiculo) => (
            <Card key={vehiculo.id} className="overflow-hidden group hover:shadow-lg transition-all duration-300 bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl flex items-center gap-2">
                      <CarFront className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      {vehiculo.marca} {vehiculo.modelo}
                    </CardTitle>
                    <CardDescription className="mt-1 font-mono text-emerald-700 dark:text-emerald-300 font-medium bg-emerald-100 dark:bg-emerald-900/50 inline-block px-2 py-0.5 rounded">
                      {vehiculo.placa}
                    </CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" className="h-8 w-8 p-0" />}>
                      <span className="sr-only">Abrir menú</span>
                      <MoreVertical className="h-4 w-4 text-slate-500" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(vehiculo)}>
                        <Pencil className="h-4 w-4 mr-2" /> Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDelete(vehiculo.id)} className="text-red-600 focus:text-red-600">
                        <Trash2 className="h-4 w-4 mr-2" /> Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="pt-4 pb-2">
                <div className="grid grid-cols-2 gap-y-4 text-sm">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider mb-1">Año</p>
                    <p className="font-medium">{vehiculo.anio}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider mb-1">Color</p>
                    <p className="font-medium">{vehiculo.color}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider mb-1">Kilometraje Actual</p>
                    <p className="font-medium text-lg">{vehiculo.kilometraje.toLocaleString()} km</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-2 pb-4 bg-slate-50 dark:bg-slate-900/50">
                <div className="w-full flex items-center justify-between">
                  <span className="text-xs text-slate-500">Estado general:</span>
                  {vehiculo.alertas?.length > 0 ? (
                    <Badge variant="destructive" className="bg-red-100 text-red-700 hover:bg-red-100 dark:bg-red-900/50 dark:text-red-400 border-red-200">
                      {vehiculo.alertas.length} Alertas Activas
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/50 dark:text-emerald-400 border-emerald-200">
                      Al día
                    </Badge>
                  )}
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
