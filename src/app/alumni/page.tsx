"use client";

import { useEffect, useState } from "react";
import Footer from "@/components/footer/footer";
import Link from "next/link";
import Image from "next/image";
import { FaArrowLeft } from "react-icons/fa";

export default function AlumniPage() {
  const [alumni, setAlumni] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAlumni = async () => {
      try {
        const res = await fetch("/api/public", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "get_alumni_periode" }),
        });
        const data = await res.json();
        if (res.ok && data.data) {
          setAlumni(data.data);
        }
      } catch (err) {
        console.error("Gagal mengambil data alumni", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAlumni();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-orange-400/30 overflow-x-hidden flex flex-col">
      
      <Link href="/" className="fixed top-6 left-6 md:top-[3.3vh] md:left-[2.2vw] z-50 inline-flex items-center gap-2 md:gap-[0.6vw] text-zinc-400 hover:text-orange-400 transition-colors group">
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
          <div className="text-center space-y-4 md:space-y-[1.6vh] mb-16 md:mb-[6.5vh]">
            <span className="text-orange-400 font-mono text-[10px] md:text-[1.25vmin] tracking-[0.5em] block uppercase">
               ARCHIVE // LEGACY
            </span>
            <h1 className="text-5xl md:text-[10vmin] font-black italic tracking-tighter uppercase text-white drop-shadow-2xl leading-[0.9]">
               ALUMNI
            </h1>
            <p className="text-zinc-400 max-w-xl md:max-w-[36vw] mx-auto mt-4 md:mt-[1.6vh] text-sm md:text-[1.65vmin] leading-relaxed">
              Jejak langkah dan kontribusi kepengurusan periode-periode sebelumnya yang telah menjadi bagian dari sejarah HMSI.
            </p>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-40 md:h-[18vh]">
              <div className="w-10 h-10 md:w-[4.2vmin] md:h-[4.2vmin] border-4 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : alumni.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-[2.2vw]">
              {alumni.map((periode, idx) => (
                <Link key={periode.periodeId} href={`/alumni/${periode.periodeId}`}>
                  <div className="group relative aspect-square bg-[#0a0a0a] overflow-hidden cursor-pointer shadow-lg hover:shadow-[0_0_30px_rgba(251,146,60,0.15)] transition-all duration-500 border border-white/10 hover:border-orange-400/50 flex flex-col">
                    
                    {/* Gambar Latar */}
                    <div className="absolute inset-0">
                      {periode.gambarPeriode ? (
                        <Image 
                          src={`/uploads/${periode.gambarPeriode}`} 
                          alt={`Periode ${periode.periode}`} 
                          fill 
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-700" 
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#111]">
                          <span className="text-white/10 font-black text-6xl md:text-[6.25vmin] italic">HMSI</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
                    </div>

                    {/* Konten */}
                    <div className="relative z-10 flex-1 flex flex-col justify-end p-6 md:p-[3.3vmin]">
                      <span className="text-orange-400 font-mono text-[10px] md:text-[1.05vmin] tracking-[0.3em] block mb-2 md:mb-[0.8vh] uppercase">
                        PERIODE_{String(idx + 1).padStart(2, '0')}
                      </span>
                      <h2 className={`font-black italic tracking-tighter uppercase text-white group-hover:text-orange-400 transition-colors drop-shadow-md whitespace-normal break-normal [overflow-wrap:break-word] ${
                        periode.periode?.length > 16 ? "text-2xl md:text-[3.1vmin] leading-tight" : "text-3xl md:text-[3.8vmin] leading-none"
                      }`}>
                        {periode.periode}
                      </h2>
                      <div className="w-0 h-1 md:h-[0.42vmin] bg-orange-400 mt-4 md:mt-[1.6vh] group-hover:w-16 md:group-hover:w-[6.6vmin] transition-all duration-500"></div>
                    </div>

                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 md:py-[9vh] text-zinc-500 font-mono tracking-widest text-sm md:text-[1.45vmin] uppercase">
              Belum ada data alumni
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
