import { runQuery } from "../db/db";
import { addNotification } from "../repositories/notificationsRepo";

// Düşük stok ve SKT kontrolü
export async function checkInventoryAlerts() {
  // Düşük stok
  const lowStockItems = await runQuery<{ sku: string; name: string; quantity: number; minStock: number }>(
    `SELECT sku, name, quantity, minStock FROM products WHERE quantity <= minStock`
  );

  for (const item of lowStockItems) {
    await addNotification(
      item.sku,
      "LOW_STOCK",
      `${item.name} (${item.sku}) stok yetersiz (${item.quantity}/${item.minStock})`
    );
  }

  // SKT yaklaşan (30 gün)
  const expiryItems = await runQuery<{ sku: string; name: string; expiryDate: string }>(
    `SELECT sku, name, expiryDate FROM products WHERE expiryDate IS NOT NULL`
  );

  const now = new Date();
  for (const item of expiryItems) {
    const expiry = new Date(item.expiryDate);
    const diffDays = Math.floor((expiry.getTime() - now.getTime()) / (1000 * 3600 * 24));
    if (diffDays <= 30 && diffDays >= 0) {
      await addNotification(
        item.sku,
        "EXPIRY",
        `${item.name} (${item.sku}) son kullanma tarihi ${item.expiryDate} (${diffDays} gün kaldı)`
      );
    }
  }
}
