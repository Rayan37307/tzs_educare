import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Linking,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../../firebase";
import { getMaterials, addMaterial, deleteMaterial, Material } from "../../lib/firestore";

export default function Materials() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [selectedFile, setSelectedFile] = useState<any>(null);

  const loadMaterials = useCallback(async () => {
    try {
      const data = await getMaterials();
      setMaterials(data);
    } catch (error: any) {
      console.error("Load materials error:", error);
      Alert.alert("Error", `Failed to load materials: ${error?.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMaterials();
  }, [loadMaterials]);

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const asset = result.assets[0];
      setSelectedFile(asset);
      if (!title) {
        setTitle(asset.name.replace(".pdf", ""));
      }
    } catch (error: any) {
      Alert.alert("Error", `Failed to pick document: ${error?.message || "Unknown error"}`);
    }
  };

  const handleUpload = async () => {
    if (!title.trim() || !subject.trim() || !selectedFile) {
      Alert.alert("Error", "Please fill in all fields and select a PDF file");
      return;
    }

    setUploading(true);
    try {
      const response = await fetch(selectedFile.uri);
      const blob = await response.blob();

      const fileName = `${subject}/${Date.now()}_${selectedFile.name}`;
      const storageRef = ref(storage, `materials/${fileName}`);

      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);

      await addMaterial({
        title: title.trim(),
        subject: subject.trim(),
        storageUrl: downloadURL,
        uploadedAt: new Date(),
      });

      setModalVisible(false);
      setTitle("");
      setSubject("");
      setSelectedFile(null);
      loadMaterials();
    } catch (error: any) {
      console.error("Upload error:", error);
      Alert.alert("Error", `Failed to upload: ${error?.message || "Unknown error"}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMaterial = (material: Material) => {
    Alert.alert(
      "Delete Material",
      "Are you sure you want to delete this material?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteMaterial(material.id);
              loadMaterials();
            } catch (error: any) {
              Alert.alert("Error", `Failed to delete: ${error?.message || "Unknown error"}`);
            }
          },
        },
      ]
    );
  };

  const handleOpenMaterial = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert("Error", "Cannot open this file");
      }
    } catch (error: any) {
      Alert.alert("Error", `Failed to open: ${error?.message || "Unknown error"}`);
    }
  };

  const renderItem = ({ item }: { item: Material }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => handleOpenMaterial(item.storageUrl)}
      onLongPress={() => handleDeleteMaterial(item)}
    >
      <View style={styles.cardIcon}>
        <Text style={styles.cardIconText}>PDF</Text>
      </View>
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardSubject}>{item.subject}</Text>
        <Text style={styles.cardDate}>
          {item.uploadedAt.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </Text>
      </View>
      <Text style={styles.downloadIcon}>↓</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={materials}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No materials yet. Tap + to upload a PDF.</Text>
        }
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Upload PDF</Text>
            <TouchableOpacity onPress={handleUpload} disabled={uploading}>
              <Text style={[styles.modalSave, uploading && styles.disabled]}>
                {uploading ? "Uploading..." : "Upload"}
              </Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            <TouchableOpacity style={styles.filePicker} onPress={handlePickDocument}>
              {selectedFile ? (
                <Text style={styles.filePickerText}>{selectedFile.name}</Text>
              ) : (
                <Text style={styles.filePickerPlaceholder}>Tap to select PDF file</Text>
              )}
            </TouchableOpacity>

            <Text style={styles.inputLabel}>Title</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Enter material title"
              placeholderTextColor="#999"
            />

            <Text style={styles.inputLabel}>Subject</Text>
            <TextInput
              style={styles.input}
              value={subject}
              onChangeText={setSubject}
              placeholder="e.g., Mathematics, Physics"
              placeholderTextColor="#999"
            />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#FF3B30",
    justifyContent: "center",
    alignItems: "center",
  },
  cardIconText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
  cardInfo: {
    flex: 1,
    marginLeft: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  cardSubject: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  cardDate: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  downloadIcon: {
    fontSize: 20,
    color: "#007AFF",
  },
  empty: {
    textAlign: "center",
    color: "#666",
    marginTop: 40,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: {
    fontSize: 28,
    color: "#fff",
    fontWeight: "300",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  modalCancel: {
    fontSize: 16,
    color: "#666",
  },
  modalSave: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
  },
  disabled: {
    color: "#ccc",
  },
  modalContent: {
    padding: 16,
  },
  filePicker: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 32,
    alignItems: "center",
    marginBottom: 16,
  },
  filePickerText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
  },
  filePickerPlaceholder: {
    fontSize: 14,
    color: "#999",
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
});
