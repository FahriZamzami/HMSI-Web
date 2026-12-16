import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: pathSegments } = await params;

    if (!pathSegments || pathSegments.length === 0) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    if (pathSegments.some((segment) => segment.includes("\0"))) {
      return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
    }

    const uploadsDir = path.resolve(path.join(process.cwd(), "public", "uploads"));
    const filePath = path.resolve(uploadsDir, ...pathSegments);
    const relativePath = path.relative(uploadsDir, filePath);

    if (
      !relativePath ||
      relativePath.startsWith("..") ||
      path.isAbsolute(relativePath) ||
      !filePath.startsWith(uploadsDir + path.sep)
    ) {
      return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
    }

    const stats = await fs.stat(filePath);
    if (!stats.isFile()) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const fileBuffer = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(fileBuffer.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error: unknown) {
    const err = error as NodeJS.ErrnoException;
    if (err?.code === "ENOENT" || err?.code === "ENOTDIR") {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    console.error("API Error [Uploads]:", err?.message || error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
