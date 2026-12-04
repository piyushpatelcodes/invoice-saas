import Navbar from "@/components/Navbar";
import Header from "@/components/Header";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen">
      <Navbar />

      <Header />

      <main className="mx-auto w-full max-w-[1600px] px-4 sm:px-8 lg:px-10">
        {children}
      </main>
    </div>
  );
}
