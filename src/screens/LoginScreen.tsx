// src/screens/LoginScreen.tsx
import React, { useState } from "react";
import { StyleSheet, KeyboardAvoidingView, Platform, View } from "react-native";
import { Appbar, TextInput, Button, Snackbar } from "react-native-paper";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen({ navigation }: any) {
  const { signIn } = useAuth(); // AuthContext'ten gelir
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [secure, setSecure] = useState(true);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    try {
      if (!username.trim() || !password) {
        setMsg("Kullanıcı adı ve şifre gerekli.");
        return;
      }
      setLoading(true);
      await signIn(username.trim(), password);
      // Yönlendirme artık AppNavigator tarafından otomatik yapılacak.
    } catch (e: any) {
      setMsg(e?.message ?? "Giriş başarısız.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Appbar.Header>
        <Appbar.Content title="MobDev - Giriş" />
      </Appbar.Header>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.form}>
          <TextInput
            label="Kullanıcı Adı"
            value={username}
            onChangeText={setUsername}
            mode="outlined"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
            returnKeyType="next"
            onSubmitEditing={() => {
              // odak şifre alanına geçsin
            }}
          />

          <TextInput
            label="Şifre"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry={secure}
            right={
              <TextInput.Icon
                icon={secure ? "eye-off" : "eye"}
                onPress={() => setSecure((s) => !s)}
              />
            }
            style={styles.input}
            returnKeyType="go"
            onSubmitEditing={handleLogin}
          />

          <Button
            mode="contained"
            style={styles.btn}
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
          >
            Giriş Yap
          </Button>

          <Button
            mode="outlined"
            style={styles.btn}
            onPress={() => navigation.navigate("Register")}
            disabled={loading}
          >
            Kayıt Ol
          </Button>
        </View>
      </KeyboardAvoidingView>

      <Snackbar visible={!!msg} onDismiss={() => setMsg("")} duration={2500}>
        {msg}
      </Snackbar>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  form: { padding: 16 },
  input: { marginBottom: 12 },
  btn: { marginTop: 8 },
});
