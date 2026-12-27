"use client";

import { useEffect, useState } from "react";
import { Bookmark, Check, Trash2 } from "lucide-react";
import Link from "@/components/local-link";
import { useLocale } from "@/i18n/provider";

const key = "kinomon.list.v1";
type Item = { slug: string; title: string };
function read(): Item[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(data)) return data.filter(item => typeof item?.slug === "string" && typeof item.title === "string").slice(0,200);
  } catch {}
  return [];
}

function useList() {
  const [items, setItems] = useState<Item[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const sync = () => setItems(read());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function toggle(item: Item) {
    const latest = read();
    const updated = latest.some(row => row.slug === item.slug)
      ? latest.filter(row => row.slug !== item.slug) : [item,...latest];
    try {
      if (updated.length > 200) throw Error("List full");
      localStorage.setItem(key, JSON.stringify(updated));
      setItems(updated);
      setFailed(false);
    } catch { setFailed(true); }
  }
  return { items, toggle, failed };
}

export function DeviceSave({ slug, title }: Item) {
  const { t } = useLocale();
  const { items, toggle, failed } = useList();
  const saved = items.some(row => row.slug === slug);
  return <div className="mt-5">
    <button aria-pressed={saved} className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/30 px-4 py-2 text-sm font-bold hover:border-red-400"
      onClick={() => toggle({slug,title})}>
      {saved ? <Check size={17}/> : <Bookmark size={17}/>}{t(saved ? "Жагсаалтаас хасах" : "Миний жагсаалтад нэмэх")}
    </button>
    {failed && <p role="alert">{t("Хадгалж чадсангүй.")}</p>}
  </div>;
}

export function DeviceList() {
  const { t } = useLocale();
  const { items, toggle, failed } = useList();
  return <main className="mx-auto min-h-[60vh] max-w-4xl px-5 py-12">
    <h1 className="mb-5 text-3xl font-black">{t("Миний жагсаалт")}</h1>
    <p className="mb-6 text-sm text-white/60">{t("Энэ төхөөрөмж дээр хадгалсан")}</p>
    {failed && <p role="alert">{t("Хадгалж чадсангүй.")}</p>}
    {!items.length && <p>{t("Таны жагсаалт хоосон байна. Киноны дэлгэрэнгүй хуудаснаас нэмээрэй.")}</p>}
    {items.map(item => <div key={item.slug} className="flex items-center justify-between border-b border-white/10 py-3">
      <Link href={"/kino/" + encodeURIComponent(item.slug)} className="font-bold hover:text-red-400">{item.title}</Link>
      <button className="p-3" onClick={() => toggle(item)} aria-label={t("Жагсаалтаас хасах")}><Trash2 size={17}/></button>
    </div>)}
  </main>;
}
