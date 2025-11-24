// src/screens/HomeScreen.tsx
import React, { useCallback, useEffect, useState } from "react";
import { View, ScrollView, RefreshControl } from "react-native";
import {
  Appbar, Card, Text, Button, Badge, IconButton, useTheme, Divider,
} from "react-native-paper";
import { useFocusEffect, useRoute } from "@react-navigation/native";
import { runExecute, runQuery } from "../db/db";
import { useAuth } from "../context/AuthContext";
import { useThemeMode } from "../context/ThemeContext";
import { syncAllServer } from "../services/syncService";
import { useAccess } from "../hooks/useAccess";

type CountRow = { c: number | string };
type ValRow = { v: number | string };
type LastSyncRow = { lastSync: string | null };

export default function HomeScreen({ navigation }: any) {
  const theme = useTheme();
  const route = useRoute() as any;
  const { user,signOut: logout } = useAuth();
  const { mode, toggle } = useThemeMode();         // 👈 tema
  const ownerUserId = user?.id ?? 0;
  

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [totalProducts, setTotalProducts] = useState(0);
  const [lowStock, setLowStock] = useState(0);
  const [expiringSoon, setExpiringSoon] = useState(0);
  const [totalValue, setTotalValue] = useState(0);
  const [notifCount, setNotifCount] = useState(0);
  const [lastSync, setLastSync] = useState<string | null>(null);

  const fixOrphans = useCallback(async () => {
    if (!ownerUserId) return;
    await runExecute(`UPDATE products SET ownerUserId = ? WHERE ownerUserId IS NULL`, [ownerUserId]);
    await runExecute(`UPDATE suppliers SET ownerUserId = ? WHERE ownerUserId IS NULL`, [ownerUserId]);
  }, [ownerUserId]);

  const loadDashboard = useCallback(async () => {
    if (!ownerUserId) return;
    setLoading(true);
    try {
      const c1 = await runQuery<CountRow>(`SELECT COUNT(*) as c FROM products WHERE ownerUserId = ?`, [ownerUserId]);
      setTotalProducts(Number(c1[0]?.c ?? 0));
      const c2 = await runQuery<CountRow>(
        `SELECT COUNT(*) as c FROM products WHERE ownerUserId = ? AND quantity < minStock`,
        [ownerUserId]
      );
      setLowStock(Number(c2[0]?.c ?? 0));
      const c3 = await runQuery<CountRow>(
        `SELECT COUNT(*) as c FROM products
         WHERE ownerUserId = ?
           AND expiryDate IS NOT NULL
           AND date(expiryDate) <= date('now','+30 day')`,
        [ownerUserId]
      );
      setExpiringSoon(Number(c3[0]?.c ?? 0));
      const v = await runQuery<ValRow>(
        `SELECT COALESCE(SUM(quantity * unitPrice),0) as v FROM products WHERE ownerUserId = ?`,
        [ownerUserId]
      );
      setTotalValue(Number(v[0]?.v ?? 0));
      const n = await runQuery<CountRow>(
        `SELECT COUNT(*) as c FROM notifications WHERE ownerUserId = ? AND resolved = 0`,
        [ownerUserId]
      );
      setNotifCount(Number(n[0]?.c ?? 0));
      const s = await runQuery<LastSyncRow>(`SELECT lastSync FROM sync_info WHERE id = 1`);
      setLastSync(s[0]?.lastSync ?? null);
    } finally {
      setLoading(false);
    }
  }, [ownerUserId]);

  useFocusEffect(useCallback(() => { (async () => { await fixOrphans(); await loadDashboard(); })(); }, [fixOrphans, loadDashboard]));
  useEffect(() => { if (route?.params?.refresh) { (async () => { await loadDashboard(); })(); } }, [route?.params?.refresh, loadDashboard]);
  const onRefresh = useCallback(async () => { setRefreshing(true); try { await loadDashboard(); } finally { setRefreshing(false); } }, [loadDashboard]);
  const handleSync = useCallback(async () => { if (!ownerUserId) return; setLoading(true); try { await syncAllServer(ownerUserId); await loadDashboard(); } finally { setLoading(false); } }, [ownerUserId, loadDashboard]);

  const prettyLastSync = lastSync ? new Date(lastSync).toLocaleString() : "—";

  return (
    <>
      <Appbar.Header mode="center-aligned" statusBarHeight={6}>
        <Appbar.Content title="MobDev" subtitle={`${user?.username} (${user?.role})`} />
        {/* Tema düğmesi */}
        <IconButton
          icon={mode === "dark" ? "weather-sunny" : "moon-waning-crescent"}
          onPress={toggle}
          accessibilityLabel="Tema değiştir"
        />
        {/* Bildirimler */}
        <View>
          <IconButton icon="bell-outline" onPress={() => navigation.navigate("Notifications")} accessibilityLabel="Bildirimler" />
          {notifCount > 0 && <Badge style={{ position: "absolute", top: 2, right: 2, backgroundColor: theme.colors.error }} size={16}>{notifCount}</Badge>}
        </View>
        <IconButton icon="cloud-sync" onPress={handleSync} disabled={loading} accessibilityLabel="Senkronize Et" />
        <IconButton icon="logout" onPress={logout} accessibilityLabel="Çıkış Yap" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: 16 }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <Card style={{ marginBottom: 12 }}>
          <Card.Content style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text variant="labelLarge">Son Senkron:</Text>
            <Text variant="labelLarge">{prettyLastSync}</Text>
          </Card.Content>
        </Card>

        {/* Metrikler */}
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Card style={{ flex: 1 }}><Card.Title title="Toplam Ürün" /><Card.Content><Text variant="headlineMedium">{totalProducts}</Text></Card.Content></Card>
            <Card style={{ flex: 1 }}><Card.Title title="Düşük Stok" /><Card.Content><Text variant="headlineMedium">{lowStock}</Text></Card.Content></Card>
          </View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Card style={{ flex: 1 }}><Card.Title title="Yaklaşan SKT (30g)" /><Card.Content><Text variant="headlineMedium">{expiringSoon}</Text></Card.Content></Card>
            <Card style={{ flex: 1 }}><Card.Title title="Toplam Değer" /><Card.Content><Text variant="headlineMedium">{totalValue.toFixed(2)} ₺</Text></Card.Content></Card>
          </View>
        </View>

        <Divider style={{ marginVertical: 16 }} />

        {/* Hızlı Aksiyonlar */}
        <View style={{ gap: 10 }}>
          <Button mode="contained" icon="cloud-sync" onPress={handleSync} loading={loading}>Sunucu ile Senkronize Et</Button>
          <Button mode="outlined" icon="barcode-scan" onPress={() => navigation.navigate("Scanner")}>Barkod Okut</Button>
          <Button mode="outlined" icon="view-grid-outline" onPress={() => navigation.navigate("Products")}>Ürünler</Button>
          <Button mode="outlined" icon="plus-box" onPress={() => navigation.navigate("AddProduct")}>Ürün Ekle</Button>
          <Button mode="outlined" icon="truck" onPress={() => navigation.navigate("Suppliers")}>Tedarikçiler</Button>
          <Button mode="outlined" icon="file-chart" onPress={() => navigation.navigate("Reports")}>Raporlar</Button>
        </View>
      </ScrollView>
    </>
  );
}
