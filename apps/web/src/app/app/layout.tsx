import { AppNav } from "@/components/shell";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <AppNav />
      <main className="flex-1 px-4 py-8 md:px-10">{children}</main>
    </div>
  );
}
