export type UserRole = 'student' | 'faculty' | 'staff' | 'admin' | 'guest';

export type RequestStatus =
  | 'Pending'
  | 'Assigned'
  | 'In Progress'
  | 'Awaiting Student Response'
  | 'Resolved'
  | 'Closed';

export type RequestPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type AppointmentStatus =
  | 'Requested'
  | 'Confirmed'
  | 'Rescheduled'
  | 'Cancelled'
  | 'Completed';

export type AvailabilityStatus = 'Available' | 'In Lecture' | 'Office Hours' | 'Busy';

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  role: UserRole;
  collegeId?: string;
  rollNumber?: string;
  department: string;
  academicYear?: string;
  semester?: string;
  designation?: string;
  authorizedContact?: string;
  avatarUrl?: string;
  authMode?: 'firebase' | 'campus';
}

export interface Department {
  id: string;
  code: string;
  name: string;
  headName?: string;
  officeLocation: string;
  contactEmail: string;
}

export interface SupportCategory {
  id: string;
  name: string;
  description: string;
  department: string;
  contactEmail: string;
  iconName: string;
  appointmentAvailable: boolean;
}

export interface SupportService {
  id: string;
  categoryId: string;
  title: string;
  summary: string;
  instructions: string;
  eligibility?: string;
  requiredDocuments?: string;
  department: string;
  contactEmail: string;
  turnaroundTime?: string;
  appointmentAvailable: boolean;
}

export interface FacultyProfile {
  id: string;
  uid: string;
  fullName: string;
  department: string;
  designation: string;
  subjects: string;
  bio?: string;
  officeRoom?: string;
  officeHours: string;
  availabilityStatus: AvailabilityStatus;
  institutionalEmail: string;
  authorizedExtension?: string;
  showAuthorizedContact?: boolean;
  avatarUrl?: string;
}

export interface SeniorMentor {
  id: string;
  uid: string;
  fullName: string;
  department: string;
  batchYear: string;
  company: string;
  roleTitle: string;
  packageLpa: string;
  linkedinUrl: string;
  roadmapFocus: string;
  bio?: string;
  avatarUrl?: string;
}

export interface RequestUpdate {
  id: string;
  authorUid: string;
  authorName: string;
  authorRole: UserRole;
  message: string;
  newStatus?: string;
  isInternalNote: boolean;
  isManagementResponse?: boolean;
  isAutomatedTriage?: boolean;
  createdAt: string;
}

export interface SupportRequest {
  id: string;
  requestCode: string;
  studentUid: string;
  studentName: string;
  studentCollegeId?: string;
  categoryId: string;
  categoryName: string;
  serviceId?: string;
  serviceName?: string;
  subject: string;
  description: string;
  priority: RequestPriority;
  status: RequestStatus;
  assignedDepartment: string;
  assignedStaffUid?: string;
  assignedStaffName?: string;
  managementOfficerUid?: string;
  managementOfficerName?: string;
  managementOfficerEmail?: string;
  managementOfficeRoom?: string;
  escalatedToManagement?: boolean;
  escalatedAt?: string;
  escalatedReason?: string;
  attachmentName?: string;
  attachmentUrl?: string;
  createdAt: string;
  updatedAt: string;
  updates: RequestUpdate[];
}

export interface Appointment {
  id: string;
  appointmentCode: string;
  studentUid: string;
  studentName: string;
  staffUid: string;
  staffName: string;
  department: string;
  serviceType: string;
  slotDate: string;
  slotTime: string;
  slotKey: string;
  reason: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  senderUid: string;
  senderName: string;
  senderRole: string;
  body: string;
  attachmentName?: string;
  attachmentUrl?: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  studentUid: string;
  studentName: string;
  mentorUid: string;
  mentorName: string;
  mentorRole?: string;
  subject: string;
  lastMessage?: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface NotificationItem {
  id: string;
  recipientUid: string;
  title: string;
  message: string;
  category: 'request' | 'appointment' | 'message' | 'announcement' | 'system';
  linkPage?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  category: string;
  department: string;
  summary: string;
  body: string;
  authorUid: string;
  authorName: string;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  department: string;
  contactEmail: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  actorUid: string;
  actorName: string;
  action: string;
  targetType: string;
  targetId: string;
  createdAt: string;
}

export interface AiLinkSuggestion {
  label: string;
  page: PageId;
  entityId?: string;
}

export type PageId =
  | 'landing'
  | 'login-student'
  | 'register-student'
  | 'login-guest'
  | 'login-faculty'
  | 'login-staff'
  | 'login-admin'
  | 'guest-dashboard'
  | 'guest-programs'
  | 'student-dashboard'
  | 'student-profile'
  | 'helpdesk'
  | 'categories'
  | 'service-details'
  | 'submit-request'
  | 'my-requests'
  | 'request-details'
  | 'book-appointment'
  | 'my-appointments'
  | 'faculty-directory'
  | 'faculty-profile'
  | 'academic-connect'
  | 'senior-mentors'
  | 'ai-assistant'
  | 'faqs'
  | 'notifications'
  | 'announcements'
  | 'faculty-dashboard'
  | 'staff-dashboard'
  | 'admin-dashboard'
  | 'admin-users'
  | 'admin-departments'
  | 'admin-subjects'
  | 'admin-categories'
  | 'admin-services-faqs'
  | 'admin-appointments'
  | 'admin-analytics';
