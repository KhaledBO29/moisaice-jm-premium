import { redirect, notFound } from "next/navigation";
import {
  demoLoginConfigured,
  demoLoginRequired,
  hasDemoAdminSession,
  isDemo,
  readStore,
  requireAdmin,
} from "@/lib/server";
import { AdminStudio } from "@/components/admin";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Admin Studio",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function AdminPage({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path = [] } = await params;
  if (
    path.length > 1 ||
    (path[0] && !["login", "products", "settings"].includes(path[0]))
  )
    notFound();
  const demo = isDemo();
  if (!demo && path[0] !== "login") {
    try {
      await requireAdmin();
    } catch {
      redirect("/admin/login");
    }
  } else if (
    demoLoginRequired() &&
    path[0] !== "login" &&
    !(await hasDemoAdminSession())
  ) {
    redirect("/admin/login");
  }
  const store = await readStore();
  return (
    <AdminStudio
      initialProducts={store.products}
      initialSettings={store.settings}
      demo={demo}
      demoLoginEnabled={demoLoginConfigured()}
      tab={path[0] ?? "dashboard"}
    />
  );
}
