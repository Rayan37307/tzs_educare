import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { getStudents, getPayments, addPayment, Student } from "../../lib/firestore";

interface StudentWithPayment extends Student {
  hasPaidThisMonth: boolean;
}

export default function Payments() {
  const [students, setStudents] = useState<StudentWithPayment[]>([]);
  const [loading, setLoading] = useState(true);

  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [studentsData, paymentsData] = await Promise.all([
        getStudents(),
        getPayments(),
      ]);

      const studentsWithPayment = studentsData.map((student) => {
        const paidThisMonth = paymentsData.some(
          (p) =>
            p.studentId === student.id &&
            p.month === currentMonth &&
            p.year === currentYear &&
            p.status === "paid"
        );
        return { ...student, hasPaidThisMonth: paidThisMonth };
      });

      setStudents(studentsWithPayment);
    } catch (error: any) {
      console.error("Load data error:", error);
      Alert.alert("Error", `Failed to load data: ${error?.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  }, [currentMonth, currentYear]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleMarkAsPaid = async (student: StudentWithPayment) => {
    Alert.alert(
      "Confirm Payment",
      `Mark ${student.name} as paid for this month?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: async () => {
            try {
              await addPayment({
                studentId: student.id,
                studentName: student.name,
                month: currentMonth,
                year: currentYear,
                amount: student.feeAmount,
                status: "paid",
                paidAt: new Date(),
              });
              loadData();
            } catch {
              Alert.alert("Error", "Failed to record payment");
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: StudentWithPayment }) => (
    <View style={[styles.row, item.hasPaidThisMonth && styles.rowPaid]}>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.fee}>TZS {item.feeAmount.toLocaleString()}/month</Text>
      </View>
      {item.hasPaidThisMonth ? (
        <View style={styles.paidBadge}>
          <Text style={styles.paidText}>Paid</Text>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.payButton}
          onPress={() => handleMarkAsPaid(item)}
        >
          <Text style={styles.payButtonText}>Mark as Paid</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const paidCount = students.filter((s) => s.hasPaidThisMonth).length;
  const totalStudents = students.length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Monthly Fees Tracker</Text>
        <Text style={styles.headerSubtitle}>
          {new Date().toLocaleString("default", { month: "long", year: "numeric" })}
        </Text>
        <Text style={styles.summary}>
          {paidCount} / {totalStudents} paid
        </Text>
      </View>

      <FlatList
        data={students}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  summary: {
    fontSize: 16,
    color: "#007AFF",
    marginTop: 8,
    fontWeight: "600",
  },
  list: {
    padding: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: 16,
    marginVertical: 4,
    marginHorizontal: 8,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  rowPaid: {
    backgroundColor: "#d4edda",
    borderColor: "#28a745",
    borderWidth: 1,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  fee: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  payButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  payButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  paidBadge: {
    backgroundColor: "#28a745",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  paidText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
});
