"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

function PublicMaintenanceChecker({
  pathname,
  children,
}: {
  pathname: string | null;
  children: React.ReactNode;
}) {
  const [isChecking, setIsChecking] = useState(true);
  const [isMaintenance, setIsMaintenance] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    const checkMaintenance = async () => {
      try {
        const res = await fetch("/api/public", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({ action: "get_maintenance_status" }),
        });
        const data = await res.json();
        if (!isCancelled && res.ok) {
          setIsMaintenance(Boolean(data.isMaintenance));
        }
      } catch (err) {
        console.error("Gagal memeriksa status maintenance", err);
      } finally {
        if (!isCancelled) {
          setIsChecking(false);
        }
      }
    };

    checkMaintenance();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkMaintenance();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      isCancelled = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [pathname]);

  if (isChecking) {
    return (
      <div className="h-screen bg-black flex items-center justify-center text-white font-mono text-sm tracking-widest uppercase">
        Initializing System...
      </div>
    );
  }

  if (isMaintenance) {
    return (
      <div className="h-screen bg-[#050505] flex flex-col items-center justify-center text-white p-6 md:p-[2.5vmin] text-center space-y-6 md:space-y-[2.5vh] selection:bg-orange-400/30 relative overflow-hidden">
        {/* Watermark Background */}
        <div className="absolute inset-y-0 flex items-center justify-center text-white/[0.02] text-[6rem] sm:text-[10rem] md:text-[25vmin] font-black italic select-none pointer-events-none z-0 tracking-tighter uppercase whitespace-nowrap">
          MAINTENANCE
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center max-w-2xl md:max-w-[70vmin]">
          <div className="text-orange-500 font-mono text-xs md:text-[1.45vmin] tracking-[0.4em] md:tracking-[0.5em] uppercase border border-orange-500/30 px-5 sm:px-6 md:px-[2.5vmin] py-2 md:py-[0.85vh] rounded-full bg-orange-500/10 mb-6 md:mb-[2.5vh] flex items-center gap-3 md:gap-[1.2vmin]">
            <div className="w-2 h-2 md:w-[0.85vmin] md:h-[0.85vmin] rounded-full bg-orange-500 animate-pulse shrink-0"></div>
            <span>System in Maintenance</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-[7.5vmin] font-black italic tracking-tighter uppercase drop-shadow-2xl mb-6 md:mb-[2.5vh] leading-none">
            We&apos;ll Be <br className="md:hidden" />{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
              Right Back
            </span>
          </h1>
          <p className="text-neutral-400 text-sm md:text-[1.65vmin] leading-relaxed font-light px-4 md:px-[1.6vmin]">
            Himpunan Mahasiswa Sistem Informasi sedang dalam masa peralihan
            periode atau pembaharuan sistem. Silakan kembali lagi nanti untuk
            melihat kepengurusan yang baru.
          </p>
          <div className="flex items-center gap-4 md:gap-[1.6vmin] mt-12 md:mt-[5vh] w-full justify-center opacity-50">
            <div className="h-px bg-gradient-to-r from-transparent to-orange-500/50 w-16 sm:w-24 md:w-[10vmin]"></div>
            <span className="text-[10px] md:text-[1.05vmin] tracking-[0.3em] font-mono uppercase text-orange-400/80">
              STANDBY_MODE
            </span>
            <div className="h-px bg-gradient-to-l from-transparent to-orange-500/50 w-16 sm:w-24 md:w-[10vmin]"></div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function MaintenanceGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isBypassedRoute =
    pathname?.startsWith("/admin") || pathname?.startsWith("/login");

  if (isBypassedRoute) {
    return <>{children}</>;
  }

  return (
    <PublicMaintenanceChecker pathname={pathname}>
      {children}
    </PublicMaintenanceChecker>
  );
}
