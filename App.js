// App.js – WebView robusto para Glide
import React, { useRef, useState, useCallback, useEffect } from "react";
import { SafeAreaView, View, Text, ActivityIndicator, BackHandler, Alert, Platform } from "react-native";
import { WebView } from "react-native-webview";
import Constants from "expo-constants";
// import * as Linking from "expo-linking"; // si quieres abrir links externos

export default function App() {
  const webviewRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [canGoBack, setCanGoBack] = useState(false);

  const startUrl =
    Constants.expoConfig?.extra?.GLIDE_URL ||
    Constants.manifest2?.extra?.GLIDE_URL ||
    "https://parcial-moneytrack.glide.page";

  // Timeout de seguridad: si en 15s no carga, deja de mostrar spinner
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), 15000);
    return () => clearTimeout(t);
  }, [loading]);

  // Botón físico atrás (Android)
  const handleAndroidBack = useCallback(() => {
    if (canGoBack && webviewRef.current) {
      webviewRef.current.goBack();
      return true;
    }
    Alert.alert("Salir", "¿Deseas cerrar la app?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Salir", onPress: () => BackHandler.exitApp() },
    ]);
    return true;
  }, [canGoBack]);

  useEffect(() => {
    if (Platform.OS === "android") {
      const sub = BackHandler.addEventListener("hardwareBackPress", handleAndroidBack);
      return () => sub.remove();
    }
  }, [handleAndroidBack]);

  // Si quieres abrir enlaces externos en el navegador del sistema:
  // const onShouldStartLoadWithRequest = useCallback((req) => {
  //   const allowInside = /glide\.page|glideapps?\.io|glideapps?\.com/.test(req.url);
  //   if (allowInside || req.url.startsWith(startUrl)) return true;
  //   Linking.openURL(req.url);
  //   return false;
  // }, [startUrl]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <WebView
        ref={webviewRef}
        source={{ uri: startUrl }}
        onLoadStart={() => { setLoading(true); setError(null); }}
        onLoadEnd={() => setLoading(false)}
        onLoadProgress={({ nativeEvent }) => setProgress(nativeEvent.progress || 0)}
        onNavigationStateChange={(nav) => setCanGoBack(nav.canGoBack)}
        onError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          setError(nativeEvent?.description || "Error cargando contenido");
          setLoading(false);
        }}
        thirdPartyCookiesEnabled
        sharedCookiesEnabled
        cacheEnabled
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="always"
        originWhitelist={["*"]}
        pullToRefreshEnabled
        setSupportMultipleWindows={false}
        startInLoadingState={false}
        // onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
        // Un user-agent 'normal' puede ayudar si algún proxy bloquea:
        userAgent="Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Mobile Safari/537.36"
      />

      {(loading || progress < 1) && !error && (
        <View style={{
          position: "absolute", left: 0, right: 0, top: 0, bottom: 0,
          alignItems: "center", justifyContent: "center", backgroundColor: "#fff"
        }}>
          <ActivityIndicator size="large" />
          <Text style={{ marginTop: 10, color: "#666" }}>
            Cargando… {Math.round((progress || 0) * 100)}%
          </Text>
        </View>
      )}

      {error && (
        <View style={{
          position: "absolute", left: 0, right: 0, top: 0, bottom: 0,
          alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: "#fff"
        }}>
          <Text style={{ fontWeight: "bold", marginBottom: 8 }}>No se pudo cargar la app</Text>
          <Text style={{ textAlign: "center", color: "#444" }}>{error}</Text>
          <Text style={{ marginTop: 8, color: "#888", textAlign: "center" }}>
            Verifica internet/VPN/firewall. También puedes abrir {startUrl} en el navegador.
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

