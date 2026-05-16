import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import Sidebar from "@/components/shared/sidebar";
import Header from "@/components/shared/header";
import { QueryProvider } from "@/components/shared/query-provider";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Validación estricta en el servidor
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header user={session.user} />
        <QueryProvider>
          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl">
              {children}
            </div>
          </main>
        </QueryProvider>
      </div>
    </div>
  );
}
