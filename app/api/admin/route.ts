import sharp from "sharp";
import { signedIn, signIn, signOut } from "@/app/lib/auth";
import { field, readCatalog, updateCatalog, ValidationError } from "@/app/lib/store";

const error = (message: string, status = 400) => Response.json({ error: message }, { status });

async function photo(form: FormData) {
  const file = form.get("image");
  if (!(file instanceof File) || !file.size) return;
  if (file.size > 8 * 1024 * 1024) throw new ValidationError("قەبارەی وێنە نابێت لە 8 مێگابایت زیاتر بێت.");
  try {
    const image = sharp(await file.arrayBuffer(), { limitInputPixels: 50000000 });
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp", "heif"].includes(format)) throw new Error();
    return await image.rotate().resize(1200, 1200, { fit: "inside", withoutEnlargement: true }).webp({ quality: 88 }).toBuffer();
  } catch {
    throw new ValidationError("وێنەکە نەخوێندرایەوە. وێنەی JPG، PNG یان WebP هەڵبژێرە.");
  }
}

export async function POST(request: Request) {
  if (request.headers.get("x-per-hama") !== "dashboard" || request.headers.get("sec-fetch-site") === "cross-site")
    return error("داواکاری ڕەت کرایەوە.", 403);
  if (Number(request.headers.get("content-length")) > 9 * 1024 * 1024) return error("قەبارەی وێنە زۆر گەورەیە.", 413);
  try {
    const form = await request.formData();
    const action = field(form, "action");
    if (action === "login") {
      const result = await signIn(field(form, "username"), String(form.get("password")));
      if (result === "limited") return error("دوای خولەکێک دووبارە هەوڵ بدەوە.", 429);
      if (result === "disabled") return error("تکایە ADMIN_PASSWORD لە ڕێکخستنەکانی سێرڤەر دیاری بکە.", 503);
      if (result !== "ok") return error("ناوی بەکارهێنەر یان وشەی نهێنی هەڵەیە.", 401);
      return Response.json(readCatalog());
    }
    if (action === "logout") {
      await signOut();
      return Response.json(null);
    }
    if (!(await signedIn())) return error("تکایە دووبارە بچۆرە ژوورەوە.", 401);
    const image = action === "product" ? await photo(form) : undefined;
    return Response.json(updateCatalog(form, image));
  } catch (cause) {
    if (cause instanceof ValidationError) return error(cause.message);
    console.error("Admin request failed", cause);
    return error("نەتوانرا زانیارییەکان پاشەکەوت بکرێن.", 500);
  }
}
