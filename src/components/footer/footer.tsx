"use client";

import Image from "next/image";
import { 
    FaInstagram, 
    FaFacebookF, 
    FaLinkedinIn, 
    FaTiktok,
    FaEnvelope
} from "react-icons/fa";

const SOCIAL_MEDIAS = [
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

export default function Footer() {
    return (
        <footer className="relative w-full snap-start bg-[#0a0a0a] border-t border-white/5 py-12 md:py-[8vh] flex flex-col justify-center">
        <div className="max-w-[1800px] md:max-w-[94vw] mx-auto w-full px-8 md:px-[4.2vw] flex flex-col md:flex-row justify-between items-center md:items-end gap-12 md:gap-[3vw]">
            
            {/* SISI KIRI: Logo & Copyright */}
            <div className="flex flex-col items-center md:items-start gap-4 md:gap-[2.5vh]">
            <div className="relative w-40 md:w-[13.5vw] h-12 md:h-[6.5vh]">
                <Image 
                src="/logo-hmsi.png" 
                alt="HMSI Logo" 
                fill 
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-contain object-center md:object-left grayscale opacity-80" 
                />
            </div>
            <div className="flex flex-col gap-1 text-[8px] md:text-[1.05vmin] tracking-[0.3em] text-zinc-600 font-mono uppercase text-center md:text-left">
                <span className="text-orange-400/50">Himpunan Mahasiswa Sistem Informasi 2026</span>
            </div>
            </div>

            {/* SISI KANAN: Social Media & Email */}
            <div className="flex flex-col items-center md:items-end gap-3 md:gap-[1.5vh]">
            <div className="flex items-center gap-6 md:gap-[1.6vw]">
                {SOCIAL_MEDIAS.map(({ Icon, href, label, external }) => (
                <a 
                    key={label} 
                    href={href}
                    aria-label={label}
                    title={label}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="text-zinc-500 hover:text-orange-400 text-sm md:text-[1.65vmin] transition-all duration-300"
                >
                    <Icon />
                </a>
                ))}
            </div>
            <a
                href="mailto:officialsi.unand@gmail.com"
                className="text-[9px] md:text-[1.05vmin] font-mono tracking-[0.2em] text-zinc-500 hover:text-orange-400 transition-colors"
            >
                officialsi.unand@gmail.com
            </a>
            </div>

        </div>
        </footer>
    );
}
