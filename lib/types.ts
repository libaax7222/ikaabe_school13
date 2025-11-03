// Core types for the Ikaabe School Management System

export type UserRole = "super_admin" | "school_admin" | "teacher"
export type Language = "en" | "so"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  schoolId?: string // Only for school_admin and teacher
  language: Language
  avatar?: string
  teacherId?: string // Added teacherId to store original teacher ID for teachers
}

export interface School {
  id: string
  name: string
  nameAr?: string // Somali name
  logo?: string // Base64 or URL for school logo
  email: string
  phone: string
  address: string
  language?: Language // Added language preference for school
  status: "pending" | "active" | "suspended" // Added status field to track pending, active, and suspended schools
  subscriptionStatus: "active" | "inactive" | "trial"
  subscriptionEndDate: string
  subscriptionPlan?: "monthly" | "yearly"
  subscriptionAmount?: number
  nextPaymentDate?: string
  studentsCount: number
  teachersCount: number
  createdAt: string
  adminEmail?: string // Added admin credentials for school login
  adminPassword?: string
  lastLoginDate?: string // Added usage tracking fields
  totalLogins?: number
  storageUsed?: number // in MB
}

export interface Student {
  id: string
  schoolId: string
  name: string
  email?: string
  phone?: string
  classId: string
  guardianName: string
  guardianPhone: string
  parentId?: string // Added parentId to link students to parents
  dateOfBirth: string
  enrollmentDate: string
  status: "active" | "inactive"
  paysFees: boolean // true = student pays fees, false = fee exempt
}

export interface Teacher {
  id: string
  schoolId: string
  userId: string
  name: string
  email: string
  phone: string
  subjects: string[]
  classIds: string[]
  salary?: number // Added salary field for teachers
  hireDate: string
  status: "active" | "inactive"
  attendanceRecords?: TeacherAttendance[]
  examSubmissions?: TeacherExamSubmission[]
}

export interface TeacherAttendance {
  id: string
  teacherId: string
  date: string
  checkInTime: string
  checkOutTime?: string
  status: "present" | "absent" | "late" | "half_day"
  notes?: string
}

export interface TeacherExamSubmission {
  id: string
  teacherId: string
  examId: string
  submittedAt?: string
  gradedCount: number
  totalStudents: number
  status: "pending" | "in_progress" | "completed"
}

export interface Class {
  id: string
  schoolId: string
  name: string
  grade: string
  teacherId: string
  studentsCount: number
  schedule?: string
}

export interface Attendance {
  id: string
  studentId: string
  classId: string
  date: string
  status: "present" | "absent" | "late" | "excused"
  checkInTime?: string
  checkOutTime?: string
  notes?: string
  markedBy?: string // teacher or admin ID
  markedAt?: string
}

export interface Grade {
  id: string
  studentId: string
  classId: string
  subject: string
  score: number
  maxScore: number
  term: string
  date: string
  teacherId: string
}

export interface Exam {
  id: string
  schoolId: string
  classId: string
  teacherId: string
  name: string
  subject: string
  date: string
  duration: number // in minutes
  maxScore: number
  term: string
  status: "scheduled" | "ongoing" | "completed"
  createdAt: string
}

export interface ExamResult {
  id: string
  examId: string
  studentId: string
  score: number
  submittedAt?: string
  gradedAt?: string
  feedback?: string
}

export interface PricingPlan {
  id: string
  name: string
  type: "monthly" | "yearly"
  price: number
  features: string[]
  maxStudents: number
  maxTeachers: number
  storageLimit: number // in GB
}

export interface Message {
  id: string
  subject: string
  content: string
  sentTo: "all" | string // "all" or specific school ID
  sentBy: string // super admin ID
  sentAt: string
  read: boolean
}

export interface Parent {
  id: string
  schoolId: string
  name: string
  email: string
  phone: string
  password: string
  relationship: "father" | "mother" | "guardian"
  studentIds: string[] // Can have multiple children
  createdAt: string
  lastLoginDate?: string
}

export interface ParentMessage {
  id: string
  schoolId: string
  parentId: string
  studentId: string
  subject: string
  content: string
  type: "absence" | "grades" | "general" | "exam_result"
  sentBy: string // teacher or admin ID
  sentAt: string
  read: boolean
}

export interface Subject {
  id: string
  schoolId: string
  name: string
  nameAr?: string // Somali name
  code: string // e.g., "MATH101", "ENG201"
  description?: string
  grade?: string // Optional grade level
  teacherIds: string[] // Teachers who can teach this subject
  status: "active" | "inactive"
  createdAt: string
}

export interface StudentFee {
  id: string
  schoolId: string
  studentId: string
  feeType: "tuition" | "transport" | "books" | "uniform" | "exam" | "other"
  amount: number
  dueDate: string
  paidAmount: number
  paidDate?: string
  status: "pending" | "partial" | "paid" | "overdue"
  term: string
  notes?: string
  createdAt: string
  month?: string // Format: "2024-01" for January 2024
  isMonthlyFee?: boolean // True if auto-generated monthly fee
}

export interface SchoolFeeSettings {
  schoolId: string
  monthlyFeeAmount: number // Default monthly fee for all students
  autoGenerateMonthlyFees: boolean // Whether to auto-generate on 1st of month
  lastGeneratedMonth?: string // Last month fees were generated for
  updatedAt: string
}

export interface PayrollRecord {
  id: string
  schoolId: string
  employeeId: string // teacher or staff ID
  employeeType: "teacher" | "staff"
  employeeName: string
  baseSalary: number
  bonuses: number
  deductions: number
  netSalary: number
  paymentDate: string
  paymentMethod: "cash" | "bank_transfer" | "check"
  status: "pending" | "paid" | "cancelled"
  month: string // e.g., "2024-01"
  notes?: string
  createdAt: string
}

export interface InventoryItem {
  id: string
  schoolId: string
  name: string
  nameAr?: string // Somali name
  category: "books" | "stationery" | "equipment" | "uniform" | "other"
  quantity: number
  minQuantity: number // Alert when stock falls below this
  unitPrice: number
  supplier?: string
  lastRestocked?: string
  status: "in_stock" | "low_stock" | "out_of_stock"
  notes?: string
  createdAt: string
  removalHistory?: RemovalRecord[] // Added removal history to track all removals
}

export interface TransportRoute {
  id: string
  schoolId: string
  routeName: string
  routeNumber: string
  driverId?: string
  driverName: string
  driverPhone: string
  vehicleNumber: string
  vehicleCapacity: number
  monthlyFee: number
  pickupPoints: string[] // Array of pickup locations
  dropoffPoints: string[] // Array of dropoff locations
  schedule: string // e.g., "7:00 AM - 8:00 AM"
  status: "active" | "inactive"
  createdAt: string
}

export interface TransportAssignment {
  id: string
  schoolId: string
  studentId: string
  routeId: string
  pickupPoint: string
  dropoffPoint: string
  startDate: string
  endDate?: string
  status: "active" | "inactive"
  monthlyFee: number
  createdAt: string
}

export interface RemovalRecord {
  id: string
  schoolId: string
  itemId: string
  itemName: string
  category: "books" | "equipment"
  quantityRemoved: number
  reason: string
  removedBy: string // user ID
  removedByName: string // user name for display
  removedAt: string
  previousQuantity: number
  newQuantity: number
}

export interface Staff {
  id: string
  schoolId: string
  name: string
  email: string
  phone: string
  position: string // e.g., "Accountant", "Librarian", "Security Guard"
  department: string // e.g., "Administration", "Finance", "Maintenance"
  salary: number
  hireDate: string
  status: "active" | "inactive"
  address?: string
  emergencyContact?: string
  emergencyPhone?: string
  notes?: string
  createdAt: string
}

export interface BankAccount {
  id: string
  schoolId: string
  bankName: string
  accountNumber: string
  accountHolderName: string
  accountType: "checking" | "savings" | "business"
  branch?: string
  swiftCode?: string
  iban?: string
  currency: string // e.g., "USD", "SOS" (Somali Shilling)
  balance?: number
  status: "active" | "inactive"
  isPrimary: boolean // Mark one account as primary for payroll
  notes?: string
  createdAt: string
}

export interface BankTransaction {
  id: string
  schoolId: string
  bankAccountId: string
  type: "deposit" | "withdrawal" | "salary_payment" | "fee_collection" | "expense"
  amount: number
  description: string
  category: string // e.g., "Salary", "Utilities", "Supplies", "Fees"
  date: string
  reference?: string // Transaction reference number
  relatedId?: string // Related payroll ID, fee ID, etc.
  relatedType?: "payroll" | "fee" | "expense" // Type of related record
  performedBy: string // User ID who performed the transaction
  performedByName: string // User name for display
  previousBalance: number
  newBalance: number
  notes?: string
  createdAt: string
}

export interface Expense {
  id: string
  schoolId: string
  category: "utilities" | "supplies" | "maintenance" | "salaries" | "transport" | "other"
  amount: number
  description: string
  date: string
  paymentMethod: "cash" | "bank_transfer" | "check"
  bankAccountId?: string // If paid via bank
  receipt?: string // Receipt number or reference
  approvedBy?: string // User ID who approved
  status: "pending" | "approved" | "paid"
  notes?: string
  createdAt: string
}

export interface SupportSettings {
  id: string
  whatsappNumber: string
  phoneNumber: string
  supportEmail: string
  infoEmail: string
  welcomeMessage: string
  updatedAt: string
  updatedBy: string // User ID who last updated
}

export interface PaymentReminder {
  id: string
  schoolId: string
  message: string
  createdDate: string
  dueDate: string // Payment due date (usually 5th of month)
  status: "pending" | "approved" | "dismissed"
  isVisible: boolean
  month: string // Format: "2024-01" for January 2024
  createdBy: string // super_admin ID
  approvedBy?: string // super_admin ID who approved
  approvedDate?: string
}

export interface SMSConfig {
  id: string
  apiUrl: string
  apiKey: string
  senderId: string
  isActive: boolean
  provider: "SendSMSGate" | "AfricasTalking" | "Custom"
  updatedAt: string
  updatedBy: string // super_admin ID
}

export interface SMSQueue {
  id: string
  schoolId: string
  message: string
  recipients: string[] // Array of phone numbers
  recipientType: "parent" | "teacher" | "staff" | "custom"
  status: "pending" | "processing" | "sent" | "failed"
  priority: "high" | "normal" | "low"
  scheduledAt?: string // Optional: for scheduled messages
  createdAt: string
  createdBy: string // User ID who created the message
  processedAt?: string
  sentCount: number // Number of SMS successfully sent
  failedCount: number // Number of SMS that failed
  totalCost: number // Total SMS credits used
}

export interface SMSLog {
  id: string
  schoolId: string
  queueId: string
  message: string
  recipient: string
  status: "sent" | "failed"
  response?: string // API response
  errorMessage?: string
  sentAt: string
  cost: number // SMS credits used (usually 1 per message)
}

export interface SMSTransaction {
  id: string
  schoolId: string
  type: "credit" | "debit" | "refund"
  amount: number // SMS credits
  balance: number // Balance after transaction
  description: string
  performedBy: string // super_admin ID
  performedByName: string
  createdAt: string
  relatedQueueId?: string // Link to SMS queue if debit
}

export interface SMSRequest {
  id: string
  schoolId: string
  schoolName: string
  requestedAmount: number // Number of SMS credits requested
  reason: string
  status: "pending" | "approved" | "rejected"
  requestedBy: string // school_admin ID
  requestedByName: string
  requestedAt: string
  reviewedBy?: string // super_admin ID
  reviewedByName?: string
  reviewedAt?: string
  notes?: string // Admin notes
}
