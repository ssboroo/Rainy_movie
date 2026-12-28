"use client";

import { Download, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/i18n/provider";

type InstallPrompt = Event & { prompt(): Promise<{ outcome: "accepted" | "dismissed" }> };

const labels = {
  mn: ["KINOMON суулгах", "Хуваалцах цэснээс «Нүүр дэлгэцэд нэмэх»-ийг сонгоно уу.", "Хаах"],
  en: ["Install KINOMON", "Open the Share menu and choose Add to Home Screen.", "Dismiss"],
  ru: ["Установить KINOMON", "Откройте меню «Поделиться» и выберите «На экран Домой».", "Закрыть"],
  zh: ["安装 KINOMON", "打开分享菜单，然后选择「添加到主屏幕」。", "关闭"],
  ko: ["KINOMON 설치", "공유 메뉴에서 ‘홈 화면에 추가’를 선택하세요.", "닫기"],
};

const androidHelp = {
  mn: "Хөтчийн ⋮ цэснээс «Апп суулгах» эсвэл «Нүүр дэлгэцэд нэмэх»-ийг сонгоно уу.",
  en: "Open the browser menu (⋮) and choose Install app or Add to Home screen.",
  ru: "В меню браузера (⋮) выберите «Установить приложение» или «Добавить на главный экран».",
  zh: "打开浏览器菜单（⋮），选择「安装应用」或「添加到主屏幕」。",
  ko: "브라우저 메뉴(⋮)에서 ‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택하세요.",
};

const dismissKey = "kinomon.install.dismissed";

export default function PwaRegister() {
  const { locale } = useLocale();
  const [mode, setMode] = useState<"native" | "ios" | "android" | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const prompt = useRef<InstallPrompt | null>(null);
  const [install, instructions, close] = labels[locale];

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
    }

    const ios = navigator as Navigator & { standalone?: boolean };
    if (ios.standalone || window.matchMedia("(display-mode: standalone)").matches) return;
    try {
      if (sessionStorage.getItem(dismissKey)) return;
    } catch {}

    const mobile = window.matchMedia("(pointer: coarse) and (max-width: 767px)");
    function offerInstall(event: Event) {
      if (!mobile.matches) return;
      event.preventDefault();
      prompt.current = event as InstallPrompt;
      setMode("native");
    }
    function hideAfterInstall() {
      prompt.current = null;
      setMode(null);
    }
    window.addEventListener("beforeinstallprompt", offerInstall);
    window.addEventListener("appinstalled", hideAfterInstall);
    if (mobile.matches) {
      if (/iPhone|iPad|iPod/.test(navigator.userAgent)) setMode("ios");
      else if (/Android/.test(navigator.userAgent)) setMode("android");
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", offerInstall);
      window.removeEventListener("appinstalled", hideAfterInstall);
    };
  }, []);

  function dismiss() {
    prompt.current = null;
    setMode(null);
    try { sessionStorage.setItem(dismissKey, "1"); } catch {}
  }

  async function installApp() {
    if (mode !== "native") {
      setShowHelp(visible => !visible);
      return;
    }
    const request = prompt.current;
    if (!request) return;
    prompt.current = null;
    try { await request.prompt(); } catch {}
    dismiss();
  }

  if (!mode) return null;

  return <aside aria-label={install} className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2 border-b border-white/10 bg-[#111319] px-3 py-2 text-sm md:hidden">
    <button type="button" onClick={installApp}
      aria-expanded={mode !== "native" ? showHelp : undefined}
      aria-controls={mode !== "native" && showHelp ? "kinomon-install-help" : undefined}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#bd0710] px-3 font-bold text-white">
      <Download size={17} aria-hidden="true"/> {install}
    </button>
    <button type="button" onClick={dismiss} aria-label={close} className="ml-auto grid size-11 place-items-center rounded-lg text-white/75 hover:bg-white/10">
      <X size={18} aria-hidden="true"/>
    </button>
    {mode !== "native" && showHelp && <p id="kinomon-install-help" className="w-full pb-1 text-white/85">{mode === "android" ? androidHelp[locale] : instructions}</p>}
  </aside>;
}
