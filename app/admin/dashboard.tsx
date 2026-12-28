"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ImagePlus, Layers, LoaderCircle, LogOut, PenLine, Phone, Plus, Trash2 } from "lucide-react";
import { displayPhone, matches, type Catalog, type Category, type Product } from "../lib/catalog";
import { Brand, Dialog, Price, SearchBox } from "../ui";

type Editor =
  | { type: "product"; item?: Product }
  | { type: "category"; item?: Category }
  | { type: "delete-product" | "delete-category"; item: Product | Category }
  | { type: "phone" };
const titles = {
  product: "زانیاریی عەتر", category: "زانیاریی بەش",
  "delete-category": "سڕینەوەی بەش", "delete-product": "سڕینەوەی عەتر", phone: "ژمارەی واتساپ",
};

function ProductFields({ product, categories }: { product?: Product; categories: Category[] }) {
  const [preview, setPreview] = useState("");
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const source = preview || product?.image;
  return <>
    <label className="upload">
      {source && <Image unoptimized src={source} alt="وێنەی عەتر" width={85} height={80}/>}
      <span><ImagePlus size={22}/>{source ? "گۆڕینی وێنە" : "بارکردنی وێنە"}<small>JPG · PNG · WebP · 8 MB</small></span>
      <input name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!product}
        onChange={event => {
          const image = event.target.files?.[0];
          setPreview(image ? URL.createObjectURL(image) : "");
        }}/>
    </label>
    <label>ناوی عەتر<input name="name" defaultValue={product?.name} maxLength={80} required/></label>
    <label>ناوی ئینگلیزی (ئارەزوومەندانە)<input name="english" dir="ltr" defaultValue={product?.english} maxLength={100}/></label>
    <div className="two-fields">
      <label>نرخ بە دیناری عێراقی<input name="price" dir="ltr" inputMode="numeric" required maxLength={12} defaultValue={product?.price}/></label>
      <label>قەبارە بە مل<input name="size" dir="ltr" inputMode="numeric" required maxLength={4} defaultValue={product?.size || 100}/></label>
    </div>
    <label>بەش<select required name="category" defaultValue={product?.category || categories[0].id}>
      {categories.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}
    </select></label>
    <label>وەسف (ئارەزوومەندانە)<textarea name="description" defaultValue={product?.description} rows={2} maxLength={600}/></label>
  </>;
}

export default function Dashboard({ initial }: { initial: Catalog | null }) {
  const [catalog, setCatalog] = useState(initial);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [editor, setEditor] = useState<Editor | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function open(next: Editor | null) {
    if (!busy) {
      setNotice("");
      setError("");
      setEditor(next);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin", {
        method: "POST", body: form, headers: { "X-Per-Hama": "dashboard" },
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          setCatalog(null);
          setEditor(null);
        }
        setError(data.error);
        return;
      }
      setCatalog(data);
      setEditor(null);
      setCategory("all");
      setQuery("");
      if (editor) setNotice("گۆڕانکارییەکان پاشەکەوت کران.");
    } catch {
      setError("پەیوەندی بە سێرڤەرەوە سەرکەوتوو نەبوو. دووبارە هەوڵ بدەوە.");
    } finally { setBusy(false); }
  }

  const feedback = error && <p className="admin-error" role="alert">{error}</p>;
  const spinner = busy && <LoaderCircle className="spin" size={19}/>;

  if (!catalog) return (
    <main className="login">
      <Brand/>
      <form onSubmit={submit} className="form-fields login-card">
        <input type="hidden" name="action" value="login"/>
        <h1>چوونەژوورەوەی بەڕێوەبەر</h1>
        <label>ناوی بەکارهێنەر<input name="username" dir="ltr" autoComplete="username" required/></label>
        <label>وشەی نهێنی<input name="password" dir="ltr" type="password" autoComplete="current-password" required/></label>
        {feedback}
        <button className="primary" disabled={busy}>{spinner} چوونەژوورەوە</button>
      </form>
      <Link href="/" prefetch={false} className="return-link"><ArrowRight size={18}/> گەڕانەوە بۆ مینیو</Link>
    </main>
  );

  const { products, categories, phone } = catalog;
  const shown = products.filter(p => (category === "all" || category === p.category) && matches(p, query));
  const deleting = editor?.type.startsWith("delete");
  const selection = categories.find(c => c.id === category);

  return (
    <main className="admin wrap">
      <div className="nav-content">
        <Brand/>
        <form onSubmit={submit}>
          <input type="hidden" name="action" value="logout"/>
          <button className="admin-btn" disabled={busy}><LogOut size={18}/>چوونەدەرەوە</button>
        </form>
      </div>
      <div className="admin-title">
        <h1>بەڕێوەبردنی مینیو</h1>
        <Link href="/" prefetch={false} className="return-link"><ArrowRight size={17}/> بینینی مینیو</Link>
      </div>
      <div className="admin-actions">
        <button className="primary" onClick={() => open({ type: "product" })}><Plus size={19}/>زیادکردنی عەتر</button>
        <button className="admin-btn" onClick={() => open({ type: "category" })}><Layers size={18}/>زیادکردنی بەش</button>
        <button className="admin-btn" onClick={() => open({ type: "phone" })}><Phone size={17}/>واتساپ <bdi dir="ltr">{displayPhone(phone)}</bdi></button>
      </div>
      {notice && <p className="admin-success" role="status"><Check size={17}/>{notice}</p>}
      {!editor && feedback}
      <section className="admin-tools">
        <h2>عەترەکان ({shown.length})</h2>
        <SearchBox value={query} onChange={setQuery} placeholder="گەڕان بۆ عەتر..."/>
      </section>
      <div className="admin-filters">
        <div className="categories">
          <button aria-pressed={category === "all"} onClick={() => setCategory("all")}>هەموو</button>
          {categories.map(c => <button key={c.id} aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>{c.name}</button>)}
        </div>
        {selection && <div className="edit-category">
          <button className="admin-btn" onClick={() => open({ type: "category", item: selection })}><PenLine size={16}/>گۆڕینی ناوی بەش</button>
          <button className="admin-btn danger" onClick={() => open({ type: "delete-category", item: selection })}><Trash2 size={16}/>سڕینەوەی بەش</button>
        </div>}
      </div>
      <div className="grid">
        {shown.map(p => <article key={p.id} className="product">
          <div className="photo">
            <Image src={p.image} unoptimized alt={p.name} width={696} height={556}/>
            <span className="category-tag">{categories.find(c => c.id === p.category)?.name}</span>
          </div>
          <div className="card-info">
            <h2>{p.name}</h2>
            <Price value={p.price}/>
            <div className="edit-buttons">
              <button className="admin-btn" onClick={() => open({ type: "product", item: p })}><PenLine size={16}/>دەستکاری</button>
              <button className="admin-btn danger" aria-label={`سڕینەوەی ${p.name}`} onClick={() => open({ type: "delete-product", item: p })}><Trash2 size={17}/></button>
            </div>
          </div>
        </article>)}
      </div>
      {!shown.length && <div className="empty">هیچ عەترێک نییە</div>}
      {editor && <Dialog title={titles[editor.type]} onClose={() => open(null)}>
        <form className="form-fields editor" onSubmit={submit}>
          <input type="hidden" name="action" value={editor.type}/>
          {"item" in editor && editor.item && <input type="hidden" name="id" value={editor.item.id}/>}
          {editor.type === "product" && <ProductFields product={editor.item} categories={categories}/>}
          {editor.type === "category" && <label>ناوی بەش<input name="name" required defaultValue={editor.item?.name} maxLength={36}/></label>}
          {editor.type === "phone" && <label>ژمارەی پەیوەندی و وەرگرتنی داواکاری<input name="phone" type="tel" dir="ltr" required defaultValue={displayPhone(phone)} maxLength={24}/></label>}
          {deleting && "item" in editor && <p>دڵنیایت لە سڕینەوەی «{editor.item?.name}»؟</p>}
          {feedback}
          <div className="two-fields">
            <button className="primary" disabled={busy}>{spinner}{deleting ? "سڕینەوە" : "پاشەکەوتکردن"}</button>
            <button className="admin-btn" type="button" onClick={() => open(null)} disabled={busy}>پاشگەزبوونەوە</button>
          </div>
        </form>
      </Dialog>}
    </main>
  );
}
