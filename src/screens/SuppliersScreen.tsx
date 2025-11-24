import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import {
  Appbar, Card, Text, Button, Dialog, Portal, TextInput, Snackbar, IconButton
} from "react-native-paper";

import { useAuth } from "../context/AuthContext";
import { addSupplier, deleteSupplier, listSuppliers } from "../repositories/supplierRepo";
import { ensureSuppliers } from "../db/migrations"; // ⬅️ SÜSLÜ PARANTEZLE

export default function SuppliersScreen({ navigation, route }: any) {
  const { user } = useAuth();
  const pickMode = route.params?.pick === true;
  const targetField = route.params?.targetField || "supplierName";

  const [items, setItems] = useState<any[]>([]);
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");

  const load = async () => {
    await ensureSuppliers(); // tabloyu garantiye al
    const data = await listSuppliers(user!.id);
    setItems(data);
  };

  useEffect(() => {
    const unsub = navigation.addListener("focus", load);
    return unsub;
  }, [navigation, user?.id]);

  const handleAdd = async () => {
    try {
      if (!name.trim()) {
        setMsg("Tedarikçi adı zorunlu.");
        return;
      }
      await ensureSuppliers();
      await addSupplier(
        { name: name.trim(), phone, email, address, note },
        user!.id
      );
      setVisible(false);
      setName(""); setPhone(""); setEmail(""); setAddress(""); setNote("");
      await load();
      setMsg("Tedarikçi eklendi.");
    } catch (e: any) {
      setMsg(e?.message ?? "Kayıt sırasında hata oluştu.");
    }
  };

  const handleDelete = async (id: number) => {
    await deleteSupplier(id, user!.id);
    await load();
    setMsg("Tedarikçi silindi.");
  };

  const handlePick = (supplierName: string) => {
    if (pickMode) {
      navigation.navigate("AddProduct", { [targetField]: supplierName });
    }
  };

  const EmptyState = () => (
    <View style={styles.empty}>
      <Text>Henüz tedarikçi yok.</Text>
      <Button style={{ marginTop: 8 }} mode="contained" onPress={() => setVisible(true)}>
        Tedarikçi Ekle
      </Button>
    </View>
  );

  return (
    <>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={pickMode ? "Tedarikçi Seç" : "Tedarikçiler"} />
        {/* Pick mode'da da + açık kalsın */}
        <Appbar.Action icon="plus" onPress={() => setVisible(true)} />
      </Appbar.Header>

      <FlatList
        style={styles.list}
        data={items}
        keyExtractor={(it) => String(it.id)}
        ListEmptyComponent={<EmptyState />}
        renderItem={({ item }) => (
          <Card style={styles.card} onPress={() => handlePick(item.name)}>
            <Card.Content>
              <View style={styles.row}>
                <Text variant="titleMedium">{item.name}</Text>
                {!pickMode && (
                  <IconButton icon="delete" onPress={() => handleDelete(item.id)} />
                )}
              </View>
              {item.phone ? <Text>Tel: {item.phone}</Text> : null}
              {item.email ? <Text>E-posta: {item.email}</Text> : null}
              {item.address ? <Text>Adres: {item.address}</Text> : null}
              {item.note ? <Text>Not: {item.note}</Text> : null}
            </Card.Content>
          </Card>
        )}
      />

      {/* Add Dialog */}
      <Portal>
        <Dialog visible={visible} onDismiss={() => setVisible(false)}>
          <Dialog.Title>Yeni Tedarikçi</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Ad *" value={name} onChangeText={setName} mode="outlined" style={styles.input} />
            <TextInput label="Telefon" value={phone} onChangeText={setPhone} mode="outlined" style={styles.input} keyboardType="phone-pad" />
            <TextInput label="E-posta" value={email} onChangeText={setEmail} mode="outlined" style={styles.input} keyboardType="email-address" />
            <TextInput label="Adres" value={address} onChangeText={setAddress} mode="outlined" style={styles.input} />
            <TextInput label="Not" value={note} onChangeText={setNote} mode="outlined" style={styles.input} />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setVisible(false)}>İptal</Button>
            <Button onPress={handleAdd}>Kaydet</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar visible={!!msg} onDismiss={() => setMsg("")} duration={2200}>
        {msg}
      </Snackbar>
    </>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: "#f5f5f5", padding: 12 },
  card: { marginBottom: 10 },
  input: { marginBottom: 10 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  empty: { padding: 24, alignItems: "center" },
});
