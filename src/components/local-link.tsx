"use client";
import Link from "next/link";
import { useLocale } from "@/i18n/provider";
import { localized } from "@/i18n/routing";

type Props = Omit<React.ComponentProps<typeof Link>, "href"> & { href: string };
export default function LocalLink({ href, ...props }: Props) {
  const { locale } = useLocale();
  return <Link prefetch={false} {...props} href={localized(locale, href)}/>;
}
