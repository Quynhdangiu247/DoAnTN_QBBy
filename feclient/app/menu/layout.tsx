import { Toaster } from "sonner";
export default function MenuLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      {children}
      <Toaster position="top-center" richColors />
    </div>
  );
}