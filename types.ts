export type UserRole = "student" | "staff" | "security" | "admin";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Item {
  _id: string;
  type: "lost" | "found";
  name: string;
  category: string;
  description: string;
  color: string;
  date: string;
  location: string;
  roomFloor?: string;
  latitude?: number;
  longitude?: number;
  imageUrl: string;
  status: "reported" | "claimed" | "verified" | "returned";
  reportedBy?: User;
  createdAt: string;
}

export interface Claim {
  _id: string;
  itemId: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  verificationDetails: string;
  status: "pending" | "approved" | "rejected" | "scheduled";
  meetingDate?: string;
  meetingTime?: string;
  meetingLocation?: string;
  adminComments?: string;
  createdAt: string;
}

export interface Notification {
  _id: string;
  userId: string;
  userEmail: string;
  title: string;
  message: string;
  type: "meeting" | "status_update" | "general";
  read: boolean;
  createdAt: string;
}
