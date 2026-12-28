export type Category = { id: string; name: string };
export type Product = {
  id: string;
  name: string;
  english: string;
  price: number;
  size: number;
  category: string;
  image: string;
  description: string;
};
export type Catalog = {
  categories: Category[];
  products: Product[];
  phone: string;
};

export function formatPrice(value: number) {
  return value.toLocaleString("en-US");
}

export function digits(text: string) {
  return text.replace(/[٠-٩۰-۹]/g, char => String(char.charCodeAt(0) % 16));
}

export function normalize(text: string) {
  return digits(text).toLowerCase().replace(/[يى]/g, "ی").replace(/ك/g, "ک")
    .replace(/ه‌?/g, "ە").replace(/[أإآ]/g, "ا").replace(/[\s\u200c\-ـًَُِّْ]/g, "");
}

export function matches(product: Product, query: string) {
  const needle = normalize(query);
  return [product.name, product.english, product.description].some(t => normalize(t).includes(needle));
}

export function internationalNumber(phone: string) {
  let number = digits(phone).replace(/[\s()+-]/g, "").replace(/^00/, "");
  if (/^0?7\d{9}$/.test(number)) number = "964" + number.slice(-10);
  if (!/^[1-9]\d{7,14}$/.test(number) || (number.startsWith("964") && !/^9647\d{9}$/.test(number))) return "";
  return number;
}

export function displayPhone(phone: string) {
  return phone.startsWith("964") ? "0" + phone.slice(3) : "+" + phone;
}

export type OrderLine = { product: Product; quantity: number };

export function total(lines: OrderLine[]) {
  return lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
}

export function orderUrl(phone: string, lines: OrderLine[], name: string, customerPhone: string, address: string, notes: string) {
  const message = [
    "سڵاو 24 perfume، دەمەوێت ئەم داواکارییە تۆمار بکەم.",
    "",
    ...lines.map(({product, quantity}) =>
      `• ${product.name} (${product.size} مل) × ${quantity} — ${formatPrice(product.price * quantity)} دینار`),
    "",
    `کۆی گشتی: ${formatPrice(total(lines))} دینار`,
    `ناو: ${name.trim()}`,
    `ژمارەی تەلەفۆن: ${customerPhone}`,
    `ناونیشان: ${address.trim()}`,
    notes.trim() && `تێبینی: ${notes.trim()}`,
  ].join("\n").trim();
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
