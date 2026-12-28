import type { Catalog, Product } from "./catalog";

function item(
  id: string, name: string, english: string, price: number,
  size: number, category: string, description: string
): Product {
  return { id, name, english, price, size, category, description, image: `/perfumes/${id}.webp` };
}

const scents = [
  ["بەرگامۆت", "Bergamot"], ["یاسەمین", "Jasmine"], ["عەنبەر", "Amber"],
  ["ڤانیلا", "Vanilla"], ["مشک", "Musk"], ["لاڤەندەر", "Lavender"],
  ["گوڵی سوور", "Rose"], ["سەندەڵ", "Sandalwood"], ["هێل", "Cardamom"], ["نارنج", "Neroli"],
];

const collections = [
  ["men", "شەو", "Night", "acqua", "aventus", "داری سەرو"],
  ["women", "بەهار", "Spring", "miss-dior", "coco", "گوڵی پرتەقاڵ"],
  ["unisex", "هەتاو", "Sun", "philosykos", "baccarat", "چای سەوز"],
  ["oriental", "میر", "Royal", "khamrah", "angels", "زەعفەران"],
  ["oil", "ڕۆنی", "Oil", "attar", "attar", "عوود"],
];

const extraProducts = scents.flatMap(([note, english], i) =>
  collections.map(([category, name, collection, first, second, base], j) => ({
    ...item(i % 2 ? second : first, name + " " + note, collection + " " + english,
      40000 + i * 7500 + j * 3000, category === "oil" ? 12 : i % 2 ? 50 : 100,
      category, "تێکەڵەی " + note + " و " + base + " بە بۆنێکی " + (i % 2 ? "گەرم و شیرین." : "ناسک و فێنک.")),
    id: "sample-" + category + "-" + english.toLowerCase(),
  }))
);

export const sample: Catalog = {
  phone: "9647719776307",
  categories: [
    { id: "men", name: "پیاوانە" },
    { id: "women", name: "ژنانە" },
    { id: "unisex", name: "یونیسێکس" },
    { id: "oriental", name: "ڕۆژهەڵاتی" },
    { id: "oil", name: "ڕۆنی عەتر" },
  ],
  products: [
    item("sauvage", "دیۆر سۆڤاژ", "Dior Sauvage", 125000, 100, "men", "بۆنی تازەی بەرگامۆت و بیبەر لەگەڵ گەرمیی دار."),
    item("coco", "کۆکۆ مادمۆزێل", "Chanel Coco Mademoiselle", 145000, 100, "women", "تێکەڵەیەکی ناسکی پرتەقاڵ و گوڵی سوور و یاسەمین."),
    item("oud-wood", "تۆم فۆرد عوود وود", "Tom Ford Oud Wood", 185000, 50, "unisex", "بۆنی قووڵی عوود، داری سەندەڵ و هێل."),
    item("baccarat", "باکارات ڕوژ 540", "Maison Francis Kurkdjian Baccarat Rouge 540", 210000, 70, "unisex", "زەعفەران و یاسەمین لەگەڵ بۆنی گەرمی عەنبەر."),
    item("libre", "لیبر", "Yves Saint Laurent Libre YSL", 135000, 90, "women", "لاڤەندەر و گوڵی پرتەقاڵ لەگەڵ ڤانیلا."),
    item("aventus", "کرید ئەڤێنتوس", "Creed Aventus", 220000, 100, "men", "بۆنی ئەنەناس و بەرگامۆت لەسەر بنەمای بۆنی دار."),
    item("khamrah", "خەمرە", "Lattafa Khamrah", 45000, 100, "oriental", "بۆنی گەرم و شیرینی دارچین، خورما و ڤانیلا."),
    item("philosykos", "فیلۆسیکۆس", "Diptyque Philosykos", 150000, 75, "unisex", "بۆنی سەوزی گەڵای هەنجیر لەگەڵ شێری هەنجیر و دار."),
    item("attar", "ڕۆنی عوودی مەلەکی", "Royal Oud Attar", 35000, 12, "oil", "ڕۆنی چڕی عوود بە تێکەڵەیەک لە مشک و عەنبەر."),
    item("miss-dior", "میس دیۆر", "Miss Dior", 130000, 100, "women", "بۆنی گوڵی سوور، گوڵی پێئۆنی و مشکی سپی."),
    item("acqua", "ئاکوا دی جیۆ", "Giorgio Armani Acqua di Gio Profondo", 115000, 100, "men", "بۆنی فێنکی دەریا لەگەڵ بەرگامۆت و ڕۆزماری."),
    item("angels", "ئەینجڵز شێر", "Kilian Angels’ Share", 195000, 50, "oriental", "تێکەڵەیەکی گەرم لە دارچین، داربەڕوو و ڤانیلا."),
    ...extraProducts,
  ],
};
