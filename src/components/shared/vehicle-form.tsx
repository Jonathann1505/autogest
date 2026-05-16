"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { vehiculoSchema } from "@/lib/validators";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

type VehiculoForm = z.infer<typeof vehiculoSchema>;

interface VehicleFormProps {
  initialData?: VehiculoForm & { id?: string };
  onSuccess?: () => void;
}

export function VehicleForm({ initialData, onSuccess }: VehicleFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!initialData?.id;

  const form = useForm<VehiculoForm>({
    resolver: zodResolver(vehiculoSchema),
    defaultValues: {
      placa: initialData?.placa || "",
      marca: initialData?.marca || "",
      modelo: initialData?.modelo || "",
      color: initialData?.color || "",
      kilometraje: initialData?.kilometraje || 0,
      anio: initialData?.anio || new Date().getFullYear(),
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: VehiculoForm) => {
      const url = isEditing ? `/api/vehiculos/${initialData.id}` : "/api/vehiculos";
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
      queryClient.invalidateQueries({ queryKey: ["vehiculos"] });
      toast.success(isEditing ? "Vehículo actualizado" : "Vehículo creado exitosamente");
      if (onSuccess) onSuccess();
      if (!isEditing) form.reset();
    },
    onError: () => {
      toast.error("Ocurrió un error al guardar el vehículo");
    },
  });

  function onSubmit(data: VehiculoForm) {
    mutation.mutate(data);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="placa"
            render={({ field }: { field: any }) => (
              <FormItem>
                <FormLabel>Placa</FormLabel>
                <FormControl>
                  <Input placeholder="ABC-123" {...field} className="uppercase" onChange={(e) => field.onChange(e.target.value.toUpperCase())} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="marca"
            render={({ field }: { field: any }) => (
              <FormItem>
                <FormLabel>Marca</FormLabel>
                <FormControl>
                  <Input placeholder="Toyota, Chevrolet..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="modelo"
            render={({ field }: { field: any }) => (
              <FormItem>
                <FormLabel>Modelo</FormLabel>
                <FormControl>
                  <Input placeholder="Corolla, Spark..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="anio"
            render={({ field }: { field: any }) => (
              <FormItem>
                <FormLabel>Año</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="color"
            render={({ field }: { field: any }) => (
              <FormItem>
                <FormLabel>Color</FormLabel>
                <FormControl>
                  <Input placeholder="Blanco, Negro..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="kilometraje"
            render={({ field }: { field: any }) => (
              <FormItem>
                <FormLabel>Kilometraje (km)</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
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
          {isEditing ? "Actualizar Vehículo" : "Guardar Vehículo"}
        </Button>
      </form>
    </Form>
  );
}
