"use client";

import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { displayPhone, internationalNumber, orderUrl, total, type OrderLine } from "./lib/catalog";
import { Dialog, Price, WhatsApp } from "./ui";

export default function Checkout({ lines, phone, change, close }: {
  lines: OrderLine[]; phone: string; change: (id: string, quantity: number) => void; close: () => void;
}) {
  return (
    <Dialog title="سەبەتەی کڕین" onClose={close} drawer>
      {lines.length === 0 ? (
        <div className="empty"><ShoppingBag size={44} /><h3>سەبەتەکەت بەتاڵە</h3>
          <button className="primary" onClick={close}>گەڕانەوە بۆ عەترەکان</button>
        </div>
      ) : (
        <form className="order-form" onSubmit={event => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const text = (key: string) => String(form.get(key) || "");
          const customer = event.currentTarget.elements.namedItem("customerPhone") as HTMLInputElement;
          const number = internationalNumber(customer.value);
          if (!number) {
            customer.setCustomValidity("تکایە ژمارەیەکی دروست بنووسە، وەک 07712345678");
            customer.reportValidity();
            return;
          }
          window.open(orderUrl(phone, lines, text("name"), displayPhone(number), text("address"), text("notes")), "_blank", "noopener,noreferrer");
        }}>
          <div className="order-scroll">
            {lines.map(({product: p, quantity}) => (
              <div key={p.id} className="order-line">
                <Image unoptimized src={p.image} alt="" width={74} height={78}/>
                <div className="line-info">
                  <strong>{p.name}</strong>
                  <small>{p.size} مل</small>
                  <Price value={p.price * quantity}/>
                </div>
                <div className="line-actions">
                  <button type="button" className="remove" aria-label={`سڕینەوەی ${p.name}`} onClick={() => change(p.id, 0)}><Trash2 size={17}/></button>
                  <div className="stepper" dir="ltr">
                    <button type="button" aria-label="کەمکردنەوە" disabled={quantity === 1} onClick={() => change(p.id, quantity - 1)}><Minus size={15}/></button>
                    <b>{quantity}</b>
                    <button type="button" aria-label="زیادکردن" disabled={quantity >= 99} onClick={() => change(p.id, quantity + 1)}><Plus size={15}/></button>
                  </div>
                </div>
              </div>
            ))}
            <button type="button" className="more" onClick={close}><Plus size={17}/>زیادکردنی عەترێکی تر</button>
            <div className="form-fields">
              <label>ناوی تەواو<input name="name" required pattern=".*\S.*" autoComplete="name" placeholder="ناوت بنووسە" maxLength={70}/></label>
              <label>ژمارەی تەلەفۆن
                <input name="customerPhone" type="tel" dir="ltr" required autoComplete="tel"
                  placeholder="07XX XXX XXXX" maxLength={24} onInput={event => event.currentTarget.setCustomValidity("")}/>
              </label>
              <label>ناونیشانی گەیاندن<input name="address" required pattern=".*\S.*" autoComplete="street-address" placeholder="شار، گەڕەک و نزیکترین شوێن" maxLength={200}/></label>
              <label>تێبینی (ئارەزوومەندانە)<textarea name="notes" placeholder="ئەگەر تێبینییەکت هەیە، لێرە بینووسە" maxLength={300} rows={2}/></label>
            </div>
          </div>
          <div className="order-end">
            <div><strong>کۆی گشتی</strong><Price value={total(lines)}/></div>
            <button className="primary" type="submit"><WhatsApp/> ناردنی داواکاری بە واتساپ</button>
            <small>پەیامەکە لە واتساپ بۆ <bdi dir="ltr">{displayPhone(phone)}</bdi> ئامادە دەکرێت.</small>
          </div>
        </form>
      )}
    </Dialog>
  );
}
