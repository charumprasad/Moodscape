import { NextResponse } from "next/server";
import { deleteGratitude } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  deleteGratitude(id);
  return NextResponse.json({ ok: true });
}
