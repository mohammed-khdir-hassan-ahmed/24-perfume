import { readFile } from "node:fs/promises";
import path from "node:path";
import { photoFolder } from "@/app/lib/store";

export async function GET(_request: Request, { params }: RouteContext<"/photos/[image]">) {
  const { image } = await params;
  if (/^[0-9a-f-]{36}\.webp$/.test(image)) {
    try {
      const photo = await readFile(path.join(photoFolder, image));
      return new Response(new Uint8Array(photo), {
        headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" },
      });
    } catch { /* Unknown file */ }
  }
  return new Response(null, { status: 404 });
}
