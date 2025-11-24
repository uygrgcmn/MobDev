import { Response } from "express";
import { prisma } from "../db";
import { AuthedReq } from "../auth/auth.middleware";

export async function listProducts(req: AuthedReq, res: Response) {
  const uid = req.user!.id;
  const data = await prisma.product.findMany({ where: { ownerUserId: uid }, orderBy: { createdAt: "desc" } });
  res.json({ ok:true, data });
}

export async function createProduct(req: AuthedReq, res: Response) {
  const uid = req.user!.id;
  const body = req.body;
  const data = await prisma.product.create({ data: { ...body, ownerUserId: uid } });
  res.json({ ok:true, data });
}
