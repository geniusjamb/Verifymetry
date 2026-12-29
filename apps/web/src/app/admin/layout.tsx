import { AppNav } from "@/components/shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-100 md:flex-row">
      <AppNav admin />
      <main className="flex-1 px-4 py-8 md:px-10">{children}</main>
    </div>
  );
}
