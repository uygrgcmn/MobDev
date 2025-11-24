import { Response } from "express";
import { prisma } from "../db";
import { AuthedReq } from "../auth/auth.middleware";

/** Mobilin upload ettiği değişiklikleri uygula */
export async function uploadChanges(req: AuthedReq, res: Response) {
  const uid = req.user!.id;
  const changes = req.body as any[];

  for (const item of changes) {
    await prisma.product.upsert({
      where: { sku: item.sku },
      update: { ...item, ownerUserId: uid },
      create: { ...item, ownerUserId: uid },
    });
  }
  res.json({ ok:true });
}

/** Sunucudaki değişiklikleri indir (since paramı varsa ona göre) */
export async function downloadChanges(req: AuthedReq, res: Response) {
  const uid = req.user!.id;
  const since = req.query.since ? new Date(String(req.query.since)) : null;
  const data = await prisma.product.findMany({
    where: { ownerUserId: uid, ...(since ? { updatedAt: { gt: since } } : {}) },
  });
  res.json({ ok:true, data });
}
