import { CarFront } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 items-center justify-center p-4">
      <div className="absolute top-8 flex items-center gap-2">
        <div className="bg-emerald-500 p-2 rounded-xl">
          <CarFront className="w-6 h-6 text-white" />
        </div>
        <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
          AutoGest
        </span>
      </div>
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
