"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Wrench, Calendar, DollarSign, Trash2, Pencil, Search } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { es } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MaintenanceForm } from "@/components/shared/maintenance-form";
import { VehiculoConDetalles } from "@/types";

// Extender el tipo básico para la tabla
type MantenimientoItem = {
  id: string;
  vehiculoId: string;
  tipo: string;
  fecha: string;
  kilometraje: number;
  descripcion: string;
  costo: number;
  vehiculo: { placa: string; marca: string; modelo: string };
};

export default function MantenimientoPage() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<MantenimientoItem | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: mantenimientos, isLoading } = useQuery<MantenimientoItem[]>({
    queryKey: ["mantenimientos"],
    queryFn: async () => {
      const res = await fetch("/api/mantenimiento");
      if (!res.ok) throw new Error("Error fetching");
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/mantenimiento/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mantenimientos"] });
      toast.success("Registro eliminado");
    },
    onError: () => toast.error("Error al eliminar el registro"),
  });

  const handleEdit = (item: MantenimientoItem) => {
    setItemToEdit(item);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar este registro?")) {
      deleteMutation.mutate(id);
    }
  };

  const onDialogChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setTimeout(() => setItemToEdit(null), 300);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(amount);
  };

  const filteredData = mantenimientos?.filter(m => 
    m.vehiculo.placa.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.tipo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.descripcion.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Historial de Mantenimiento</h1>
          <p className="text-slate-500">Registra y consulta los servicios realizados a tu flota</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={onDialogChange}>
          <DialogTrigger render={<Button className="bg-emerald-600 hover:bg-emerald-700" />}>
            <Plus className="w-4 h-4 mr-2" />
            Registrar Mantenimiento
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{itemToEdit ? "Editar Mantenimiento" : "Registrar Mantenimiento"}</DialogTitle>
              <DialogDescription>
                Llena los detalles del servicio. Al guardar, el sistema generará automáticamente las alertas preventivas necesarias.
              </DialogDescription>
            </DialogHeader>
            <MaintenanceForm 
              initialData={itemToEdit ? { ...itemToEdit, tipo: itemToEdit.tipo as any } : undefined} 
              onSuccess={() => setIsDialogOpen(false)} 
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-0 shadow-lg bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Buscar por placa, tipo o descripción..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm border-0 bg-slate-100 dark:bg-slate-800"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Vehículo</TableHead>
                <TableHead>Servicio</TableHead>
                <TableHead>Kilometraje</TableHead>
                <TableHead>Costo</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-slate-500">
                    Cargando historial...
                  </TableCell>
                </TableRow>
              ) : filteredData?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-500">
                      <Wrench className="w-8 h-8 mb-2 opacity-50" />
                      <p>No se encontraron registros de mantenimiento</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredData?.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <TableCell className="font-medium whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        {format(new Date(item.fecha), "dd MMM yyyy", { locale: es })}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-semibold">{item.vehiculo.placa}</span>
                        <span className="text-xs text-slate-500">{item.vehiculo.marca} {item.vehiculo.modelo}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 items-start">
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-800">
                          {item.tipo.replace(/_/g, ' ')}
                        </Badge>
                        <span className="text-xs text-slate-500 truncate max-w-[200px]" title={item.descripcion}>
                          {item.descripcion}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{item.kilometraje.toLocaleString()} km</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                        {formatCurrency(item.costo)}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(item)} className="h-8 w-8 text-slate-500 hover:text-emerald-600">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="h-8 w-8 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
