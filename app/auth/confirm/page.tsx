import type { Metadata } from "next";
import { AuthConfirmation } from "./auth-confirmation";

export const metadata: Metadata = { title: "Confirmar email | EFOVI" };

export default async function ConfirmPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const value = (name: string) => Array.isArray(raw[name]) ? raw[name]?.[0] : raw[name];
  return <main className="grid min-h-[70vh] place-items-center bg-[#fbf9ff] px-4 py-14"><AuthConfirmation code={value("code")} tokenHash={value("token_hash")} type={value("type")} queryError={value("error_description") ?? value("error")} errorCode={value("error_code")}/></main>;
}
