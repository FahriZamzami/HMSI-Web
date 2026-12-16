"use client";

import { useEffect, useState } from "react";
import Footer from "@/components/footer/footer";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { FaArrowLeft } from "react-icons/fa";

export default function AlumniDetailPage() {
  const params = useParams();
  const [periode, setPeriode] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await fetch("/api/public", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            action: "get_alumni_periode_detail", 
            payload: { periodeId: params.id } 
          }),
        });
        const data = await res.json();
        if (res.ok && data.data) {
          setPeriode(data.data);
        }
      } catch (err) {
        console.error("Gagal mengambil detail alumni", err);
      } finally {
        setIsLoading(false);
      }
    };
    if (params.id) {
      fetchDetail();
    }
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex justify-center items-center">
        <div className="w-10 h-10 border-4 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!periode) {
    return (
      <div className="min-h-screen bg-black flex justify-center items-center text-white font-mono">
        DATA TIDAK DITEMUKAN
      </div>
    );
  }

  const divisiUtama = periode.divisi && periode.divisi.length > 0 ? periode.divisi[0] : null;
  const divisiLainnya = periode.divisi && periode.divisi.length > 1 ? periode.divisi.slice(1) : [];

  // Hierarki jabatan untuk mengurutkan pengurus. Nama field jabatan bisa berbeda
  // (jabatan, posisi, role, title, pengurusRole, pengurusJabatan) — helper akan
  // memeriksa beberapa kemungkinan dan mengurutkan berdasarkan array di bawah.
  const roleOrder = [
    "ketua himpunan",
    "wakil ketua himpunan",
    "sekretaris umum",
    "sekretaris umum 1",
    "sekretaris umum 2",
    "bendahara umum",
    "bendahara umum 1",
    "bendahara umum 2",
    "kepala divisi",
    "sekretaris divisi",
    "bendahara divisi",
    "sekretaris bendahara divisi",
    "staf divisi",
  ];

  const getRoleString = (p: any) => {
    const raw = (p?.jabatan || p?.posisi || p?.role || p?.title || p?.pengurusRole || p?.pengurusJabatan || "").toString().toLowerCase();
    return raw.replace(/[._\-]/g, " ").replace(/\s+/g, " ").trim();
  };

  const sortPengurus = (list: any[]) => {
    if (!list) return [];
    return [...list].sort((a, b) => {
      const ra = getRoleString(a);
      const rb = getRoleString(b);
      const ia = roleOrder.indexOf(ra);
      const ib = roleOrder.indexOf(rb);
      if (ia === -1 && ib === -1) return 0;
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-orange-400/30 overflow-x-hidden flex flex-col">
      
      <Link href="/alumni" className="fixed top-6 left-6 md:top-[3.3vh] md:left-[2.2vw] z-50 inline-flex items-center gap-2 md:gap-[0.6vw] text-zinc-400 hover:text-orange-400 transition-colors group">
        <FaArrowLeft className="text-base md:text-[1.65vmin] group-hover:-translate-x-1 transition-transform" />
        <span className="font-mono text-sm md:text-[1.45vmin] uppercase tracking-widest hidden md:inline-block">Back</span>
      </Link>

      <main className="w-full relative pt-16 pb-20 md:pt-[7vh] md:pb-[9vh] flex-1">
        {/* Background Accents */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] md:w-[83vmin] md:h-[83vmin] bg-orange-400/5 rounded-full blur-[120px] mix-blend-screen translate-x-1/3 -translate-y-1/3"></div>
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] md:w-[62vmin] md:h-[62vmin] bg-white/5 rounded-full blur-[100px] mix-blend-screen -translate-x-1/2 translate-y-1/2"></div>
          <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '4.2vmin 4.2vmin' }}></div>
        </div>

        <div className="max-w-[1200px] md:max-w-[min(86vw,125vh)] mx-auto px-6 md:px-[3vw] relative z-10">
          
          <div className="text-center space-y-4 md:space-y-[1.6vh] mb-16 md:mb-[9vh]">
            <span className="text-orange-400 font-mono text-[10px] md:text-[1.25vmin] tracking-[0.5em] block uppercase">
               PERIODE
            </span>
            <h1 className={`font-black italic tracking-tighter uppercase text-white drop-shadow-2xl leading-[0.9] whitespace-normal break-normal [overflow-wrap:break-word] ${
              periode.periode?.length > 16 ? "text-4xl md:text-[6.5vmin]" : "text-5xl md:text-[10vmin]"
            }`}>
               {periode.periode}
            </h1>
          </div>

          <div className="flex flex-col items-center gap-10 md:gap-[4vh]">
            {/* Divisi Pertama (Puncak Tengah) */}
            {divisiUtama && (
              <div className="w-full flex justify-center mb-10 md:mb-[4vh]">
                <div className="w-full max-w-[400px] md:max-w-[min(32vw,42vh)]">
                  <div className="group relative bg-black overflow-hidden shadow-lg hover:shadow-[0_0_30px_rgba(251,146,60,0.2)] transition-all duration-500 border border-orange-400 hover:border-orange-400 flex flex-col rounded-2xl md:rounded-[1.65vmin]">
                    <div className="relative z-10 flex-1 flex flex-col justify-start p-6 md:p-[3.3vmin] text-center">
                      <h3 className={`font-black tracking-tighter uppercase italic text-white transition-colors duration-300 group-hover:text-orange-400 whitespace-normal break-normal [overflow-wrap:break-word] ${
                        divisiUtama.divisiName?.length > 25
                          ? "text-lg md:text-[2.4vmin] leading-tight"
                          : divisiUtama.divisiName?.length > 15
                            ? "text-xl md:text-[3.1vmin] leading-tight"
                            : "text-2xl md:text-[3.8vmin] leading-none"
                      }`}>
                        {divisiUtama.divisiName}
                      </h3>
                      <div className="w-full h-[1px] bg-white/50 my-4 md:my-[1.6vh]"></div>
                      {divisiUtama.pengurus && divisiUtama.pengurus.length > 0 && (
                        <div className="text-white/70 text-xs md:text-[1.45vmin] font-medium mt-3 md:mt-[1.2vh] tracking-wide space-y-1 md:space-y-[0.4vh]">
                          {(() => {
                            const sorted = sortPengurus(divisiUtama.pengurus);
                            const stafList = sorted.filter(p => getRoleString(p) === "staf divisi");
                            const nonStafList = sorted.filter(p => getRoleString(p) !== "staf divisi");
                            
                            return (
                              <>
                                {nonStafList.map((p, idx) => (
                                  <p key={idx} className="whitespace-normal break-normal [overflow-wrap:break-word]"><span className="font-semibold text-white">{p.role.replace(/_/g, " ")} :</span> {p.pengurusName}</p>
                                ))}
                                {stafList.length > 0 && (
                                  <div className="mt-3 md:mt-[1.2vh]">
                                    <p className="font-semibold text-white mb-1 md:mb-[0.4vh]">Staf :</p>
                                    {stafList.map((p, idx) => (
                                      <p key={idx} className="whitespace-normal break-normal [overflow-wrap:break-word]">{p.pengurusName}</p>
                                    ))}
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Divisi Lainnya (Di bawah, grid max 3 kolom, center aligned) */}
            {divisiLainnya.length > 0 && (
                <div className="w-full flex justify-center">
                <div className="flex flex-wrap justify-center gap-6 md:gap-[2.2vw] items-stretch w-full">
                  {divisiLainnya.map((div: any) => (
                    <div key={div.divisiId} className="w-full sm:w-[calc(50%-0.75rem)] md:w-[calc(33.333%-1.5vw)] flex">
                      <div className="group relative bg-black overflow-hidden shadow-lg hover:shadow-[0_0_20px_rgba(251,146,60,0.15)] transition-all duration-500 border border-orange-400 hover:border-orange-400 flex flex-col h-full w-full rounded-2xl md:rounded-[1.65vmin]">
                        <div className="relative z-10 flex-1 flex flex-col justify-start p-4 md:p-[2.5vmin] text-center">
                          <h3 className={`font-black tracking-tighter uppercase italic text-white transition-colors duration-300 group-hover:text-orange-400 whitespace-normal break-normal [overflow-wrap:break-word] ${
                            div.divisiName?.length > 25
                              ? "text-base md:text-[2.1vmin] leading-tight"
                              : div.divisiName?.length > 15
                                ? "text-lg md:text-[2.5vmin] leading-tight"
                                : "text-xl md:text-[3.1vmin] leading-none"
                          }`}>
                            {div.divisiName}
                          </h3>
                          <div className="w-full h-[1px] bg-white/50 my-3 md:my-[1.2vh]"></div>
                          {div.pengurus && div.pengurus.length > 0 && (
                            <div className="text-white/70 text-xs md:text-[1.45vmin] font-medium mt-3 md:mt-[1.2vh] tracking-wide space-y-1 md:space-y-[0.4vh]">
                              {(() => {
                                const sorted = sortPengurus(div.pengurus);
                                const stafList = sorted.filter((p: any) => getRoleString(p) === "staf divisi");
                                const nonStafList = sorted.filter((p: any) => getRoleString(p) !== "staf divisi");
                                
                                return (
                                  <>
                                    {nonStafList.map((p: any, pidx: number) => (
                                      <p key={pidx} className="whitespace-normal break-normal [overflow-wrap:break-word]"><span className="font-semibold text-white">{p.role.replace(/_/g, " ")} :</span> {p.pengurusName}</p>
                                    ))}
                                    {stafList.length > 0 && (
                                      <div className="mt-3 md:mt-[1.2vh]">
                                        <p className="font-semibold text-white mb-1 md:mb-[0.4vh]">Staf :</p>
                                        {stafList.map((p: any, pidx: number) => (
                                          <p key={pidx} className="whitespace-normal break-normal [overflow-wrap:break-word]">{p.pengurusName}</p>
                                        ))}
                                      </div>
                                    )}
                                  </>
                                );
                              })()}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {(!divisiUtama && divisiLainnya.length === 0) && (
              <div className="text-zinc-500 font-mono tracking-widest text-sm md:text-[1.45vmin] uppercase mt-10 md:mt-[4vh]">
                Belum ada divisi yang tercatat pada periode ini
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
