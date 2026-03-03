import { useEffect, useState } from "react";
import { Tabs } from "expo-router";
import { onAuthStateChanged, User, signOut } from "firebase/auth";
import { useRouter } from "expo-router";
import { useColorScheme } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { auth } from "../firebase";
import { View, ActivityIndicator, StyleSheet, TouchableOpacity, Text } from "react-native";

function TabLayout() {
  const colorScheme = useColorScheme();

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colorScheme === "dark" ? "#fff" : "#000",
        }}
      >
        <Tabs.Screen
          name="(tabs)/index"
          options={{
            title: "Students",
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="account-group" size={28} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="(tabs)/notice-board"
          options={{
            title: "Notice Board",
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="bell" size={28} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="(tabs)/payments"
          options={{
            title: "Payments",
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="credit-card" size={28} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="(tabs)/materials"
          options={{
            title: "Materials",
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="file-pdf-box" size={28} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="(tabs)/statistics"
          options={{
            title: "Statistics",
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="chart-bar" size={28} color={color} />
            ),
            headerRight: () => (
              <TouchableOpacity onPress={handleLogout} style={{ marginRight: 16 }}>
                <Text style={{ color: "#007AFF", fontSize: 16 }}>Logout</Text>
              </TouchableOpacity>
            ),
          }}
        />
      </Tabs>
    </>
  );
}

export default function RootLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/(auth)/login");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user]);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!user) {
    return null;
  }

  return <TabLayout />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
