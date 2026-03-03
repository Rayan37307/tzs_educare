import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from "react-native";
import { getPayments, getStudents } from "../../lib/firestore";

interface Stats {
  totalRevenue: number;
  totalStudents: number;
  paidThisMonth: number;
  pending: number;
}

export default function Statistics() {
  const [stats, setStats] = useState<Stats>({
    totalRevenue: 0,
    totalStudents: 0,
    paidThisMonth: 0,
    pending: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const loadStats = useCallback(async () => {
    try {
      const [paymentsData, studentsData] = await Promise.all([
        getPayments(),
        getStudents(),
      ]);

      const paidPayments = paymentsData.filter((p) => p.status === "paid");

      const totalRevenue = paidPayments.reduce((sum, p) => sum + p.amount, 0);

      const paidThisMonth = paidPayments.filter(
        (p) => p.month === currentMonth && p.year === currentYear
      ).length;

      const pending = studentsData.length - paidThisMonth;

      setStats({
        totalRevenue,
        totalStudents: studentsData.length,
        paidThisMonth,
        pending: Math.max(0, pending),
      });
    } catch (error: any) {
      console.error("Load stats error:", error);
      Alert.alert("Error", `Failed to load stats: ${error?.message}`);
    } finally {
      setRefreshing(false);
    }
  }, [currentMonth, currentYear]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const onRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Statistics</Text>
        <Text style={styles.headerSubtitle}>
          {new Date().toLocaleString("default", { month: "long", year: "numeric" })}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Total Revenue Generated</Text>
        <Text style={styles.totalAmount}>
          TZS {stats.totalRevenue.toLocaleString()}
        </Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalStudents}</Text>
          <Text style={styles.statLabel}>Total Students</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.paidThisMonth}</Text>
          <Text style={styles.statLabel}>Paid This Month</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, styles.pendingValue]}>{stats.pending}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  card: {
    backgroundColor: "#007AFF",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  cardLabel: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginBottom: 8,
    textTransform: "uppercase",
  },
  totalAmount: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#fff",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    width: "48%",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
  },
  pendingValue: {
    color: "#FF3B30",
  },
  statLabel: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
});
