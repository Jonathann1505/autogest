import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Correo inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

export const registroSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  email: z.string().email("Correo inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  confirmPassword: z.string().min(6, "Mínimo 6 caracteres"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

export const vehiculoSchema = z.object({
  placa: z.string().min(6, "Placa inválida").max(10),
  marca: z.string().min(1, "Requerido"),
  modelo: z.string().min(1, "Requerido"),
  color: z.string().min(1, "Requerido"),
  kilometraje: z.coerce.number().min(0, "Debe ser positivo"),
  anio: z.coerce.number().min(1900, "Año inválido").max(new Date().getFullYear() + 1),
});

export const mantenimientoSchema = z.object({
  vehiculoId: z.string().min(1, "Requerido"),
  tipo: z.enum(["ACEITE", "LLANTAS", "BATERIA", "TECNOMECANICA", "SOAT", "FRENOS", "ALINEACION", "OTRO"]),
  fecha: z.date({ message: "Requerido" }),
  kilometraje: z.coerce.number().min(0, "Debe ser positivo"),
  descripcion: z.string().min(1, "Requerido"),
  costo: z.coerce.number().min(0, "Debe ser positivo"),
});
