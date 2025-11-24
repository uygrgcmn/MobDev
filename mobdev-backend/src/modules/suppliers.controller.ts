import { Response } from "express";
import { prisma } from "../db";
import { AuthedReq } from "../auth/auth.middleware";

export async function listSuppliers(req: AuthedReq, res: Response) {
  const uid = req.user!.id;
  const data = await prisma.supplier.findMany({
    where: { ownerUserId: uid },
    orderBy: { name: "asc" }
  });
  res.json({ ok: true, data });
}

export async function createSupplier(req: AuthedReq, res: Response) {
  const uid = req.user!.id;
  const body = req.body;
  try {
    const data = await prisma.supplier.create({
      data: { ...body, ownerUserId: uid }
    });
    res.json({ ok: true, data });
  } catch (e: any) {
    res.status(400).json({ ok: false, message: e.message });
  }
}

/** Delta: updatedAt > since olanları döndürür (yoksa hepsini) */
export async function deltaSuppliers(req: AuthedReq, res: Response) {
  const uid = req.user!.id;
  const since = req.query.since ? new Date(String(req.query.since)) : null;

  const data = await prisma.supplier.findMany({
    where: {
      ownerUserId: uid,
      ...(since ? { updatedAt: { gt: since } } : {})
    },
    orderBy: { updatedAt: "asc" }
  });

  res.json({ ok: true, data });
}

/** Mobilin gönderdiği listeyi (name+ownerUserId unique) upsert eder */
export async function bulkUpsertSuppliers(req: AuthedReq, res: Response) {
  const uid = req.user!.id;
  const items = (req.body as any[]) ?? [];

  for (const it of items) {
    await prisma.supplier.upsert({
      where: { name_ownerUserId: { name: it.name, ownerUserId: uid } },
      update: {
        phone: it.phone ?? null,
        email: it.email ?? null,
        address: it.address ?? null,
        note: it.note ?? null,
        // updatedAt Prisma tarafından @updatedAt ile otomatik set edilir
      },
      create: {
        name: it.name,
        phone: it.phone ?? null,
        email: it.email ?? null,
        address: it.address ?? null,
        note: it.note ?? null,
        ownerUserId: uid,
      },
    });
  }

  res.json({ ok: true, count: items.length });
}
