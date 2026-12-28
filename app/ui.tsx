"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { formatPrice } from "./lib/catalog";

export function Brand() {
  return (
    <Link className="brand" href="/" prefetch={false} aria-label="24 perfume، سەرەکی">
      <svg className="emblem" width="46" height="52" viewBox="0 0 52 58" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
        <path d="M17 4h18l-2 7H19zM21 11v5m10-5v5M16 16h20l10 9v22l-7 6H13l-7-6V25z"/>
        <path d="M16 16l-5 11v18l5 8m20-37 5 11v18l-5 8M6 25l5 2m30 0 5-2M6 47l5-2m30 0 5 2" strokeWidth="1.2"/>
        <path d="M26 46c-11-9-7-16 0-24 7 8 11 15 0 24Zm0 0c-8 0-11-5-12-13 4 1 10 4 12 13Zm0 0c8 0 11-5 12-13-4 1-10 4-12 13Z" strokeWidth="1.5"/>
        <path d="M20 2h12M14 13h24" strokeLinecap="round"/>
      </svg>
      <span dir="ltr">24 perfume</span>
    </Link>
  );
}

export function Price({ value }: { value: number }) {
  return <span className="price"><bdi dir="ltr">{formatPrice(value)}</bdi> <span>دینار</span></span>;
}

export function SearchBox({ value, onChange, placeholder = "بەدوای عەترە دڵخوازەکەتدا بگەڕێ..." }: {
  value: string; onChange: (next: string) => void; placeholder?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="search-box">
      <Search size={22} aria-hidden />
      <input type="search" ref={input} value={value} aria-label="گەڕان" placeholder={placeholder}
        onChange={e => onChange(e.target.value)} maxLength={100} />
      {value && <button type="button" aria-label="سڕینەوەی گەڕان" onClick={() => { onChange(""); input.current?.focus(); }}>
        <X size={19} />
      </button>}
    </div>
  );
}

export function Dialog({ title, children, onClose, drawer = false }: {
  title: string; children: ReactNode; onClose: () => void; drawer?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog ref={ref} aria-label={title} className={drawer ? "drawer" : "popup"} onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="dialog-body">
        <header className="dialog-title"><h2>{title}</h2>
          <button type="button" className="round" aria-label="داخستن" onClick={onClose}><X size={20}/></button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export function WhatsApp() {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden>
    <path fillRule="evenodd" d="M12 1a10.8 10.8 0 0 0-9.4 16.14L1 23l6.02-1.57A10.83 10.83 0 1 0 12 1Zm0 1.85a9 9 0 1 1-4.74 16.65l-3.6.94.97-3.52A9 9 0 0 1 12 2.85Z"/>
    <path d="M8.1 6.6c-.35 0-1.7.77-1.7 2.78 0 1.52.98 3.12 2.6 4.82 1.94 2.07 4.42 3.17 6.05 3.17 1.28 0 2.65-1 2.7-2.31 0-.45.07-.6-.43-.86l-2.28-1.09c-.35-.16-.56-.18-.78.14l-.94 1.12c-.18.21-.35.26-.7.08-1.58-.76-2.68-1.78-3.33-2.94-.14-.24-.14-.45.07-.66.58-.6 1.02-1.1.83-1.58L9.17 6.95c-.17-.41-.57-.35-1.07-.35Z"/>
  </svg>;
}
