import { Suspense } from "react";
import { io } from "next/cache";
import { signedIn } from "../lib/auth";
import { readCatalog } from "../lib/store";
import Dashboard from "./dashboard";
import "./admin.css";

export const metadata = { title: "بەڕێوەبردن | 24 perfume", robots: { index: false } };

async function Admin() {
  await io();
  const catalog = await signedIn() ? readCatalog() : null;
  return <Dashboard initial={catalog}/>;
}

export default function Page() {
  return <Suspense fallback={<div className="loading">24 perfume</div>}><Admin/></Suspense>;
}
