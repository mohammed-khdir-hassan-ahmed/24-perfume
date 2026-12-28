"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDownUp, ArrowUp, ChevronDown, Droplets, Flame, Heart, LayoutGrid, LockKeyhole,
  Clock, MapPin, Mars, Phone, SearchX, ShoppingBag, Sparkles, Venus, VenusAndMars, type LucideIcon,
} from "lucide-react";
import { displayPhone, matches, type Catalog, type Product } from "./lib/catalog";
import { Brand, Dialog, Price, SearchBox, WhatsApp } from "./ui";
import Checkout from "./checkout";

const icons: Record<string, LucideIcon> = {
  all: LayoutGrid, men: Mars, women: Venus, unisex: VenusAndMars, oriental: Flame, oil: Droplets,
};

function useSaved<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const load = () => {
      try {
        const stored = localStorage.getItem(key);
        if (stored) {
          const data = JSON.parse(stored);
          setValue(previous => data && typeof data === "object" && Array.isArray(previous) === Array.isArray(data) ? data : previous);
        }
      } catch { /* Storage may be blocked in private browsing. */ }
      setReady(true);
    };
    const frame = requestAnimationFrame(load);
    return () => cancelAnimationFrame(frame);
  }, [key]);
  useEffect(() => {
    if (ready) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Keep in-memory changes. */ }
    }
  }, [key, ready, value]);
  return [value, setValue] as const;
}

function useCardReveal() {
  const observer = useRef<IntersectionObserver | null>(null);
  return useCallback((card: HTMLElement | null) => {
    if (!card || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    observer.current ??= new IntersectionObserver((entries, watcher) => {
      let position = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        watcher.unobserve(entry.target);
        const item = entry.target as HTMLElement;
        item.style.setProperty("--reveal-delay", `${Math.min(position++, 5) * 65}ms`);
        item.classList.add("revealed");
      }
    });
    const watcher = observer.current;
    watcher.observe(card);
    return () => watcher.unobserve(card);
  }, []);
}

function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    function update() { setVisible(window.scrollY > 320); }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return visible && (
    <button className="to-top" aria-label="گەڕانەوە بۆ سەرەوە" onClick={() => window.scrollTo({
      top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    })}><ArrowUp /></button>
  );
}

function flyToCart(button: HTMLButtonElement, basket: HTMLButtonElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const photo = button.closest("article, .details")?.querySelector("img");
  if (!photo) return;
  const start = button.getBoundingClientRect();
  const end = basket.getBoundingClientRect();
  const x = start.left + start.width / 2;
  const y = start.top + start.height / 2;
  const dx = end.left + end.width / 2 - x;
  const dy = end.top + end.height / 2 - y;
  const copy = photo.cloneNode() as HTMLImageElement;
  copy.alt = "";
  copy.loading = "eager";
  copy.className = "cart-flight";
  copy.style.left = `${x - 32}px`;
  copy.style.top = `${y - 32}px`;
  document.body.append(copy);
  const flight = copy.animate([
    { transform: "scale(.45)", opacity: 0 },
    { transform: `translate(${dx * .18}px, ${dy * .42 - 32}px) scale(1.1) rotate(-10deg)`, opacity: 1, offset: .35 },
    { transform: `translate(${dx}px, ${dy}px) scale(.18)`, opacity: .7 },
  ], { duration: 640, easing: "cubic-bezier(.3,.05,.4,1)" });
  flight.oncancel = () => copy.remove();
  flight.onfinish = () => {
    copy.remove();
    basket.animate([{ scale: "1" }, { scale: "1.12" }, { scale: "1" }], 280);
  };
}

type Panel = "cart" | "contact" | Product | null;
const all = { id: "all", name: "هەموو" };
const sorts = ["ڕیزبەندی", "هەرزانترین", "گرانترین", "بەپێی ناو"];

export default function Shop({ catalog }: { catalog: Catalog }) {
  const { phone, categories, products } = catalog;
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(0);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useSaved<string[]>("per-hama-favorites", []);
  const [cart, setCart] = useSaved<Record<string, number>>("per-hama-cart", {});
  const [panel, setPanel] = useState<Panel>(null);
  const basket = useRef<HTMLButtonElement>(null);
  const revealCard = useCardReveal();

  function toggleHeart(id: string) {
    setFavorites(list => list.includes(id) ? list.filter(value => value !== id) : [...list, id]);
  }

  function change(id: string, quantity: number) {
    setCart(current => {
      const next = { ...current };
      if (quantity) next[id] = Math.min(99, quantity);
      else delete next[id];
      return next;
    });
  }

  function add(id: string, button: HTMLButtonElement) {
    if (cart[id] >= 99) return;
    if (basket.current) flyToCart(button, basket.current);
    change(id, (cart[id] || 0) + 1);
    setPanel(null);
  }

  function reset() {
    setCategory("all");
    setQuery("");
    setFavoritesOnly(false);
  }

  const lines = products.filter(p => Number.isInteger(cart[p.id]) && cart[p.id] > 0)
    .map(product => ({ product, quantity: cart[product.id] }));
  const count = lines.reduce((sum, item) => sum + item.quantity, 0);
  const shown = products.filter(p => (category === "all" || category === p.category)
    && (!favoritesOnly || favorites.includes(p.id)) && matches(p, query));
  if (sort === 1) shown.sort((a, b) => a.price - b.price);
  if (sort === 2) shown.sort((a, b) => b.price - a.price);
  if (sort === 3) shown.sort((a, b) => a.name.localeCompare(b.name, "ckb"));
  const label = (id: string) => categories.find(c => c.id === id)?.name;
  const close = () => setPanel(null);

  function favoriteButton(product: Product) {
    const active = favorites.includes(product.id);
    return <button className="round like" aria-label={`${active ? "لابردن لە دڵخوازەکان" : "زیادکردن بۆ دڵخوازەکان"}، ${product.name}`}
      aria-pressed={active} onClick={() => toggleHeart(product.id)}><Heart size={19} fill={active ? "currentColor" : "none"} /></button>;
  }

  return (
    <>
      <header className="navbar">
        <div className="festive" aria-hidden="true"/>
        <div className="wrap nav-content">
          <Brand/>
          <nav className="nav-actions" aria-label="دووکان">
            <button className="contact-link" onClick={() => setPanel("contact")} aria-label="پەیوەندی"><Phone size={19}/><span>پەیوەندی</span></button>
            <span className="divider"/>
            <button className="saved-link" aria-label="دڵخوازەکان" title="دڵخوازەکان" aria-pressed={favoritesOnly}
              onClick={() => {
                reset();
                setFavoritesOnly(!favoritesOnly);
                window.scrollTo({ top: 0 });
              }}>
              <Heart size={23} fill={favoritesOnly ? "currentColor" : "none"}/>
              {favorites.some(id => products.some(p => p.id === id)) && <i/>}
            </button>
            <button ref={basket} className="cart-link" aria-label={`سەبەتەی کڕین، ${count}`} onClick={() => setPanel("cart")}>
              <ShoppingBag size={20}/><span>سەبەتە</span><b aria-live="polite">{count}</b>
            </button>
          </nav>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="hero-art" aria-hidden>
            <div className="hero-bottle">
              <Image src="/perfumes/per-hama.webp" alt="" width={2172} height={724} preload unoptimized/>
              <svg viewBox="0 0 554 185" preserveAspectRatio="none" direction="ltr">
                <g transform="translate(171 96) rotate(16)">
                  <rect x="-37" y="-21" width="74" height="42" fill="#f6e9d7"/>
                  <rect x="-35" y="-19" width="70" height="38" fill="none" stroke="#b89058" strokeWidth=".65"/>
                  <text textAnchor="middle" y="-2" fontFamily="Georgia, serif" fontSize="12" fill="#502a1d">24 perfume</text>
                  <text textAnchor="middle" y="11" fontFamily="serif" fontSize="4.5" letterSpacing="1" fill="#725139">EAU DE PARFUM</text>
                </g>
              </svg>
            </div>
          </div>
          <div className="wrap hero-inner">
            <div className="intro">
              <div className="ornament" aria-hidden><i/><i/><i/></div>
              <h1>عەترەکانی <span dir="ltr">24 perfume</span></h1>
              <p>بۆنێک هەڵبژێرە کە گوزارشت لە تۆ بکات</p>
              <SearchBox value={query} onChange={setQuery}/>
            </div>
          </div>
        </section>
        <section className="wrap menu" aria-label="مینیوی عەترەکان">
          <div className="filters">
            <div className="categories" aria-label="بەشەکان">
              {[all, ...categories].map(c => {
                const Icon = icons[c.id] || Sparkles;
                return <button key={c.id} aria-pressed={c.id === category} onClick={event => {
                  setCategory(c.id);
                  event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
                }}><Icon size={19}/>{c.name}</button>;
              })}
            </div>
            <label className="sort">
              <ArrowDownUp size={18}/><span>{sorts[sort]}</span><ChevronDown size={16}/>
              <select aria-label="ڕیزبەندی" value={sort} onChange={e => setSort(Number(e.target.value))}>
                {sorts.map((value, index) => <option key={value} value={index}>{value}</option>)}
              </select>
            </label>
          </div>
          {favoritesOnly && <div className="favorites-heading"><h2><Heart size={21}/> دڵخوازەکان</h2><button onClick={reset}>هەموو عەترەکان</button></div>}
          {shown.length ? (
            <div className="grid">
              {shown.map((p, index) => (
                <article className="product" key={p.id} ref={revealCard}>
                  <div className="photo">
                    <button className="view" aria-label={`وردەکاریی ${p.name}`} onClick={() => setPanel(p)}>
                      <Image src={p.image} alt={p.name} width={696} height={556} unoptimized loading={index < 4 ? "eager" : "lazy"}/>
                    </button>
                    <span className="category-tag">{label(p.category)}</span>
                    {cart[p.id] > 0 && <span className="ordered" role="status">
                      {cart[p.id].toLocaleString("ar-EG")} دانەت داوا کردووە
                    </span>}
                    {favoriteButton(p)}
                  </div>
                  <div className="card-info">
                    <div className="card-title">
                      <h2><button onClick={() => setPanel(p)}>{p.name}</button></h2>
                      <span dir="ltr">{p.size} ml</span>
                    </div>
                    <div className="card-end">
                      <Price value={p.price}/>
                      <button className="primary buy" onClick={event => add(p.id, event.currentTarget)}><ShoppingBag size={17}/> داواکردن</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : <div className="empty">
            {favoritesOnly ? <Heart size={40}/> : <SearchX size={40}/>}
            <h2>{favoritesOnly && !favorites.length ? "هێشتا هیچ عەترێکت لە دڵخوازەکاندا نییە" : "هیچ عەترێک نەدۆزرایەوە"}</h2>
            <button className="primary" onClick={reset}>هەموو عەترەکان</button>
          </div>}
        </section>
      </main>
      <footer className="wrap footer">
        <span dir="ltr">© 24 perfume</span>
        <a href="/admin"><LockKeyhole size={15}/> بەڕێوەبردن</a>
      </footer>
      <BackToTop/>
      {panel === "contact" && <Dialog title={"پەیوەندی بە \u206624 perfume\u2069"} onClose={close}>
        <div className="contact-panel">
          <div className="store-info">
            <a dir="ltr" href={`tel:+${phone}`}><Phone size={18}/>{displayPhone(phone)}</a>
            <p><MapPin size={17}/> قەڵادزێ، بەرامبەر پارکی شار</p>
            <p><Clock size={17}/> لە ٨ی بەیانی تا ١٠ی شەو</p>
          </div>
          <div className="socials">
            <a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer">
              <span className="whatsapp"><WhatsApp/></span>واتساپ
              <small dir="ltr">{displayPhone(phone)}</small>
            </a>
            <a href="https://www.instagram.com/hamasha027?avpt=Y2VpcXliOHVzOGx2&amp;utm_source=qr" target="_blank" rel="noreferrer">
              <span className="instagram">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/>
                  <circle cx="17.4" cy="6.7" r="1.2" fill="currentColor" stroke="none"/>
                </svg>
              </span>ئینستاگرام<small dir="ltr">@hamasha027</small>
            </a>
            <a href="https://www.snapchat.com/add/hama_sha05" target="_blank" rel="noreferrer">
              <span className="snapchat">
                <svg viewBox="0 0 24 24" fill="white" stroke="#171717" strokeWidth="1.4" strokeLinejoin="round" aria-hidden>
                  <path d="M12 2C7.4 2 6 5.6 6.5 10L4 9.3q-2 1 1.8 3Q5 15 1.6 16.5q0 1 3.1 1.5l.6 1.6C9 19 9 22 12 22s3-3 6.7-2.4l.6-1.6q3.1-.5 3.1-1.5Q19 15 18.2 12.3q3.8-2 1.8-3l-2.5.7C18 5.6 16.6 2 12 2Z"/>
                </svg>
              </span>سناپچات<small dir="ltr">@hama_sha05</small>
            </a>
            <a href="https://www.facebook.com/share/1ASeXrSUbg/?mibextid=wwXIfr" target="_blank" rel="noreferrer">
              <span className="facebook">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M14 23V13h3.5l.6-4H14V6.8c0-1.2.4-2 2.2-2H18V1.3A24 24 0 0 0 15 1c-3.3 0-5.3 2-5.3 5.5V9H6v4h3.7v10Z"/>
                </svg>
              </span>فەیسبووک<small dir="ltr">24 perfume</small>
            </a>
          </div>
        </div>
      </Dialog>}
      {panel && typeof panel === "object" && <Dialog title="وردەکاریی عەتر" onClose={close}>
        <div className="details">
          <div className="photo"><Image src={panel.image} alt={panel.name} width={696} height={556} unoptimized/>{favoriteButton(panel)}</div>
          <h2>{panel.name}</h2>
          {panel.english && <p className="latin" dir="ltr">{panel.english}</p>}
          <small>{label(panel.category)} · {panel.size} مل</small>
          <p>{panel.description}</p>
          <div className="card-end"><Price value={panel.price}/><button className="primary" onClick={event => add(panel.id, event.currentTarget)}><ShoppingBag size={18}/> داواکردن</button></div>
        </div>
      </Dialog>}
      {panel === "cart" && <Checkout lines={lines} phone={phone} change={change} close={close}/>}
    </>
  );
}
