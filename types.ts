
export enum CallStatus {
  Active = 'Active',
  Completed = 'Completed',
  Missed = 'Missed',
  Voicemail = 'Voicemail'
}

export enum Sentiment {
  Positive = 'Positive',
  Neutral = 'Neutral',
  Negative = 'Negative'
}

// Auth & RBAC Types
export enum RoleType {
  Admin = 'Admin',
  Manager = 'Manager',
  Agent = 'Agent',
  Viewer = 'Viewer'
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: RoleType;
  status: 'Active' | 'Inactive' | 'Pending';
  permissions: string[];
  organization_id?: string;
  lastLogin?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface Plan {
  id: number;
  name: string;
  price: string;
  calls: string;
  status: 'Active' | 'Inactive';
}

export interface RoleDef {
  id: string;
  name: string;
  description: string;
  usersCount: number;
  isSystem: boolean;
  color: string;
  permissions: string[];
}

export interface Agent {
  id: string;
  name: string;
  avatar: string;
  status: 'Online' | 'Busy' | 'Offline';
  role: string;
}

export interface CallLog {
  id: string;
  customerName: string;
  phoneNumber: string;
  agent: string;
  duration: string;
  status: CallStatus;
  date: string;
  sentiment: Sentiment;
  tags: string[];
}

export interface Integration {
  id: string;
  name: string;
  logo: string;
  status: 'Connected' | 'Not Connected' | 'Action Required';
  description: string;
}

export interface Metric {
  label: string;
  value: string;
  change: number;
  trend: 'up' | 'down';
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  status: 'New' | 'Contacted' | 'Qualified' | 'Proposal' | 'Closed';
  lastContact: string;
  score: number;
}

export interface Ticket {
  id: string;
  subject: string;
  requester: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  priority: 'Low' | 'Medium' | 'High';
  agent: string;
  date: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: RoleType;
  status: 'Active' | 'Inactive' | 'Pending';
  lastLogin: string;
  avatar: string;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  created: string;
  status: 'Active' | 'Revoked';
  lastUsed: string;
}

/* Added missing Webhook interface used in mockData.ts */
export interface Webhook {
  id: string;
  url: string;
  events: string[];
  status: 'Active' | 'Failing';
}

/* Added missing RoutingRule interface used in mockData.ts */
export interface RoutingRule {
  id: string;
  name: string;
  condition: string;
  action: string;
  active: boolean;
  priority: number;
}

/* Added missing Report interface used in mockData.ts */
export interface Report {
  id: string;
  name: string;
  date: string;
  type: string;
  status: 'Completed' | 'In Progress' | 'Failed';
}

/* Added missing JobListing interface used in mockData.ts */
export interface JobListing {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
}

/* Added missing BlogPost interface used in mockData.ts */
export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  category: string;
  image: string;
}
