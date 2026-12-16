import sharp from "sharp";
import { basename, join } from "path";
import { mkdir, unlink, writeFile } from "fs/promises";

const MAX_FILE_SIZE_BYTES = 100 * 1024; // Batas maksimal < 100 KB

/**
 * Memproses dan mengunggah gambar ke folder public/uploads
 * dalam format WebP dengan orientasi EXIF yang benar dan ukuran < 100 KB.
 * @param file Objek File dari FormData
 * @returns Nama file yang berhasil disimpan (contoh: 1691234567-123.webp)
 */
export async function uploadImageWebp(file: File): Promise<string> {
  // 1. Validasi Tipe File (Hanya gambar)
  if (!file.type.startsWith("image/")) {
    throw new Error("File yang diunggah harus berupa gambar (JPG/PNG/WEBP)");
  }

  // 2. Tolak file GIF atau Video
  if (file.type === "image/gif") {
    throw new Error("Gambar berformat GIF tidak diizinkan");
  }

  // 3. Persiapkan direktori public/uploads
  const uploadDir = join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });

  // 4. Ubah File menjadi Buffer
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // 5. Generate nama file unik dengan ekstensi .webp
  const fileName = `${Date.now()}-${Math.round(Math.random() * 1000)}.webp`;
  const filePath = join(uploadDir, fileName);

  // 6. Kompresi adaptif bertahap agar kualitas tetap tajam namun ukuran pasti < 100 KB
  const compressionSteps: Array<{ maxDim: number; quality: number }> = [
    { maxDim: 1600, quality: 80 },
    { maxDim: 1400, quality: 72 },
    { maxDim: 1200, quality: 65 },
    { maxDim: 1000, quality: 58 },
    { maxDim: 850, quality: 50 },
    { maxDim: 700, quality: 42 },
    { maxDim: 560, quality: 35 },
  ];

  let outputBuffer: Buffer | null = null;

  for (const step of compressionSteps) {
    const candidate = await sharp(buffer)
      .rotate() // Auto-rotasi sesuai metadata EXIF kamera/HP
      .resize({
        width: step.maxDim,
        height: step.maxDim,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: step.quality, effort: 4 })
      .toBuffer();

    outputBuffer = candidate;
    if (candidate.byteLength < MAX_FILE_SIZE_BYTES) {
      break;
    }
  }

  // Fallback tambahan jika gambar sangat kompleks dan masih >= 100 KB
  let fallbackDim = 450;
  while (
    outputBuffer &&
    outputBuffer.byteLength >= MAX_FILE_SIZE_BYTES &&
    fallbackDim >= 200
  ) {
    outputBuffer = await sharp(buffer)
      .rotate()
      .resize({
        width: fallbackDim,
        height: fallbackDim,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 30, effort: 5 })
      .toBuffer();
    fallbackDim = Math.floor(fallbackDim * 0.8);
  }

  if (!outputBuffer) {
    throw new Error("Gagal memproses gambar");
  }

  await writeFile(filePath, outputBuffer);

  return fileName;
}

/**
 * Menghapus file fisik gambar lama dari folder public/uploads secara aman.
 */
export async function deleteUploadedFile(fileName?: string | null): Promise<void> {
  if (!fileName) return;
  const safeName = basename(fileName);
  if (!safeName) return;

  const filePath = join(process.cwd(), "public", "uploads", safeName);
  try {
    await unlink(filePath);
  } catch (error: unknown) {
    const err = error as NodeJS.ErrnoException;
    if (err?.code !== "ENOENT") {
      console.error("Gagal menghapus file lama:", err?.message || error);
    }
  }
}
