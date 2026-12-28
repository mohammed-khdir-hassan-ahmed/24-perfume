import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { digits, internationalNumber, normalize, type Catalog, type Product } from "./catalog";
import { sample } from "./sample";

const folder = path.resolve(/* turbopackIgnore: true */ process.env.CATALOG_DIRECTORY || ".per-hama");
const catalogFile = path.join(folder, "catalog.json");
export const photoFolder = path.join(folder, "photos");

export function readCatalog(): Catalog {
  return existsSync(catalogFile) ? JSON.parse(readFileSync(catalogFile, "utf8")) : sample;
}

export class ValidationError extends Error {}

function validate(condition: unknown, message: string): asserts condition {
  if (!condition) throw new ValidationError(message);
}

export function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function integer(form: FormData, name: string, max: number) {
  const raw = digits(field(form, name)).replace(/[,٬]/g, "");
  validate(/^\d+$/.test(raw) && Number(raw) > 0 && Number(raw) <= max, "نرخ و قەبارە بە ژمارەی دروست بنووسە.");
  return Number(raw);
}

// Keep the read, edit and atomic replace together, after any asynchronous image processing.
export function updateCatalog(form: FormData, image?: Buffer): Catalog {
  const catalog = structuredClone(readCatalog());
  const id = field(form, "id");
  const name = field(form, "name");
  const oldPhoto = catalog.products.find(p => p.id === id)?.image;
  const get = (key: string) => field(form, key);
  switch (get("action")) {
    case "phone": {
      const phone = internationalNumber(get("phone"));
      validate(phone, "ژمارەی مۆبایلەکە دروست نییە.");
      catalog.phone = phone;
      break;
    }
    case "category": {
      validate(name && name.length <= 36, "ناوی بەش بنووسە.");
      validate(!catalog.categories.some(c => c.id !== id && normalize(c.name) === normalize(name)), "ئەم ناوە پێشتر بەکارهاتووە.");
      if (id) {
        const category = catalog.categories.find(c => c.id === id);
        validate(category, "بەشەکە نەدۆزرایەوە.");
        category.name = name;
      } else {
        catalog.categories.push({ id: randomUUID(), name });
      }
      break;
    }
    case "delete-category": {
      validate(!catalog.products.some(p => p.category === id), "سەرەتا عەترەکانی ئەم بەشە بگوازەوە یان بیانسڕەوە.");
      validate(catalog.categories.length > 1, "دەبێت لانیکەم یەک بەش بمێنێتەوە.");
      catalog.categories = catalog.categories.filter(c => c.id !== id);
      break;
    }
    case "product": {
      const index = catalog.products.findIndex(p => p.id === id);
      validate(!id || index >= 0, "عەترەکە نەدۆزرایەوە.");
      validate(name && name.length <= 80 && get("english").length <= 100 && get("description").length <= 600, "زانیارییەکانی عەترەکە بپشکنە.");
      validate(catalog.categories.some(c => c.id === get("category")), "بەشێک هەڵبژێرە.");
      validate(image || id, "وێنەیەک بۆ عەترەکە هەڵبژێرە.");
      const filename = randomUUID() + ".webp";
      const product: Product = {
        id: id || randomUUID(), name, english: get("english"), category: get("category"),
        price: integer(form, "price", 999999999), size: integer(form, "size", 9999),
        description: get("description"),
        image: image ? "/photos/" + filename : catalog.products[index].image,
      };
      if (image) {
        mkdirSync(photoFolder, { recursive: true });
        writeFileSync(path.join(photoFolder, filename), image);
      }
      if (id) catalog.products[index] = product;
      else catalog.products.unshift(product);
      break;
    }
    case "delete-product":
      catalog.products = catalog.products.filter(p => p.id !== id);
      break;
    default: throw new ValidationError("داواکاری نادروستە.");
  }
  mkdirSync(folder, { recursive: true });
  const temp = catalogFile + "." + randomUUID();
  writeFileSync(temp, JSON.stringify(catalog, null, 2), "utf8");
  renameSync(temp, catalogFile);
  if (oldPhoto && /^\/photos\/[0-9a-f-]{36}\.webp$/.test(oldPhoto)
    && !catalog.products.some(p => p.image === oldPhoto)) {
    try {
      unlinkSync(path.join(photoFolder, path.basename(oldPhoto)));
    } catch (cause) {
      console.warn("Unable to remove unused product image", cause);
    }
  }
  return catalog;
}
