"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useCallback, useRef, useSyncExternalStore } from "react";
import {
  FaInstagram,
  FaFacebookF,
  FaLinkedinIn,
  FaTiktok,
  FaEnvelope
} from "react-icons/fa";

import Header from "@/components/header/header";
import Footer from "@/components/footer/footer";

interface DivisiItem {
  divisiId: number;
  divisiName: string;
  gambarDivisi?: string | null;
}

interface PeriodeData {
  periodeId?: number;
  periode: string;
  gambarPeriode?: string | null;
  divisi?: DivisiItem[];
}

interface GalleryItem {
  type: string;
  img: string;
  title: string;
  description?: string;
}

const emptySubscribe = () => () => {};

const SOCIAL_LINKS = [
  {
    Icon: FaInstagram,
    href: "https://www.instagram.com/hmsi_unand",
    label: "Instagram HMSI UNAND",
    external: true,
  },
  {
    Icon: FaFacebookF,
    href: "https://www.facebook.com/hmsiunand",
    label: "Facebook HMSI UNAND",
    external: true,
  },
  {
    Icon: FaLinkedinIn,
    href: "https://www.linkedin.com/company/hmsi-unand/home/",
    label: "LinkedIn HMSI UNAND",
    external: true,
  },
  {
    Icon: FaTiktok,
    href: "https://www.tiktok.com/@hmsi_unand",
    label: "TikTok HMSI UNAND",
    external: true,
  },
  {
    Icon: FaEnvelope,
    href: "mailto:officialsi.unand@gmail.com",
    label: "Email: officialsi.unand@gmail.com",
    external: false,
  },
];

const getDivisionCardTitleClass = (name?: string) => {
  if (!name) return "text-2xl md:text-[4.8vmin] leading-none";
  const trimmed = name.trim();
  const totalLen = trimmed.length;
  const longestWordLen = Math.max(...trimmed.split(/\s+/).map((w) => w.length));

  if (totalLen > 25 || longestWordLen > 12) {
    return "text-sm sm:text-lg md:text-[2.3vmin] leading-tight";
  }
  if (totalLen > 14 || longestWordLen > 8) {
    return "text-base sm:text-xl md:text-[3vmin] leading-tight";
  }
  if (totalLen > 9 || longestWordLen > 6) {
    return "text-xl sm:text-2xl md:text-[3.8vmin] leading-tight";
  }
  return "text-2xl md:text-[4.8vmin] leading-none";
};

export default function Home() {
  const bgImages = ["/1.jpg", "/2.jpg", "/3.jpg", "/4.jpg", "/5.jpg", "/6.jpg", "/7.jpg"];
  const [currentBg, setCurrentBg] = useState(0);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [isCheckingPeriode, setIsCheckingPeriode] = useState(true);
  const [hasPeriodeImage, setHasPeriodeImage] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [activePeriode, setActivePeriode] = useState<PeriodeData | null>(null);

  const [fetchedDivisions, setFetchedDivisions] = useState<DivisiItem[]>([]);
  const [dynamicBgImages, setDynamicBgImages] = useState<string[]>(bgImages);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [selectedGalleryIndex, setSelectedGalleryIndex] = useState<number | null>(null);
  const selectedGalleryItem = selectedGalleryIndex !== null ? galleryItems[selectedGalleryIndex] : null;

  const [saranText, setSaranText] = useState("");
  const [saranFile, setSaranFile] = useState<File | null>(null);
  const [isSubmittingSaran, setIsSubmittingSaran] = useState(false);
  const [saranSuccess, setSaranSuccess] = useState("");

  const initialDivisions = [
    { name: "INTI", img: "/2.jpg", id: "" },
    { name: "EXTERNAL", img: "/5.jpg", id: "" },
    { name: "INTERNAL", img: "/7.jpg", id: "" },
    { name: "PSSDM", img: "/4.jpg", id: "" },
    { name: "RTK", img: "/3.jpg", id: "" },
    { name: "MBD", img: "/6.jpg", id: "" },
  ];

  const baseDivisions = fetchedDivisions.length > 0
    ? fetchedDivisions.map(d => ({ id: d.divisiId, name: d.divisiName, img: d.gambarDivisi ? `/uploads/${d.gambarDivisi}` : null }))
    : initialDivisions;

  const divisions = [
    ...baseDivisions, ...baseDivisions, ...baseDivisions, ...baseDivisions, ...baseDivisions,
  ];

  const scrollRef = useRef<HTMLDivElement>(null);
  const isTeleporting = useRef(false);

  useEffect(() => {
    // DETEKSI HASH JIKA DATANG DARI HALAMAN LAIN
    if (typeof window !== "undefined" && window.location.hash) {
      // Berikan sedikit delay (100-300ms) agar DOM & CSS Snap selesai me-render layout
      setTimeout(() => {
        const hash = window.location.hash.replace("#", "");
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 300);
    }

    // Fetch Active Periode Divisi
    const fetchActivePeriode = async () => {
      try {
        const res = await fetch("/api/public", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "get_active_periode_data" })
        });
        const data = await res.json();
        if (res.ok && data.data) {
          setActivePeriode(data.data);
          if (data.data.divisi) {
            setFetchedDivisions(data.data.divisi);
          }

          const bgs: string[] = [];
          if (data.data.gambarPeriode) {
            setHasPeriodeImage(true);
            bgs.push(`/uploads/${data.data.gambarPeriode}`);
          } else {
            setHasPeriodeImage(false);
          }
          if (data.data.divisi) {
            data.data.divisi.forEach((d: DivisiItem) => {
              if (d.gambarDivisi) {
                bgs.push(`/uploads/${d.gambarDivisi}`);
              }
            });
          }

          if (bgs.length > 0) {
            setDynamicBgImages(bgs);
          } else {
            setDynamicBgImages([]);
          }

        } else if (res.ok && data.data === null) {
          setIsMaintenance(true);
        }
      } catch (error) {
        console.error("Gagal mengecek periode aktif", error);
      } finally {
        setIsCheckingPeriode(false);
      }
    };

    const fetchAllGallery = async () => {
      try {
        const res = await fetch("/api/public", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "get_all_gallery" })
        });
        const data = await res.json();
        if (res.ok && data.data) {
          setGalleryItems(data.data);
        }
      } catch (error) {
        console.error("Gagal mengambil data gallery", error);
      }
    };

    fetchActivePeriode();
    fetchAllGallery();
  }, []);

  useEffect(() => {
    const updateMobileState = () =>
      setIsMobileDevice(
        typeof window !== "undefined" &&
          window.innerWidth < 768 &&
          window.innerHeight > window.innerWidth
      );
    updateMobileState();
    window.addEventListener("resize", updateMobileState);
    return () => window.removeEventListener("resize", updateMobileState);
  }, []);

  const handleSubmitSaran = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saranText) return;
    setIsSubmittingSaran(true);
    setSaranSuccess("");

    try {
      const formData = new FormData();
      formData.append("action", "submit_saran");
      formData.append("saran", saranText);
      if (saranFile) {
        formData.append("file", saranFile);
      }

      const res = await fetch("/api/public", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Terjadi kesalahan");

      setSaranSuccess("Terima kasih, saran Anda telah terkirim!");
      setSaranText("");
      setSaranFile(null);
      setTimeout(() => setSaranSuccess(""), 5000);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setIsSubmittingSaran(false);
    }
  };

  useEffect(() => {
    if (mounted && scrollRef.current && baseDivisions.length > 0) {
      setTimeout(() => {
        const el = scrollRef.current;
        if (!el) return;
        const middleStartIndex = baseDivisions.length * 2;
        const targetChild = el.children[middleStartIndex] as HTMLElement;
        if (targetChild) {
          // Scroll targetChild into center of el
          const scrollPos = targetChild.offsetLeft - el.clientWidth / 2 + targetChild.clientWidth / 2;
          el.scrollLeft = scrollPos;
        }
      }, 100);
    }
  }, [mounted, fetchedDivisions, baseDivisions.length]);

  const nextSlide = useCallback(() => {
    setCurrentBg((prev) => (prev + 1) % dynamicBgImages.length);
  }, [dynamicBgImages.length]);

  const prevSlide = () => {
    setCurrentBg((prev) => (prev === 0 ? dynamicBgImages.length - 1 : prev - 1));
  };

  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  const handleInfiniteScroll = () => {
    const el = scrollRef.current as HTMLElement | null;
    if (!el || isTeleporting.current) return;
    const N = baseDivisions.length;
    if (N === 0 || el.children.length <= N * 2) return;

    // Width of one full set of cards (N cards)
    const firstChild = el.children[0] as HTMLElement;
    const nthChild = el.children[N] as HTMLElement;
    const oneSetWidth = nthChild.offsetLeft - firstChild.offsetLeft;

    const { scrollLeft, offsetWidth } = el;

    if (scrollLeft < oneSetWidth) {
      isTeleporting.current = true;
      el.style.scrollBehavior = "auto";
      el.scrollLeft = scrollLeft + (oneSetWidth * 2);
      el.style.scrollBehavior = "smooth";
      isTeleporting.current = false;
    } else if (scrollLeft + offsetWidth > oneSetWidth * 4) {
      isTeleporting.current = true;
      el.style.scrollBehavior = "auto";
      el.scrollLeft = scrollLeft - (oneSetWidth * 2);
      el.style.scrollBehavior = "smooth";
      isTeleporting.current = false;
    }
  };

  const scrollCarousel = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const el = scrollRef.current;
      const firstChild = el.children[0] as HTMLElement | undefined;
      const secondChild = el.children[1] as HTMLElement | undefined;
      const step =
        firstChild && secondChild
          ? secondChild.offsetLeft - firstChild.offsetLeft
          : firstChild
            ? firstChild.offsetWidth + 24
            : 350;
      const move = direction === "left" ? -step : step;
      el.style.scrollBehavior = "smooth";
      el.scrollBy({ left: move });
    }
  };

  if (!mounted) return <div className="bg-black min-h-screen" />;

  if (isCheckingPeriode) {
    return <div className="h-screen bg-black flex items-center justify-center text-white font-mono text-sm tracking-widest uppercase">Initializing System...</div>;
  }

  if (isMaintenance) {
    return (
      <div className="h-screen bg-[#050505] flex flex-col items-center justify-center text-white p-6 md:p-[2.5vmin] text-center space-y-6 md:space-y-[2.5vh] selection:bg-orange-400/30 relative overflow-hidden">
        {/* Watermark Background */}
        <div className="absolute inset-y-0 flex items-center justify-center text-white/[0.02] text-[10rem] md:text-[25vmin] font-black italic select-none pointer-events-none z-0 tracking-tighter uppercase whitespace-nowrap">
          MAINTENANCE
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center max-w-2xl md:max-w-[70vmin]">
          <div className="text-orange-500 font-mono text-xs md:text-[1.45vmin] tracking-[0.5em] uppercase border border-orange-500/30 px-6 md:px-[2.5vmin] py-2 md:py-[0.85vh] rounded-full bg-orange-500/10 mb-6 md:mb-[2.5vh] flex items-center gap-3 md:gap-[1.2vmin]">
            <div className="w-2 h-2 md:w-[0.85vmin] md:h-[0.85vmin] rounded-full bg-orange-500 animate-pulse"></div>
            System in Maintenance
          </div>
          <h1 className="text-5xl md:text-[7.5vmin] font-black italic tracking-tighter uppercase drop-shadow-2xl mb-6 md:mb-[2.5vh] leading-none">
            We&apos;ll Be <br className="md:hidden" /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">Right Back</span>
          </h1>
          <p className="text-neutral-400 text-sm md:text-[1.65vmin] leading-relaxed font-light px-4 md:px-[1.6vmin]">
            Himpunan Mahasiswa Sistem Informasi sedang dalam masa peralihan periode atau pembaharuan sistem. Silakan kembali lagi nanti untuk melihat kepengurusan yang baru.
          </p>
          <div className="flex items-center gap-4 md:gap-[1.6vmin] mt-12 md:mt-[5vh] w-full justify-center opacity-50">
            <div className="h-px bg-gradient-to-r from-transparent to-orange-500/50 w-24 md:w-[10vmin]"></div>
            <span className="text-[10px] md:text-[1.05vmin] tracking-[0.3em] font-mono uppercase text-orange-400/80">STANDBY_MODE</span>
            <div className="h-px bg-gradient-to-l from-transparent to-orange-500/50 w-24 md:w-[10vmin]"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-y-scroll snap-y snap-mandatory bg-black text-white font-sans selection:bg-orange-400/30 no-scrollbar scroll-smooth">

      {/* --- HEADER --- */}
      <Header />

      {/* --- SECTION 1: HERO --- */}
      <section id="home" className="relative h-screen w-full snap-start overflow-hidden bg-black flex flex-col">

        {/* BACKGROUND IMAGES */}
        <div className="absolute inset-0 z-0">
          {hasPeriodeImage && dynamicBgImages.length > 0 && !isMobileDevice ? (
            <div
              className="flex h-full w-full transition-transform duration-1000 ease-in-out"
              style={{
                transform: `translateX(-${isMobileDevice ? 0 : currentBg * 100}%)`
              }}
            >
              {dynamicBgImages.map((img, index) => (
                <div
                  key={index}
                  className={`relative min-w-full h-full ${index !== 0 ? "hidden md:block" : "block"}`}
                >
                  <Image
                    src={img}
                    alt={`Slide ${index}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover opacity-70"
                    priority={index === 0}
                  />
                  <div className="absolute inset-0 bg-black/30"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="absolute inset-0 bg-[#050505]" />
          )}
          {(!hasPeriodeImage || isMobileDevice) && (
            <div className="absolute inset-0 pointer-events-none z-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '4.2vmin 4.2vmin' }} />
          )}
        </div>

        {/* DESKTOP ARROWS (Panah Navigasi) */}
        <div className="absolute inset-y-0 z-30 hidden md:flex items-center justify-between w-full px-8 md:px-[2.2vw] pointer-events-none">
          <button
            onClick={prevSlide}
            className="pointer-events-auto p-4 md:p-[1.65vmin] rounded-full border border-white/10 bg-black/20 hover:bg-orange-400 hover:text-black transition-all backdrop-blur-md"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 md:w-[2.5vmin] md:h-[2.5vmin]"><path d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
          </button>
          <button
            onClick={nextSlide}
            className="pointer-events-auto p-4 md:p-[1.65vmin] rounded-full border border-white/10 bg-black/20 hover:bg-orange-400 hover:text-black transition-all backdrop-blur-md"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 md:w-[2.5vmin] md:h-[2.5vmin]"><path d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
          </button>
        </div>

        {/* CONTENT (Logo & Text) */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center md:items-start md:justify-end px-6 md:px-[2.5vw] md:pl-[5vw] md:pb-[6.5vh]">

          {/* Logo Mobile diperbesar menjadi w-28 h-28 */}
          <div className="relative w-28 h-28 mb-8 md:hidden">
            <Image src="/logo-hmsi.png" alt="HMSI Logo" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" />
          </div>

          <div className="text-center md:text-left pointer-events-none">
            <h1 className="text-6xl md:text-[13.3vmin] font-black italic tracking-tighter leading-[0.8] text-white uppercase drop-shadow-2xl">
              HMSI <br /> <span className="text-orange-400">UNAND</span>
            </h1>
            <p className="text-zinc-400 font-mono text-[10px] md:text-[1.25vmin] tracking-[0.4em] mt-6 md:mt-[2.5vh] uppercase">
              Universitas Andalas // {activePeriode?.periode || 'PERIODE'}
            </p>
          </div>
        </div>

        {/* BOTTOM NAVIGATION (Social & Scroll) */}
        <div className="relative z-30 w-full pb-20 md:pb-[5vh] px-6 md:px-[2.5vw] md:pl-[5vw] space-y-8 md:space-y-[3.2vh]">
          <div className="flex items-center justify-center gap-6 md:gap-[1.6vw] md:justify-start">
            {SOCIAL_LINKS.map(({ Icon, href, label, external }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                title={label}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="text-white/60 hover:text-orange-400 text-xl md:text-[2.1vmin] transition-all duration-300"
              >
                <Icon />
              </a>
            ))}
          </div>

          <div className="flex flex-col items-center group">
            <div className="flex items-center gap-4 md:gap-[1vw] w-full max-w-[280px] md:max-w-none">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent to-white/20"></div>
              <span className="text-[9px] md:text-[0.95vmin] tracking-[0.5em] text-white/40 uppercase font-bold group-hover:text-orange-400 transition-colors">SCROLL</span>
              <div className="flex-1 h-px bg-gradient-to-l from-transparent to-white/20"></div>
            </div>
          </div>
        </div>
      </section>

      {/* --- SECTION 2: PROFILE --- */}
      <section id="profile" className="relative min-h-screen md:h-screen w-full snap-start bg-[#050505] flex items-center py-10 md:py-0 md:pt-[7vh] overflow-hidden">
        {/* Grid background for Profile/About section */}
        <div className="absolute inset-0 pointer-events-none z-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '4.2vmin 4.2vmin' }} />

        <div className="w-full max-w-7xl md:max-w-[min(90vw,133vh)] mx-auto px-6 md:px-[3vw] grid md:grid-cols-2 gap-8 md:gap-[4.2vw] items-center relative z-10">

          {/* LOGO BOX DESKTOP */}
          <div className="hidden md:flex relative group justify-center items-center w-full md:h-[52vh]">
            {/* Glassmorphism card back */}
            <div className="absolute inset-[1.6vmin] bg-white/5 backdrop-blur-md rounded-[5vmin] border border-white/10 transition-all duration-700 shadow-[0_0_40px_rgba(0,0,0,0.5)]" />
            
            {/* Logo */}
            <div className="relative md:w-[39.5vmin] md:h-[39.5vmin] drop-shadow-2xl transition-transform duration-1000 group-hover:scale-110 group-hover:-translate-y-[1.6vmin]">
              <Image
                src="/logo-hmsi.png"
                alt="HMSI"
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-contain"
              />
            </div>
          </div>

          {/* CONTENT COLUMN */}
          <div className="flex flex-col space-y-6 md:space-y-[3.5vh] text-center md:text-left">

            {/* Header Profile */}
            <div className="space-y-1 md:space-y-[0.8vh]">
              <span className="text-orange-400 font-mono text-[9px] md:text-[1.25vmin] tracking-[0.5em] block">
                PROFILE_DATA // 01
              </span>
              <h3 className="text-4xl md:text-[7.5vmin] font-black italic tracking-tighter uppercase leading-none">
                Tentang Kami
              </h3>
            </div>

            {/* LOGO BOX MOBILE */}
            <div className="relative group flex justify-center md:hidden py-8">
              {/* Glassmorphism card back */}
              <div className="absolute inset-4 bg-white/5 backdrop-blur-md rounded-[30px] border border-white/10" />

              <div className="relative w-48 h-48 drop-shadow-2xl">
                <Image
                  src="/logo-hmsi.png"
                  alt="HMSI"
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-contain"
                />
              </div>
              <div className="absolute inset-0 flex items-center justify-center text-white/[0.02] font-black text-6xl italic select-none pointer-events-none -z-10">
                ABOUT
              </div>
            </div>

            {/* Deskripsi: Muncul setelah logo pada mobile */}
            <p className="text-zinc-400 leading-relaxed text-sm md:text-[1.85vmin] font-light max-w-2xl md:max-w-[38vw] mx-auto md:mx-0">
              HMSI adalah Himpunan Mahasiswa Sistem Informasi yang berada pada jurusan Sistem Informasi yang berfungsi sebagai wadah untuk menyalurkan aspirasi, media komunikasi dan informasi, serta pembelajaran organisasi untuk pengembangan diri bagi anggotanya.
            </p>

            {/* Visi & Misi */}
            <div className="flex flex-col md:grid md:grid-cols-2 gap-6 md:gap-[2.6vw] border-t border-white/5 pt-6 md:pt-[3vh] text-center md:text-left">
              <div className="space-y-2 md:space-y-[1vh]">
                <h4 className="text-orange-400 font-bold tracking-[0.2em] text-[10px] md:text-[1.25vmin] uppercase">
                  Visi
                </h4>
                <ul className="text-zinc-500 text-[11px] md:text-[1.45vmin] space-y-1 md:space-y-[0.5vh]">
                  <li>• Mutu Anggota</li>
                  <li>• Persaudaraan</li>
                  <li>• Tridarma Perguruan Tinggi</li>
                </ul>
              </div>

              <div className="space-y-2 md:space-y-[1vh]">
                <h4 className="text-orange-400 font-bold tracking-[0.2em] text-[10px] md:text-[1.25vmin] uppercase">
                  Misi
                </h4>
                <ul className="text-zinc-500 text-[11px] md:text-[1.45vmin] space-y-1 md:space-y-[0.5vh]">
                  <li>• Aspirasi Mahasiswa</li>
                  <li>• SDM Profesional</li>
                </ul>
              </div>
            </div>

            {/* Tombol Selengkapnya */}
            <div className="pt-2 md:pt-[0.8vh]">
              <Link href="/tentang" className="inline-flex items-center gap-4 md:gap-[1vw] text-[10px] md:text-[1.15vmin] tracking-[0.4em] font-bold uppercase hover:text-orange-400 transition-all group mx-auto md:mx-0">
                Selengkapnya
                <div className="w-10 md:w-[4.2vw] h-px bg-white/20 group-hover:bg-orange-400 transition-all"></div>
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* --- SECTION 3: DIVISI --- */}
      <section id="divisi" className="relative h-screen w-full bg-zinc-950 flex flex-col snap-start flex-shrink-0 overflow-hidden">
        {/* Grid background for Division carousel area */}
        <div className="absolute inset-0 pointer-events-none z-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '4.2vmin 4.2vmin' }} />

        {/* Label DIVISION ditempatkan dalam alur flex di atas carousel agar tidak pernah tertutup card saat zoom berubah */}
        <div className="relative z-20 w-full shrink-0 pt-[76px] md:pt-[10.5vh] pb-1 md:pb-[1vh] px-6 md:px-[4.5vw] pointer-events-none select-none">
          <p className="text-orange-400 tracking-[0.5em] md:tracking-[1em] text-[9px] md:text-[1.25vmin] font-bold uppercase">
            Division
          </p>
        </div>

        <div className="relative flex-1 min-h-0 w-full flex items-center z-10 pb-4 md:pb-[3vh]">
          {/* Arrow Carousel (PC Only) */}
          <div className="hidden md:block">
            <button onClick={() => scrollCarousel("left")} className="absolute left-[2vw] top-1/2 -translate-y-1/2 z-30 p-[1.2vmin] rounded-full border border-white/10 bg-black/50 hover:bg-orange-400 hover:text-black transition-all backdrop-blur-sm">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-[2.4vmin] h-[2.4vmin]"><path d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
            </button>
            <button onClick={() => scrollCarousel("right")} className="absolute right-[2vw] top-1/2 -translate-y-1/2 z-30 p-[1.2vmin] rounded-full border border-white/10 bg-black/50 hover:bg-orange-400 hover:text-black transition-all backdrop-blur-sm">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-[2.4vmin] h-[2.4vmin]"><path d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
            </button>
          </div>

          <div ref={scrollRef} onScroll={handleInfiniteScroll} className="flex overflow-x-auto w-full h-full items-center px-[11vw] sm:px-[25vw] md:px-[37.5vw] gap-4 md:gap-[1.8vw] no-scrollbar snap-x snap-mandatory">
            {divisions.map((item, idx) => (
              <div key={idx} className="snap-center shrink-0 w-[min(78vw,48vh)] sm:w-[min(48vw,48vh)] md:w-[min(24.5vw,47vh)] group transition-all duration-500">

                {/* PEMBUNGKUS LINK: Diarahkan dinamis berdasarkan ID atau nama divisi */}
                <Link href={item.id ? `/divisi/${item.id}` : `/divisi/${item.name.toLowerCase()}`} className="block cursor-pointer">

                  <div className="relative aspect-square w-full bg-[#111] border border-white/5 overflow-hidden card-focus-effect transition-transform duration-500 hover:scale-105 group-hover:border-orange-400/30">

                    <div className="absolute inset-[6.5%] border border-white/5 bg-[#0a0a0a]">
                      {item.img ? (
                        <Image
                          src={item.img}
                          alt={item.name}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-contain p-[5%] transition-all duration-700"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-neutral-700 transition-all duration-700">
                          <span className="text-xs md:text-[1.4vmin] font-bold uppercase tracking-[0.3em]">No Image</span>
                        </div>
                      )}
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent"></div>

                    <div className="absolute bottom-[6.5%] left-[6.5%] right-[6.5%]">
                      <span className="text-orange-400 font-mono text-[8px] md:text-[0.95vmin] tracking-[0.3em] block mb-1 md:mb-[0.6vmin] opacity-60 uppercase">
                        Unit_Dept // 0{(idx % baseDivisions.length) + 1}
                      </span>
                      <h3
                        className={`font-black tracking-tighter uppercase italic text-white transition-colors duration-300 group-hover:text-orange-400 whitespace-normal break-normal [overflow-wrap:break-word] ${getDivisionCardTitleClass(item.name)}`}
                      >
                        {item.name}
                      </h3>
                    </div>

                  </div>

                </Link>

              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- SECTION 4: GALLERY --- */}
      <section id="gallery" className="relative w-full h-screen bg-[#050505] flex flex-col items-center justify-center snap-start border-t border-white/5 selection:bg-orange-400/20 px-4 md:px-[3.5vw] overflow-hidden pt-16 md:pt-[8.5vh] pb-4 md:pb-[2vh]">
        {/* Ornamen Background mirip Arknights (Dark Version) */}
        <div className="absolute inset-0 pointer-events-none z-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '4.2vmin 4.2vmin' }}></div>

        <div className="flex flex-col w-full h-full max-w-[min(86vw,125vh)] justify-center relative z-10">
          
          {/* Header */}
          <div className="text-center space-y-1 md:space-y-[0.5vh] mb-4 md:mb-[2.5vh]">
            <h2 className="text-3xl md:text-[5vmin] font-black italic tracking-tighter uppercase text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
              Gallery
            </h2>
            <div className="flex justify-center items-center gap-2 md:gap-[1vw]">
              <div className="h-px w-12 md:w-[4.2vw] bg-white/20"></div>
              <span className="text-orange-400 font-mono text-[10px] md:text-[1.25vmin] tracking-[0.3em] uppercase drop-shadow-md">MOMENTS</span>
              <div className="h-px w-12 md:w-[4.2vw] bg-white/20"></div>
            </div>
          </div>

          {/* Grid Gallery */}
          {galleryItems.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-[1.6vmin] w-full">
              {galleryItems.slice(0, 6).map((item, idx) => (
                <div
                  key={idx}
                  className="group relative aspect-video bg-[#0a0a0a] overflow-hidden cursor-pointer shadow-lg hover:shadow-[0_0_20px_rgba(251,146,60,0.2)] transition-all duration-300 border border-white/10 hover:border-orange-400/50"
                  onClick={() => setSelectedGalleryIndex(idx)}
                >
                  <Image src={item.img} alt={item.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" unoptimized />

                  {/* Title banner at bottom */}
                  <div className="absolute inset-x-0 bottom-0 bg-black/90 backdrop-blur-md p-2 md:p-[0.85vmin] translate-y-0 border-t border-white/10 group-hover:border-orange-400/50 transition-colors duration-300">
                    <h3 className="text-white group-hover:text-orange-400 transition-colors font-bold text-[8.5px] sm:text-[10px] md:text-[1.25vmin] tracking-wide break-words line-clamp-2 leading-snug uppercase">{item.title}</h3>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center flex-1 text-white">
              <span className="text-2xl md:text-[3.1vmin] font-bold uppercase tracking-widest opacity-20 text-zinc-500">No Pictures Yet</span>
            </div>
          )}

          {/* See More Button */}
          {galleryItems.length > 0 && (
            <div className="mt-4 md:mt-[2.5vh] flex justify-center">
              <Link href="/gallery" className="px-6 py-2 md:px-[2.2vw] md:py-[1.25vh] border border-orange-400 text-orange-400 font-bold uppercase text-[10px] md:text-[1.25vmin] tracking-[0.2em] hover:bg-orange-400 hover:text-black transition-colors duration-300">
                See More
              </Link>
            </div>
          )}

        </div>
      </section>

      {/* GALLERY MODAL (Instagram Style) */}
      {selectedGalleryItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 md:p-[4vmin] backdrop-blur-sm" onClick={() => setSelectedGalleryIndex(null)}>
          <button
            className="absolute top-4 right-4 md:top-[3vh] md:right-[2.5vw] text-white/50 hover:text-white transition-colors z-[110] p-2 md:p-[0.8vmin]"
            onClick={(e) => { e.stopPropagation(); setSelectedGalleryIndex(null); }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 md:w-[3.2vmin] md:h-[3.2vmin]"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>

          {/* Navigasi Kiri */}
          {galleryItems.length > 1 && (
            <button
              className="absolute left-2 md:left-[2vw] top-1/2 -translate-y-1/2 text-white/30 hover:text-orange-400 transition-colors z-[110] p-2 md:p-[1.5vmin] hover:scale-110 active:scale-95"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedGalleryIndex(prev => prev !== null ? (prev === 0 ? galleryItems.length - 1 : prev - 1) : null);
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-8 h-8 md:w-[4.8vmin] md:h-[4.8vmin] drop-shadow-lg"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
            </button>
          )}

          {/* Navigasi Kanan */}
          {galleryItems.length > 1 && (
            <button
              className="absolute right-2 md:right-[2vw] top-1/2 -translate-y-1/2 text-white/30 hover:text-orange-400 transition-colors z-[110] p-2 md:p-[1.5vmin] hover:scale-110 active:scale-95"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedGalleryIndex(prev => prev !== null ? (prev + 1) % galleryItems.length : null);
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-8 h-8 md:w-[4.8vmin] md:h-[4.8vmin] drop-shadow-lg"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
            </button>
          )}

          <div
            className="relative w-full max-w-6xl md:max-w-[min(85vw,120vh)] max-h-[90vh] bg-[#1e1e1e] rounded-md overflow-hidden flex flex-col md:flex-row shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sisi Kiri: Gambar */}
            <div className={`relative bg-black flex items-center justify-center ${selectedGalleryItem.type === 'post' ? 'md:w-[65%]' : 'w-full'} h-[40vh] md:h-[85vh]`}>
              <Image
                src={selectedGalleryItem.img}
                alt={selectedGalleryItem.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-contain"
                unoptimized
              />
            </div>

            {/* Sisi Kanan: Deskripsi (Hanya untuk Post) */}
            {selectedGalleryItem.type === 'post' && (
              <div className="w-full md:w-[35%] flex flex-col h-[40vh] md:h-[85vh] border-t md:border-t-0 md:border-l border-white/10 bg-[#0a0a0a]">
                {/* Header Kanan */}
                <div className="p-4 md:p-[1.65vmin] border-b border-white/10 flex items-center gap-3 md:gap-[1.2vmin] bg-[#111]">
                  <div className="w-8 h-8 md:w-[3.3vmin] md:h-[3.3vmin] rounded-full bg-black overflow-hidden relative border border-white/10 shrink-0">
                    <Image src="/logo-hmsi.png" alt="HMSI" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain p-1" />
                  </div>
                  <span className="font-bold text-sm md:text-[1.45vmin] text-white uppercase tracking-wider">Postingan HMSI</span>
                </div>
                {/* Scrollable Content */}
                <div className="p-4 md:p-[1.65vmin] overflow-y-auto flex-1 no-scrollbar text-sm md:text-[1.45vmin] text-neutral-300">
                  <div className="mb-4 md:mb-[1.6vmin]">
                    <span className="font-bold text-white block uppercase text-sm md:text-[1.45vmin] mb-1 md:mb-[0.5vh]">{selectedGalleryItem.title}</span>
                    <span className="whitespace-pre-wrap leading-relaxed block text-zinc-400 mt-2 md:mt-[0.8vh]">{selectedGalleryItem.description}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- SECTION 5: KRITIK & SARAN --- */}
      <section id="saran" className="relative min-h-screen md:h-screen w-full bg-[#030303] flex flex-col items-center justify-center py-16 md:py-0 md:pt-[7vh] px-6 md:px-[3.5vw] border-t border-white/5 snap-start selection:bg-orange-400/20 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] md:w-[52vmin] md:h-[52vmin] bg-orange-400/5 rounded-full blur-[100px] mix-blend-screen -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] md:w-[52vmin] md:h-[52vmin] bg-white/5 rounded-full blur-[100px] mix-blend-screen translate-y-1/3 -translate-x-1/2"></div>
          <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '4.2vmin 4.2vmin' }}></div>
        </div>

        <div className="relative z-10 w-full max-w-[1100px] md:max-w-[min(86vw,115vh)] grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-[4.2vw] items-center">
          {/* Kiri: Judul & Deskripsi */}
          <div className="space-y-6 md:space-y-[2.5vh]">
            <div className="space-y-3 md:space-y-[1.2vh]">
              <span className="text-orange-400 font-mono text-[10px] md:text-[1.25vmin] tracking-[0.5em] block uppercase">VOICE_OF_ASPIRATION</span>
              <h2 className="text-5xl md:text-[6.25vmin] font-black italic tracking-tighter uppercase text-white drop-shadow-md leading-[0.9]">
                Kritik<br />&amp; Saran
              </h2>
            </div>
            <div className="h-px w-16 md:w-[4.2vw] bg-orange-400/50"></div>
            <p className="text-zinc-400 text-sm md:text-[1.65vmin] leading-relaxed max-w-sm md:max-w-[26vw]">
              Berikan masukan, kritik, atau saran Anda secara <strong className="text-white">anonim</strong> untuk membangun HMSI yang lebih baik. Identitas Anda sepenuhnya terlindungi.
            </p>
            <div className="flex items-center gap-3 md:gap-[0.8vmin] text-xs md:text-[1.25vmin] text-zinc-600 font-mono">
              <div className="w-2 h-2 md:w-[0.85vmin] md:h-[0.85vmin] bg-orange-400 rounded-full animate-pulse"></div>
              ANONYMOUS // SECURE
            </div>
          </div>

          {/* Kanan: Form */}
          <div className="bg-[#0a0a0a] border border-white/10 p-6 md:p-[3.3vmin] shadow-2xl space-y-5 md:space-y-[2vh]">
            {saranSuccess && (
              <div className="p-3 md:p-[1.25vmin] bg-orange-400/10 border border-orange-400/50 text-orange-400 text-sm md:text-[1.45vmin] text-center">
                {saranSuccess}
              </div>
            )}

            <form onSubmit={handleSubmitSaran} className="space-y-5 md:space-y-[2vh]">
              <div className="space-y-2 md:space-y-[0.8vh]">
                <label className="text-[10px] md:text-[1.05vmin] font-mono tracking-widest text-white/40 uppercase block">Pesan Anda</label>
                <textarea
                  rows={4}
                  required
                  value={saranText}
                  onChange={(e) => setSaranText(e.target.value)}
                  placeholder="Tuliskan kritik dan saran Anda di sini..."
                  className="w-full bg-[#111] border border-white/10 p-3 md:p-[1.25vmin] md:h-[13vh] text-white text-sm md:text-[1.45vmin] placeholder-white/20 focus:outline-none focus:border-orange-400/50 transition-colors resize-none"
                ></textarea>
              </div>

              <div className="space-y-2 md:space-y-[0.8vh]">
                <label className="text-[10px] md:text-[1.05vmin] font-mono tracking-widest text-white/40 uppercase block">Lampiran Gambar (Opsional)</label>
                {!saranFile ? (
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          setSaranFile(e.target.files[0]);
                        }
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="w-full bg-[#111] border border-white/10 text-white/30 border-dashed p-4 md:p-[1.65vmin] flex flex-col items-center justify-center transition-colors hover:border-orange-400/50 hover:text-orange-400">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 md:w-[2.5vmin] md:h-[2.5vmin] mb-2 md:mb-[0.8vh]">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                      <span className="text-[10px] md:text-[1.25vmin] font-mono tracking-wider truncate">
                        Klik atau seret gambar ke sini
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="relative w-full max-h-[200px] md:max-h-[18vh] rounded-md overflow-hidden border border-white/10 group bg-black">
                    <img 
                      src={URL.createObjectURL(saranFile)} 
                      alt="Preview" 
                      className="w-full h-full max-h-[200px] md:max-h-[18vh] object-contain"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                      <button
                        type="button"
                        onClick={() => setSaranFile(null)}
                        className="bg-red-500/80 hover:bg-red-500 text-white p-3 md:p-[1.25vmin] rounded-full transition-all hover:scale-110 flex items-center justify-center"
                        title="Hapus Lampiran"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6 md:w-[2.5vmin] md:h-[2.5vmin]">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    {/* Nama File */}
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 to-transparent p-2 md:p-[0.8vmin] pointer-events-none">
                      <p className="text-[10px] md:text-[1.05vmin] font-mono text-white/70 truncate text-center">{saranFile.name}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2 md:pt-[0.8vh]">
                <button
                  type="submit"
                  disabled={isSubmittingSaran}
                  className="w-full bg-white text-black font-bold uppercase tracking-[0.2em] py-3 md:py-[1.35vh] hover:bg-orange-400 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden text-sm md:text-[1.45vmin]"
                >
                  <span className="relative z-10">{isSubmittingSaran ? "MENGIRIM..." : "KIRIM SARAN"}</span>
                  <div className="absolute inset-0 bg-orange-400 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <Footer />

      <style jsx>{`
        .vertical-text { writing-mode: vertical-rl; }
        ::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        @supports (view-timeline: --v) {
          div[class*="snap-center"] {
            view-timeline-name: --item;
            view-timeline-axis: inline;
          }
          .card-focus-effect {
            animation: focus-card both linear;
            animation-timeline: --item;
            animation-range: entry 25% cover 50% exit 75%;
          }
        }
        @keyframes focus-card {
          50% { scale: 1.1; border-color: rgba(251, 146, 60, 0.4); }
        }
        .card-focus-effect {
          scale: 0.9;
          transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }
      `}</style>
    </div>
  );
}