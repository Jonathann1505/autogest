import { Vehiculo, Alerta, Mantenimiento } from "@prisma/client";

export type VehiculoConDetalles = Vehiculo & {
  alertas: Alerta[];
  mantenimientos: Mantenimiento[];
};

export type DashboardStats = {
  totalVehiculos: number;
  alertasActivas: number;
  gastoMes: number;
  proximoMantenimiento: Date | null;
};
