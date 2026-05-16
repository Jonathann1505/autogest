"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { mantenimientoSchema } from "@/lib/validators";
import { z } from "zod";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VehiculoConDetalles } from "@/types";

type MantenimientoForm = z.infer<typeof mantenimientoSchema>;

interface MaintenanceFormProps {
  initialData?: MantenimientoForm & { id?: string; fecha: Date | string };
  onSuccess?: () => void;
}

export function MaintenanceForm({ initialData, onSuccess }: MaintenanceFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!initialData?.id;

  // Cargar vehículos para el selector
  const { data: vehiculos } = useQuery<VehiculoConDetalles[]>({
    queryKey: ["vehiculos"],
    queryFn: async () => {
      const res = await fetch("/api/vehiculos");
      if (!res.ok) throw new Error("Error fetching vehicles");
      return res.json();
    },
  });

  const form = useForm<MantenimientoForm>({
    resolver: zodResolver(mantenimientoSchema),
    defaultValues: initialData ? {
      ...initialData,
      fecha: new Date(initialData.fecha),
    } : {
      vehiculoId: "",
      tipo: "ACEITE",
      fecha: new Date(),
      kilometraje: 0,
      descripcion: "",
      costo: 0,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: MantenimientoForm) => {
      const url = isEditing ? `/api/mantenimiento/${initialData.id}` : "/api/mantenimiento";
      const method = isEditing ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) throw new Error("Error en la petición");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mantenimientos"] });
      queryClient.invalidateQueries({ queryKey: ["vehiculos"] }); // Invalida también vehículos (por el kilometraje/alertas)
      queryClient.invalidateQueries({ queryKey: ["alertas"] });
      toast.success(isEditing ? "Mantenimiento actualizado" : "Mantenimiento registrado. Alertas generadas.");
      if (onSuccess) onSuccess();
      if (!isEditing) form.reset();
    },
    onError: () => {
      toast.error("Ocurrió un error al guardar el mantenimiento");
    },
  });

  function onSubmit(data: MantenimientoForm) {
    mutation.mutate(data);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="vehiculoId"
            render={({ field }) => (
              <FormItem className="col-span-full">
                <FormLabel>Vehículo</FormLabel>
                <Select value={field.value} onValueChange={field.onChange} disabled={isEditing}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un vehículo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {vehiculos?.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.marca} {v.modelo} - {v.placa} ({v.kilometraje} km)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tipo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo de Servicio</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="ACEITE">Cambio de Aceite</SelectItem>
                    <SelectItem value="FRENOS">Frenos</SelectItem>
                    <SelectItem value="LLANTAS">Llantas</SelectItem>
                    <SelectItem value="BATERIA">Batería</SelectItem>
                    <SelectItem value="ALINEACION">Alineación / Balanceo</SelectItem>
                    <SelectItem value="SOAT">SOAT</SelectItem>
                    <SelectItem value="TECNOMECANICA">Tecnomecánica</SelectItem>
                    <SelectItem value="OTRO">Otro</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="fecha"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fecha</FormLabel>
                <FormControl>
                  <Input 
                    type="date" 
                    value={field.value instanceof Date ? field.value.toISOString().split('T')[0] : ''}
                    onChange={(e) => field.onChange(new Date(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="kilometraje"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Kilometraje (km)</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="costo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Costo Total ($)</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="descripcion"
            render={({ field }) => (
              <FormItem className="col-span-full">
                <FormLabel>Descripción y detalles</FormLabel>
                <FormControl>
                  <Input placeholder="Reemplazo de pastillas, aceite sintético 5W30, etc." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button 
          type="submit" 
          className="w-full bg-emerald-600 hover:bg-emerald-700" 
          disabled={mutation.isPending}
        >
          {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEditing ? "Actualizar Registro" : "Registrar Mantenimiento"}
        </Button>
      </form>
    </Form>
  );
}
