import { db } from "../firebase";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  DocumentData,
} from "firebase/firestore";

export { doc, getDoc, deleteDoc };

export interface Student {
  id: string;
  name: string;
  joiningDate: Date;
  feeAmount: number;
  phone: string;
}

export interface Attendance {
  id: string;
  date: Date;
  leaveDays: number;
}

export interface Payment {
  id: string;
  studentId: string;
  studentName: string;
  month: number;
  year: number;
  amount: number;
  status: "paid" | "pending" | "overdue";
  paidAt?: Date;
}

export interface Material {
  id: string;
  title: string;
  subject: string;
  storageUrl: string;
  uploadedAt: Date;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
}

const studentsRef = collection(db, "students");
const noticesRef = collection(db, "notices");

export const addNotice = async (notice: Omit<Notice, "id">) => {
  const docRef = await addDoc(noticesRef, {
    ...notice,
    createdAt: Timestamp.fromDate(notice.createdAt),
  });
  return docRef.id;
};

export const getNotices = async () => {
  const snapshot = await getDocs(query(noticesRef, orderBy("createdAt", "desc")));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
  })) as Notice[];
};

export const deleteNotice = async (id: string) => {
  const docRef = doc(db, "notices", id);
  await deleteDoc(docRef);
};

export const addStudent = async (student: Omit<Student, "id">) => {
  const docRef = await addDoc(studentsRef, {
    ...student,
    joiningDate: Timestamp.fromDate(student.joiningDate),
  });
  return docRef.id;
};

export const getStudents = async () => {
  const snapshot = await getDocs(query(studentsRef, orderBy("name")));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    joiningDate: doc.data().joiningDate?.toDate(),
  })) as Student[];
};

export const updateStudent = async (id: string, data: Partial<Student>) => {
  const docRef = doc(db, "students", id);
  await updateDoc(docRef, data);
};

export const deleteStudent = async (id: string) => {
  const docRef = doc(db, "students", id);
  await deleteDoc(docRef);
};

export const addAttendance = async (studentId: string, attendance: Omit<Attendance, "id">) => {
  const attendanceRef = collection(db, "students", studentId, "attendance");
  const docRef = await addDoc(attendanceRef, {
    ...attendance,
    date: Timestamp.fromDate(attendance.date),
  });
  return docRef.id;
};

export const getAttendance = async (studentId: string) => {
  const attendanceRef = collection(db, "students", studentId, "attendance");
  const snapshot = await getDocs(query(attendanceRef, orderBy("date", "desc")));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    date: doc.data().date?.toDate(),
  })) as Attendance[];
};

const paymentsRef = collection(db, "payments");

export const addPayment = async (payment: Omit<Payment, "id">) => {
  const docRef = await addDoc(paymentsRef, {
    ...payment,
    paidAt: payment.paidAt ? Timestamp.fromDate(payment.paidAt) : null,
  });
  return docRef.id;
};

export const getPayments = async (studentId?: string) => {
  let q;
  if (studentId) {
    q = query(paymentsRef, where("studentId", "==", studentId));
  } else {
    q = query(paymentsRef);
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    paidAt: doc.data().paidAt?.toDate(),
  })) as Payment[];
};

export const updatePayment = async (id: string, data: Partial<Payment>) => {
  const docRef = doc(db, "payments", id);
  await updateDoc(docRef, data);
};

const materialsRef = collection(db, "materials");

export const addMaterial = async (material: Omit<Material, "id">) => {
  const docRef = await addDoc(materialsRef, {
    ...material,
    uploadedAt: Timestamp.fromDate(material.uploadedAt),
  });
  return docRef.id;
};

export const getMaterials = async () => {
  const snapshot = await getDocs(query(materialsRef, orderBy("uploadedAt", "desc")));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    uploadedAt: doc.data().uploadedAt?.toDate(),
  })) as Material[];
};

export const deleteMaterial = async (id: string) => {
  const docRef = doc(db, "materials", id);
  await deleteDoc(docRef);
};

export interface StudentFinancials {
  monthsStudied: number;
  totalDue: number;
  totalPaid: number;
  balance: number;
}

export const calculateStudentFinancials = async (studentId: string): Promise<StudentFinancials> => {
  const studentDoc = await getDoc(doc(db, "students", studentId));
  const data = studentDoc.data();
  
  if (!data) {
    throw new Error("Student not found");
  }
  
  const joiningDate = data.joiningDate?.toDate() || data.joiningDate;
  const today = new Date();
  
  const monthsStudied = 
    (today.getFullYear() - joiningDate.getFullYear()) * 12 + 
    (today.getMonth() - joiningDate.getMonth()) + 1;
  
  const totalDue = monthsStudied * data.feeAmount;
  
  const payments = await getPayments(studentId);
  const successfulPayments = payments.filter(p => p.status === "paid");
  const totalPaid = successfulPayments.reduce((sum, p) => sum + p.amount, 0);
  
  const balance = totalDue - totalPaid;
  
  return {
    monthsStudied: Math.max(0, monthsStudied),
    totalDue,
    totalPaid,
    balance,
  };
};
