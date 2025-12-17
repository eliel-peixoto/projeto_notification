import { useState, useEffect, useRef } from "react";
import { Button, Platform, View, Text, TouchableOpacity } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import * as Clipboard from "expo-clipboard";

// Configuração do comportamento das notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [expoPushToken, setExpoPushToken] = useState("");
  const [notification, setNotification] = useState(null);

  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    // Registrar push token
    registerForPushNotificationsAsync().then((token) => {
      if (token) setExpoPushToken(token);
    });

    // Listener para notificações recebidas enquanto o app está aberto
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notif) => {
        setNotification(notif);
      });

    // Listener para quando usuário interage com a notificação
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log("Usuário clicou na notificação:", response);
      });

    // Cleanup
    return () => {
      if (notificationListener.current)
        Notifications.removeNotificationSubscription(
          notificationListener.current
        );
      if (responseListener.current)
        Notifications.removeNotificationSubscription(
          responseListener.current
        );
    };
  }, []);

  // Copiar token para clipboard
  const copiarToken = async () => {
    if (expoPushToken) {
      await Clipboard.setStringAsync(expoPushToken);
      alert("Token copiado!");
    }
  };

  // Enviar notificação local
  const enviarNotificacaoLocal = async () => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Olá! 👋",
          body: "Essa é uma notificação local!",
        },
        trigger: null
      });
    } catch (e) {
      console.log("Erro ao enviar notificação:", e);
    }
  };

  return (
    <View
      style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}
    >
      <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
        Seu Expo Push Token:
      </Text>

      <Text
        selectable={true}
        style={{
          padding: 12,
          backgroundColor: "#eee",
          borderRadius: 8,
          textAlign: "center",
          marginBottom: 10,
        }}
      >
        {expoPushToken || "Carregando..."}
      </Text>

      <TouchableOpacity
        onPress={copiarToken}
        style={{
          backgroundColor: "#007bff",
          paddingVertical: 12,
          paddingHorizontal: 20,
          borderRadius: 8,
          marginBottom: 20,
        }}
      >
        <Text style={{ color: "#fff", fontSize: 16 }}>Copiar Token</Text>
      </TouchableOpacity>

      <Button title="Enviar notificação local" onPress={enviarNotificacaoLocal} />

      <Text style={{ marginTop: 20 }}>
        Última notificação: {notification ? notification.request.content.body : "Nenhuma ainda"}
      </Text>
    </View>
  );
}

// Função para registrar push token
async function registerForPushNotificationsAsync() {
  let token;

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      alert("Permissão de notificações negada!");
      return;
    }

    // Obter Expo Push Token
    const tokenObj = await Notifications.getExpoPushTokenAsync();
    token = tokenObj.data;
    console.log("TOKEN EXPO OBTIDO:", token);

  } else {
    alert("Você precisa testar em um dispositivo físico!");
  }

  // Configurar canal Android
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  return token;
}

/*

import { useState, useEffect, useRef } from "react";
import { Button, Platform, View, Text } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";

// Configuração do comportamento das notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [expoPushToken, setExpoPushToken] = useState("");
  const [notification, setNotification] = useState(null);

  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    // Registrar push token automaticamente ao abrir o app
    (async () => {
      const token = await registerForPushNotificationsAsync();
      if (token) {
        console.log("🚀 Expo Push Token:", token);
        setExpoPushToken(token);
      }
    })();

    // Listeners (opcional)
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notif) => {
        setNotification(notif);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log("Usuário clicou na notificação:", response);
      });

    return () => {
      if (notificationListener.current)
        Notifications.removeNotificationSubscription(notificationListener.current);
      if (responseListener.current)
        Notifications.removeNotificationSubscription(responseListener.current);
    };
  }, []);

  // Botão de notificação local
  const enviarNotificacaoLocal = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Olá! 👋",
        body: "Essa é uma notificação local!",
      },
      trigger: {
        type: "timeInterval",
        seconds: 1,
        repeats: false,
      },
    });
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
      <Text style={{ marginBottom: 20 }}>
        Expo Push Token: {expoPushToken || "Carregando..."}
      </Text>

      <Button title="Enviar notificação local" onPress={enviarNotificacaoLocal} />

      <Text style={{ marginTop: 20 }}>
        Última notificação: {notification ? notification.request.content.body : "Nenhuma ainda"}
      </Text>
    </View>
  );
}

// Função para registrar push token
async function registerForPushNotificationsAsync() {
  let token;

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      alert("Permissão de notificações negada!");
      return;
    }

    const tokenObj = await Notifications.getExpoPushTokenAsync();
    token = tokenObj.data;
  } else {
    alert("Você precisa testar em um dispositivo físico!");
  }

  // Configurar canal Android
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  return token;
}


*/