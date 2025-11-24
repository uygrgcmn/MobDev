import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../env";

export type AuthedReq = Request & { user?: { id: number; role: "Admin" | "Manager" | "Staff" } };

export function authRequired(req: AuthedReq, res: Response, next: NextFunction) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return res.status(401).json({ ok: false, message: "No token" });

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as any;
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    return res.status(401).json({ ok: false, message: "Invalid token" });
  }
}

export function onlyAdmin(req: AuthedReq, res: Response, next: NextFunction) {
  if (req.user?.role !== "Admin") return res.status(403).json({ ok: false, message: "Forbidden" });
  next();
}