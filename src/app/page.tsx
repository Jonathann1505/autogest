import Link from "next/link";
import { CarFront, ShieldCheck, Wrench, BarChart3, ArrowRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <header className="px-6 py-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-500 p-2 rounded-xl">
            <CarFront className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
            AutoGest
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400 transition-colors">
            Iniciar sesión
          </Link>
          <Link href="/registro" className={cn(buttonVariants({ variant: "default" }), "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20")}>
            Comenzar Gratis
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="py-24 px-6 text-center max-w-5xl mx-auto flex flex-col items-center justify-center min-h-[70vh]">
          <Badge className="mb-6 bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 px-4 py-1 text-sm">
            Nuevo Sistema 2026
          </Badge>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6">
            Mantenimiento <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-400">Inteligente</span> para tu Flota
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-3xl mb-10 leading-relaxed">
            AutoGest automatiza tus alertas de mantenimiento, SOAT y Tecnomecánica. 
            Lleva el control total de los gastos y el estado de tus vehículos en un solo lugar de manera profesional.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/registro" className={cn(buttonVariants({ variant: "default", size: "lg" }), "bg-emerald-600 hover:bg-emerald-700 h-14 px-8 text-lg rounded-full shadow-xl shadow-emerald-500/20 transition-all hover:scale-105")}>
              Crea tu cuenta <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-14 px-8 text-lg rounded-full border-emerald-200 dark:border-emerald-900 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-all")}>
              Ya tengo cuenta
            </Link>
          </div>
        </section>

        <section className="py-20 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-12">
              <div className="flex flex-col items-center text-center group">
                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold mb-3">Alertas Automáticas</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">Olvídate de revisar papeles. El sistema calcula cuándo vence tu SOAT, Tecnomecánica y el próximo cambio de aceite basado en tus registros.</p>
              </div>
              <div className="flex flex-col items-center text-center group">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Wrench className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-bold mb-3">Historial Detallado</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">Registra cada mantenimiento, cambio de llantas o batería con sus respectivos costos y un calendario para visualizar todo el historial.</p>
              </div>
              <div className="flex flex-col items-center text-center group">
                <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <BarChart3 className="w-8 h-8 text-amber-600 dark:text-amber-400" />
                </div>
                <h3 className="text-xl font-bold mb-3">Métricas de Gastos</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">Analiza con gráficas interactivas cuánto dinero inviertes en tus vehículos mes a mes y en qué tipo de servicios se va tu presupuesto.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 text-center text-slate-500 text-sm">
        <p>© {new Date().getFullYear()} AutoGest. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}

// Componente pequeño para el badge de la UI
function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <span className={`inline-flex items-center justify-center rounded-full font-medium ${className}`}>
      {children}
    </span>
  );
}
