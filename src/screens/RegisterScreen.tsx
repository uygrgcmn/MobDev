import React, { useState } from "react";
import { StyleSheet, ScrollView } from "react-native";
import { Appbar, TextInput, Button, HelperText, RadioButton, Text, Snackbar } from "react-native-paper";
import { apiFetch } from "../services/api";

export default function RegisterScreen({ navigation }: any) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"Admin" | "Manager" | "Staff">("Staff");
  const [msg, setMsg] = useState("");

  const passErr = password.length > 0 && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,}$/.test(password);

  const handleRegister = async () => {
    try {
      if (!username.trim() || !password) {
        setMsg("Kullanıcı adı ve şifre gerekli.");
        return;
      }
      if (passErr) {
        setMsg("Şifre politikası: 12+ karakter, büyük/küçük, rakam, özel.");
        return;
      }
      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({ username: username.trim(), password, role }),
      });
      setMsg("Kayıt başarılı. Giriş ekranına yönlendiriliyorsunuz…");
      setTimeout(() => navigation.navigate("Login"), 600);
    } catch (e: any) {
      setMsg(e?.message ?? "Kayıt sırasında hata oluştu.");
    }
  };

  return (
    <>
      <Appbar.Header><Appbar.BackAction onPress={() => navigation.goBack()} /><Appbar.Content title="Kayıt Ol" /></Appbar.Header>
      <ScrollView style={styles.container}>
        <TextInput label="Kullanıcı Adı" value={username} onChangeText={setUsername} mode="outlined" style={styles.input} />
        <TextInput label="Şifre" value={password} onChangeText={setPassword} secureTextEntry mode="outlined" style={styles.input} />
        <HelperText type="error" visible={passErr}>Zayıf şifre.</HelperText>
        <Text variant="titleMedium" style={{ marginTop: 8 }}>Rol</Text>
        <RadioButton.Group onValueChange={(v) => setRole(v as any)} value={role}>
          <RadioButton.Item label="Admin" value="Admin" />
          <RadioButton.Item label="Manager" value="Manager" />
          <RadioButton.Item label="Staff" value="Staff" />
        </RadioButton.Group>
        <Button mode="contained" style={styles.button} onPress={handleRegister}>Kayıt Ol</Button>
      </ScrollView>
      <Snackbar visible={!!msg} onDismiss={() => setMsg("")} duration={2200}>{msg}</Snackbar>
    </>
  );
}
const styles = StyleSheet.create({ container: { flex:1, padding:16 }, input:{ marginBottom:12 }, button:{ marginTop:12 }});
