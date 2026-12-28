"use client";
import { useLocale } from "@/i18n/provider";

import { useRef, useState } from "react";
import { Coffee, Copy, X } from "lucide-react";

const account = "640005005171694698";

const wallet = "0x5A85cc0154b4Cf7D4fa2668F09dc07a55e41c8E0";
const walletLabels = {
  mn: ["Зөвхөн BNB Smart Chain сүлжээгээр илгээнэ үү.", "Хаяг хуулах", "Хэтэвчийн хаягийг хууллаа.", "Хаягийг сонгож хуулна уу."],
  en: ["Send only via BNB Smart Chain.", "Copy address", "Wallet address copied.", "Select and copy the address."],
  ru: ["Отправляйте только через BNB Smart Chain.", "Скопировать адрес", "Адрес кошелька скопирован.", "Выделите и скопируйте адрес."],
  zh: ["请仅通过 BNB Smart Chain 转账。", "复制地址", "钱包地址已复制。", "请选择并复制地址。"],
  ko: ["BNB Smart Chain 네트워크로만 보내세요.", "주소 복사", "지갑 주소가 복사되었습니다.", "주소를 선택하고 복사하세요."]
};

export default function CoffeeButton() {
  const { t, locale } = useLocale();
  const [notice, copyLabel, copied, failed] = walletLabels[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState("");

  async function copyAccount(crypto: boolean) {
    try {
      await navigator.clipboard.writeText(crypto ? wallet : account);
      setMessage(crypto ? copied : t("Дансны дугаарыг хууллаа."));
    } catch {
      setMessage(crypto ? failed : t("Дансны дугаарыг сонгож хуулна уу."));
    }
  }

  return <>
    <button type="button" aria-label={t("Кофе авч өгөх")} aria-haspopup="dialog" onClick={() => { setMessage(""); dialog.current?.showModal(); }}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#e50914] px-2.5 py-1.5 text-xs font-extrabold text-white shadow-[0_2px_14px_#e509144d] hover:bg-[#bc0810] focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3.5 sm:py-2">
      <Coffee size={15} aria-hidden="true"/> <span className="hidden min-[400px]:inline">{t("Кофе авч өгөх")}</span>
    </button>
    <dialog ref={dialog} aria-labelledby="coffee-heading" className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-white/20 bg-[#16161d] p-6 text-white shadow-2xl backdrop:bg-black/75">
      <div className="flex items-center justify-between gap-4">
        <h2 id="coffee-heading" className="flex items-center gap-2 text-lg font-extrabold">
          <Coffee size={20} className="text-red-400" aria-hidden="true"/> {t("Кофе авч өгөх")}
        </h2>
        <form method="dialog"><button aria-label={t("Хаах")} className="rounded-full p-2 hover:bg-white/10"><X size={18}/></button></form>
      </div>
      <dl className="mt-5 rounded-xl border border-white/10 bg-black/20 p-4">
        <dt className="text-sm text-white/65">{t("ХААН Банк")}</dt>
        <dd className="mt-1 select-all break-all font-extrabold tabular-nums">{account}</dd>
      </dl>
      <button type="button" onClick={() => copyAccount(false)} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-bold hover:bg-white/20"><Copy size={15} aria-hidden="true"/> {t("Данс хуулах")}</button>
      <section aria-labelledby="coffee-wallet" className="mt-5 rounded-xl border border-amber-300/25 bg-amber-300/5 p-4">
        <h3 id="coffee-wallet" className="font-bold text-amber-300">BNB · USDT (BEP-20)</h3>
        <p className="mt-1 text-sm">{notice}</p>
        <code dir="ltr" className="mt-3 block select-all break-all rounded-lg bg-black/30 p-2 text-sm">{wallet}</code>
        <button type="button" onClick={() => copyAccount(true)} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-amber-300 px-3 py-2 text-sm font-bold text-black hover:bg-amber-200">
          <Copy size={15} aria-hidden="true"/> {copyLabel}
        </button>
      </section>
      <p className="mt-2 min-h-4 text-xs text-white/70" role="status">{message}</p>
    </dialog>
  </>;
}
