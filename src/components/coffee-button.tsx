"use client";
import { useLocale } from "@/i18n/provider";

import { useRef, useState } from "react";
import { Copy, X } from "lucide-react";

const account = "640005005171694698";

const addresses = ["0x5A85cc0154b4Cf7D4fa2668F09dc07a55e41c8E0","656pAYgH3F54obUgzeUjor6zeTKjT6JLMC4g3ubJG7mb","TZCRKgDE9hCahio9GDegH4vrng1HrHR6u1"];
const qrRows = [["111111101011010011010011101111111","100000101100110000100111001000001","101110100110100001010111001011101","101110101000101110001110001011101","101110100111101001001001001011101","100000100100100001011000101000001","111111101010101010101010101111111","000000001110100001001001000000000","101101110110100011010000001001011","111000000001001010011101001000011","000111110110101011001001001111001","011101001011111010101000101010000","000001110001100000100100100111000","001101001000100011100011110100010","101000100100101111100111010111000","010100010110110010111111011100100","100111101100010110011110101010101","001101011101101111101111001111011","001101101101001101000010001001110","111100011000010000000101101100010","010011111111011000111000000100000","101111011000010100100100100101111","000100111010110010100111001000001","010101010101011010010010010111011","101001100000100111101000111110001","000000001100111101111010100011010","111111101010111010010011101011010","100000101000100010001110100010100","101110100110100001001001111110101","101110101010000001111001010101011","101110101100101000110010111101100","100000100010011111010010111001001","111111101001011110100000000001100"],["111111100001010111010111001111111","100000100101011110101001101000001","101110100101110000111110001011101","101110100011011111101110001011101","101110100110011000111000101011101","100000101001000111010000001000001","111111101010101010101010101111111","000000000100100111000110000000000","100101101001001000100001110100000","011101000011010111101110110000010","011011110101011000111000111111101","000010010011010000101110110000001","101110111000001110111010111001010","001010001000111101101100100011011","010001101111100110010001001110000","011001000000100011001111110001011","101100110110100101001111011011001","100001001010010011100001000001011","110010101000110001000100000110011","101001000111111010001011101100000","000001111100100101001001110100011","011001000001101100010100110000001","110001101001000011110110011110111","010101011111000100011111100101011","101001100111000011000100111110010","000000001110100101001100100011000","111111100000100011101010101011110","100000101101001111111111100010011","101110100000111000111000111110110","101110101000001110110010101001010","101110100010110110011111101111001","100000100001011001111110110011000","111111101101111101010101111010010"],["111111101011001011001101001111111","100000100001100001011110101000001","101110100100110010000011001011101","101110101100001101111100101011101","101110101011101000111100101011101","100000101110011010010000001000001","111111101010101010101010101111111","000000001011000111000101000000000","100010111000110011011110111111001","011010010010010110010001011100000","111110100100100111001111111111100","111011010010101111111101001010010","000001100011011100111000100100101","000010010011010010010110011000101","101110100001110010110000010010010","011010001001100001011100110111000","010100110011100101001101111000101","011110010011100011000111000100100","101010100010000100101001100000110","011111001100100110001010010010001","101010101110011010010010011001101","100010001000000000111100101111001","001001110101010100001111101101110","001001001011101111000101010000101","110101100001100011011010111110111","000000001010000100100000100010100","111111101011111101000111101011100","100000100010001001101100100010001","101110101001100000111000111110111","101110100100000011010010101010110","101110100111001010110001101010000","100000100110110001011101011001000","111111101111011101001011010011101"]];
const networks = [
  { name: "BNB Smart Chain", label: "BNB · USDT (BEP-20)", id: 0 },
  { name: "Solana", label: "SOL", id: 1 },
  { name: "Ethereum", label: "ETH", id: 0 },
  { name: "TRON", label: "TRX · USDT (TRC-20)", id: 2 }
];
const supportTitle = "Support the Project ❤️";
const support = {
  en: "If you believe in a free and ad-free internet, you can support this project through the following cryptocurrency wallets.",
  mn: "Үнэгүй, зар сурталчилгаагүй интернэтийг дэмждэг бол дараах крипто хэтэвчээр төсөлд хандив өгч болно.",
  ru: "Если вы за бесплатный интернет без рекламы, поддержите проект через один из этих криптокошельков.",
  zh: "如果您支持免费、无广告的互联网，可以通过以下加密货币钱包支持本项目。",
  ko: "광고 없는 무료 인터넷을 지지하신다면 아래 암호화폐 지갑으로 프로젝트를 후원하실 수 있습니다."
};

const walletLabels = {
  mn: ["Зөвхөн BNB Smart Chain сүлжээгээр илгээнэ үү.", "Хаяг хуулах", "Хэтэвчийн хаягийг хууллаа.", "Хаягийг сонгож хуулна уу."],
  en: ["Send only via BNB Smart Chain.", "Copy address", "Wallet address copied.", "Select and copy the address."],
  ru: ["Отправляйте только через BNB Smart Chain.", "Скопировать адрес", "Адрес кошелька скопирован.", "Выделите и скопируйте адрес."],
  zh: ["请仅通过 BNB Smart Chain 转账。", "复制地址", "钱包地址已复制。", "请选择并复制地址。"],
  ko: ["BNB Smart Chain 네트워크로만 보내세요.", "주소 복사", "지갑 주소가 복사되었습니다.", "주소를 선택하고 복사하세요."]
};

export default function SupportProjectButton() {
  const { t, locale } = useLocale();
  const [notice, copyLabel, copied, failed] = walletLabels[locale];
  const [selected, setSelected] = useState(0);
  const network = networks[selected];
  const wallet = addresses[network.id];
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
    <button type="button" aria-haspopup="dialog" aria-label={supportTitle} onClick={() => { setSelected(0); setMessage(""); dialog.current?.showModal(); dialog.current?.scrollTo(0, 0); }}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#e50914] min-h-9 px-2.5 py-1.5 text-[10px] min-[400px]:text-xs font-extrabold text-white shadow-[0_2px_14px_#e509144d] hover:bg-[#bc0810] focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3.5 sm:py-2">
      <span aria-hidden="true" className="min-[390px]:hidden">❤️</span>
      <span aria-hidden="true" className="hidden min-[390px]:inline">{supportTitle}</span>
    </button>
    <dialog ref={dialog} aria-labelledby="coffee-heading" className="m-auto max-h-[92dvh] overflow-y-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-white/20 bg-[#16161d] p-6 text-white shadow-2xl backdrop:bg-black/75">
      <div className="flex items-center justify-between gap-4">
        <h2 id="coffee-heading" className="flex items-center gap-2 text-lg font-extrabold">
          {supportTitle}
        </h2>
        <form method="dialog"><button aria-label={t("Хаах")} className="rounded-full p-2 hover:bg-white/10"><X size={18}/></button></form>
      </div>
      <dl className="mt-5 rounded-xl border border-white/10 bg-black/20 p-4">
        <dt className="text-sm text-white/65">{t("ХААН Банк")}</dt>
        <dd className="mt-1 select-all break-all font-extrabold tabular-nums">{account}</dd>
      </dl>
      <button type="button" onClick={() => copyAccount(false)} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-bold hover:bg-white/20"><Copy size={15} aria-hidden="true"/> {t("Данс хуулах")}</button>
      <section aria-labelledby="coffee-wallet" className="mt-5 rounded-xl border border-amber-300/25 bg-amber-300/5 p-4">
        <p className="mb-3 text-sm leading-relaxed text-white/85">{support[locale]}</p>
        <div className="grid grid-cols-2 gap-2">
          {networks.map((item, index) => <button key={item.name} type="button" aria-pressed={index === selected}
            onClick={() => { setSelected(index); setMessage(""); }}
            className="rounded-lg bg-white/10 px-1 py-2 text-xs font-bold aria-pressed:bg-amber-300 aria-pressed:text-black">
            {item.name}<span className="mt-1 block text-[11px] font-medium">{item.label}</span>
          </button>)}
        </div>
        <h3 id="coffee-wallet" className="mt-3 text-center font-bold text-amber-300">{network.label}</h3>
        <p className="mt-1 text-center text-sm">{notice.replace("BNB Smart Chain", network.name)}</p>
        <svg viewBox="0 0 41 41" role="img" aria-label={network.name + " QR"} shapeRendering="crispEdges" className="mx-auto mt-3 w-[164px] max-w-full bg-white">
          <path fill="black" d={qrRows[network.id].map((row,y) => Array.from(row,(bit,x) => bit === "1" ? "M" + (x+4) + " " + (y+4) + "h1v1h-1z" : "").join("")).join("")}/>
        </svg>
        <code dir="ltr" className="mt-3 block select-all break-all rounded-lg bg-black/30 p-2 text-sm">{wallet}</code>
        <button type="button" onClick={() => copyAccount(true)} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-amber-300 px-3 py-2 text-sm font-bold text-black hover:bg-amber-200">
          <Copy size={15} aria-hidden="true"/> {copyLabel}
        </button>
      </section>
      <p className="mt-2 min-h-4 text-xs text-white/70" role="status">{message}</p>
    </dialog>
  </>;
}
