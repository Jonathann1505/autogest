"use client";

import { useQuery } from "@tanstack/react-query";
import { Calendar as BigCalendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { es } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";

import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const locales = {
  "es": es,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

type CalendarEvent = {
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  resource?: {
    type: "ALERTA" | "MANTENIMIENTO";
    status?: "activa" | "inactiva";
    vehiculo: string;
  };
};

export default function CalendarioPage() {
  const { data: alertas, isLoading: isLoadingAlertas } = useQuery<any[]>({
    queryKey: ["alertas"],
    queryFn: async () => {
      const res = await fetch("/api/alertas");
      if (!res.ok) throw new Error("Error");
      return res.json();
    },
  });

  const { data: mantenimientos, isLoading: isLoadingMant } = useQuery<any[]>({
    queryKey: ["mantenimientos"],
    queryFn: async () => {
      const res = await fetch("/api/mantenimiento");
      if (!res.ok) throw new Error("Error");
      return res.json();
    },
  });

  const isLoading = isLoadingAlertas || isLoadingMant;

  // Transformar datos en eventos del calendario
  const events: CalendarEvent[] = [];

  if (alertas) {
    alertas.forEach((alerta: any) => {
      if (alerta.fechaLimite) {
        events.push({
          title: `[ALERTA] ${alerta.vehiculo.placa} - ${alerta.tipo.replace(/_/g, ' ')}`,
          start: new Date(alerta.fechaLimite),
          end: new Date(alerta.fechaLimite),
          allDay: true,
          resource: {
            type: "ALERTA",
            status: alerta.activa ? "activa" : "inactiva",
            vehiculo: alerta.vehiculo.placa
          }
        });
      }
    });
  }

  if (mantenimientos) {
    mantenimientos.forEach((mant: any) => {
      events.push({
        title: `[HECHO] ${mant.vehiculo.placa} - ${mant.tipo.replace(/_/g, ' ')}`,
        start: new Date(mant.fecha),
        end: new Date(mant.fecha),
        allDay: true,
        resource: {
          type: "MANTENIMIENTO",
          vehiculo: mant.vehiculo.placa
        }
      });
    });
  }

  const eventStyleGetter = (event: CalendarEvent) => {
    let backgroundColor = "#10b981"; // emerald-500 (Mantenimiento)
    
    if (event.resource?.type === "ALERTA") {
      if (event.resource.status === "activa") {
        backgroundColor = "#ef4444"; // red-500 (Alerta Activa)
      } else {
        backgroundColor = "#64748b"; // slate-500 (Alerta Inactiva)
      }
    }

    return {
      style: {
        backgroundColor,
        borderRadius: "4px",
        opacity: 0.9,
        color: "white",
        border: "0px",
        display: "block",
        fontSize: "0.75rem",
        padding: "2px 4px",
      },
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Calendario</h1>
        <p className="text-slate-500">Visualiza fechas límite y el historial de servicios realizados</p>
      </div>

      <div className="flex gap-4 items-center">
        <Badge className="bg-red-500 hover:bg-red-600 border-none text-white">Alerta Pendiente</Badge>
        <Badge className="bg-emerald-500 hover:bg-emerald-600 border-none text-white">Mantenimiento Realizado</Badge>
        <Badge className="bg-slate-500 hover:bg-slate-600 border-none text-white">Alerta Resuelta</Badge>
      </div>

      <Card className="border-0 shadow-lg bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
        <CardContent className="p-4 sm:p-6 h-[600px] flex flex-col">
          {isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin mb-4" />
              <p>Cargando eventos del calendario...</p>
            </div>
          ) : (
            <div className="flex-1 min-h-0 bg-white dark:bg-slate-950 rounded-lg border border-slate-100 dark:border-slate-800 p-2 overflow-hidden calendar-wrapper">
              <style jsx global>{`
                .calendar-wrapper .rbc-toolbar button {
                  color: inherit;
                }
                .dark .calendar-wrapper .rbc-toolbar button {
                  color: #e2e8f0;
                }
                .dark .calendar-wrapper .rbc-toolbar button.rbc-active {
                  background-color: #334155;
                  color: white;
                }
                .dark .calendar-wrapper .rbc-month-view,
                .dark .calendar-wrapper .rbc-time-view,
                .dark .calendar-wrapper .rbc-header,
                .dark .calendar-wrapper .rbc-day-bg {
                  border-color: #1e293b;
                }
                .dark .calendar-wrapper .rbc-off-range-bg {
                  background-color: #0f172a;
                }
                .dark .calendar-wrapper .rbc-today {
                  background-color: #064e3b;
                }
              `}</style>
              <BigCalendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                style={{ height: "100%" }}
                culture="es"
                messages={{
                  next: "Sig",
                  previous: "Ant",
                  today: "Hoy",
                  month: "Mes",
                  week: "Semana",
                  day: "Día",
                  agenda: "Agenda",
                  date: "Fecha",
                  time: "Hora",
                  event: "Evento",
                  noEventsInRange: "No hay eventos en este rango.",
                }}
                eventPropGetter={eventStyleGetter}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
