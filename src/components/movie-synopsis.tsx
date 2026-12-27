"use client";
import { useLocale } from "@/i18n/provider";

import { useEffect, useState } from "react";

// Only use an already installed browser model. Never fetch a model or send text in the background.
type LocalTranslator = {
  availability(options: { sourceLanguage: string; targetLanguage: string }): Promise<string>;
  create(options: { sourceLanguage: string; targetLanguage: string }): Promise<{
    translate(text: string): Promise<string>; destroy(): void;
  }>;
};

export default function MovieSynopsis({ slug, english, mongolian, inline }: {
  slug: string; english: string | null; mongolian: string | null; inline: boolean;
}) {
  const { t, locale } = useLocale();
  const [translation, setTranslation] = useState(mongolian);
  const [showMn, setShowMn] = useState(!english && Boolean(mongolian));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const googleUrl = english ? `https://translate.google.com/?${new URLSearchParams({ sl: "en", tl: locale === "en" ? "mn" : locale, text: english, op: "translate" })}` : "";

  const local = locale === "mn" || locale === "en";
  const [automatic, setAutomatic] = useState("");
  useEffect(() => {
    const engine = (window as Window & { Translator?: LocalTranslator }).Translator;
    if (!engine || locale === "en" || !english || mongolian && locale === "mn") return;
    const options = { sourceLanguage: "en", targetLanguage: locale };
    let cancelled = false;
    async function run(api: LocalTranslator, text: string) {
      if (await api.availability(options) !== "available" || cancelled) return;
      const model = await api.create(options);
      try {
        if (cancelled) return;
        const result = await model.translate(text);
        if (!cancelled && result.trim()) setAutomatic(result);
      } finally { model.destroy(); }
    }
    void run(engine, english).catch(() => {});
    return () => { cancelled = true; };
  }, [english, locale, mongolian]);
  if (automatic) return <section className="mt-5" aria-label={t("Киноны тайлбар")}>
    <p lang={locale} className="max-w-3xl whitespace-pre-line text-sm leading-7 text-white/80">{automatic}</p>
    <button className="mt-3 text-xs font-bold text-white/70 underline" onClick={() => setAutomatic("")}>
      {t("Автомат орчуулга")} · {t("Англи эх")}
    </button>
  </section>;
  async function showTranslation() {
    if (translation) { setShowMn(true); return; }
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/movies/${encodeURIComponent(slug)}/translate`, { method: "POST" });
      const result = await response.json();
      if (!response.ok || typeof result.translation !== "string") throw new Error("Unavailable");
      setTranslation(result.translation);
      setShowMn(true);
    } catch {
      setError("Сайт дотор түр орчуулж чадсангүй.");
    } finally { setBusy(false); }
  }

  return <section className="mt-5" aria-label={t("Киноны тайлбар")}>
    <p lang={(showMn && local || !english) ? "mn" : "en"} className="max-w-3xl whitespace-pre-line text-sm leading-7 text-white/80">
      {((showMn && local || !english) ? translation : english) || t("Киноны тайлбар одоогоор алга.")}
    </p>
    {english && <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-bold">
      {local && (showMn ? <button type="button" onClick={() => setShowMn(false)} className="rounded-md border border-white/20 px-3 py-2">{t("Англи эх")}</button> :
        inline || translation ? <button type="button" onClick={showTranslation} disabled={busy} className="rounded-md border border-white/20 px-3 py-2 disabled:opacity-50">{busy ? t("Орчуулж байна…") : t("Монгол руу орчуулах")}</button> : null)}
      {(!local || (!showMn && (!inline && !translation || error))) && <a className="rounded-md border border-white/20 px-3 py-2"
        href={googleUrl} target="_blank" rel="noopener noreferrer">{t("Google Translate-ээр орчуулах ↗")}</a>}
      {error && <span role="status" className="text-white/65">{t(error)}</span>}
    </div>}
  </section>;
}
