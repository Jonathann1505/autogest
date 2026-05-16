"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  CarFront, 
  LayoutDashboard, 
  Wrench, 
  Bell, 
  CalendarDays, 
  BarChart3, 
  Settings,
  LogOut,
  Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const routes = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Vehículos", href: "/vehiculos", icon: CarFront },
  { name: "Mantenimiento", href: "/mantenimiento", icon: Wrench },
  { name: "Alertas", href: "/alertas", icon: Bell },
  { name: "Calendario", href: "/calendario", icon: CalendarDays },
  { name: "Reportes", href: "/reportes", icon: BarChart3 },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  return (
    <div className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div className="p-6 flex items-center gap-2">
        <div className="bg-emerald-500 p-2 rounded-xl">
          <CarFront className="w-6 h-6 text-white" />
        </div>
        <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
          AutoGest
        </span>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
        {routes.map((route) => {
          const Icon = route.icon;
          const isActive = pathname.startsWith(route.href);
          
          return (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                isActive 
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 font-medium" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive ? "text-emerald-600 dark:text-emerald-400" : "")} />
              {route.name}
            </Link>
          );
        })}

        {/* Solo visible para administradores - Lo controlaremos más adelante */}
        <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800">
          <Link
            href="/admin"
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
              pathname.startsWith("/admin") 
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 font-medium" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            )}
          >
            <Users className="w-5 h-5" />
            Panel Admin
          </Link>
        </div>
      </nav>

      <div className="p-4 mt-auto border-t border-slate-200 dark:border-slate-800">
        <Button 
          variant="ghost" 
          className="w-full justify-start text-slate-600 hover:text-red-600 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-500/10"
          onClick={handleSignOut}
        >
          <LogOut className="w-5 h-5 mr-3" />
          Cerrar Sesión
        </Button>
      </div>
    </div>
  );
}
