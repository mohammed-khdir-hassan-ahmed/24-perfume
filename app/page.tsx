import { Suspense } from "react";
import { io } from "next/cache";
import { readCatalog } from "./lib/store";
import Shop from "./shop";

async function Menu() {
  await io();
  return <Shop catalog={readCatalog()} />;
}

export default function Home() {
  return <Suspense fallback={<div className="loading">24 perfume</div>}><Menu /></Suspense>;
}
