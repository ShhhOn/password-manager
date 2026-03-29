import { AppNav } from "@/components/AppNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppNav />
      <main className="container mx-auto px-4 py-6 flex-1">{children}</main>
    </>
  );
}
