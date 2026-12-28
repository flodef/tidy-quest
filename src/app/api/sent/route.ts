import { NextResponse } from "next/server";
import { getAccount, isKnownAccount } from "@/lib/mail/accounts";
import { listSent } from "@/lib/mail/imap";
import { internalError } from "@/lib/api";

export const dynamic = "force-dynamic";

// GET ?account=x — liste les 30 dernières missives envoyées du compte
// (from/fromEmail portent le DESTINATAIRE — perspective inversée, cf. imap.ts).
export async function GET(req: Request) {
  const account = new URL(req.url).searchParams.get("account") ?? "";
  if (!isKnownAccount(account)) return NextResponse.json({ error: "account required" }, { status: 400 });
  try {
    return NextResponse.json({ items: await listSent(getAccount(account)) });
  } catch (e) {
    return internalError(e, "sent");
  }
}
