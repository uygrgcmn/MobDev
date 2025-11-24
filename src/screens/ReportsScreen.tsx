import React, { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { Appbar, Button, Snackbar, Text } from "react-native-paper";
import { getInventoryReport, getMovementHistory, getExpirationAlerts, getValuationTotal } from "../services/reportsService";
import { exportToCSV } from "../utils/exportUtils";
import { useAuth } from "../context/AuthContext";

export default function ReportsScreen({ navigation }: any) {
  const [msg, setMsg] = useState("");
  const { user } = useAuth();

  const exportInventory = async () => {
  const rows = await getInventoryReport(user!.id);
  await exportToCSV("inventory_report.csv", ["sku","name","quantity","unitPrice","expiryDate","minStock"], rows);
};

  const exportMovements = async () => {
  const rows = await getMovementHistory(user!.id);
  await exportToCSV("movement_history.csv", ["sku","change","reason","userId","createdAt"], rows);
};

  const exportExpirations = async () => {
  const rows = await getExpirationAlerts(user!.id);
  await exportToCSV("expiration_alerts.csv", ["sku","name","expiryDate"], rows);
};

  const showValuation = async () => {
  const total = await getValuationTotal(user!.id);
  setMsg(`Toplam Stok Değeri: ₺ ${Number(total).toFixed(2)}`);
};

  return (
    <>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Raporlar" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.container}>
        <Text variant="titleMedium" style={{ marginBottom: 10 }}>CSV Dışa Aktarım</Text>

        <Button mode="outlined" style={styles.button} icon="file-export" onPress={exportInventory}>
          Inventory Report (CSV)
        </Button>

        <Button mode="outlined" style={styles.button} icon="file-export" onPress={exportMovements}>
          Movement History (CSV)
        </Button>

        <Button mode="outlined" style={styles.button} icon="file-export" onPress={exportExpirations}>
          Expiration Alerts (CSV)
        </Button>

        <Text variant="titleMedium" style={{ marginVertical: 16 }}>Analiz</Text>

        <Button mode="contained" style={styles.button} icon="cash" onPress={showValuation}>
          Valuation Analysis
        </Button>
      </ScrollView>

      <Snackbar visible={!!msg} onDismiss={() => setMsg("")} duration={2500}>
        {msg}
      </Snackbar>
    </>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  button: { marginVertical: 6 },
});
