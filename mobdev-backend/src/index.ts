import express from "express";
import cors from "cors";
import { env } from "./env";
import { register, login, me } from "./auth/auth.controller";
import { authRequired, onlyAdmin } from "./auth/auth.middleware";
import { listProducts, createProduct } from "./modules/products.controller";
import { listSuppliers, createSupplier, deltaSuppliers, bulkUpsertSuppliers } from "./modules/suppliers.controller";
import { listNotifications } from "./modules/notifications.controller";
import { listStockTransactions } from "./modules/stocks.controller";
import { uploadChanges, downloadChanges } from "./modules/sync.controller";
import usersRoutes from "./users/users.routes";

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/users", usersRoutes);

// Auth
app.post("/api/auth/register", register);
app.post("/api/auth/login", login);
app.get("/api/auth/me", authRequired, me); // ⬅️ yeni

// Products
app.get("/api/products", authRequired, listProducts);
app.post("/api/products", authRequired, createProduct);

// Suppliers
app.get("/api/suppliers", authRequired, listSuppliers);
app.post("/api/suppliers", authRequired, createSupplier);
app.get("/api/suppliers/delta", authRequired, deltaSuppliers);
app.post("/api/suppliers/bulkUpsert", authRequired, bulkUpsertSuppliers);

// Notifications
app.get("/api/notifications", authRequired, listNotifications);

// Stock Transactions
app.get("/api/stocks", authRequired, listStockTransactions);

// Sync
app.post("/api/sync/upload", authRequired, uploadChanges);
app.get("/api/sync/download", authRequired, downloadChanges);

// mobdev-backend/src/index.ts
app.get("/api/health", (_, res) => res.json({ ok: true }));


// Admin örneği
app.get("/api/admin/ping", authRequired, onlyAdmin, (req, res) => res.json({ ok: true, data: "pong" }));

// En sona yakın bir yerde (tüm route'ların ardından):
app.use((err: any, _req: any, res: any, _next: any) => {
  console.error("GLOBAL_ERROR:", err);        // ⬅️ console çıktısı
  const msg = err?.message || "Internal Error";
  res.status(500).json({ ok: false, message: msg });
});


app.listen(env.PORT, () => console.log(`API on http://localhost:${env.PORT}`));
