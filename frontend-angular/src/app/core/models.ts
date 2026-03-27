export interface Material {
  name: string;
  quantity: string;
}

export interface Attachment {
  name: string;
  size: string;
}

export interface TicketSummary {
  ticketNumber: string;
  title: string;
  ticketType: string;
  plant: string;
  priority: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  requesterName: string;
  materials: Material[];
  unreadHandlerReply: boolean;
  lastHandlerReplyAt?: string;
}

export interface TicketComment {
  role: string;
  author: string;
  message: string;
  timestamp: string;
}

export interface TicketDetail extends TicketSummary {
  description: string;
  requesterEmail: string;
  siteName: string;
  equipmentNumber: string;
  assignedTo: string;
  attachments: Attachment[];
  comments: TicketComment[];
}

export interface CountByLabel {
  label: string;
  count: number;
}

export interface DashboardStats {
  total: number;
  inProgress: number;
  closed: number;
  pendingReply: number;
  newThisWeek: number;
  oldestPendingDays: number;
  inProgressPercent: number;
  avgDaysToClose: number;
}

export interface DashboardResponse {
  stats: DashboardStats;
  recentTickets: TicketSummary[];
  openByPriority: CountByLabel[];
  openByPlant: CountByLabel[];
  pendingTickets: TicketSummary[];
}

export interface Plant {
  id: number;
  code: string;
  name: string;
}

export interface CreateTicketRequest {
  title: string;
  ticketType: string;
  description: string;
  plantName: string;
  priority: string;
  status: string;
  requesterName: string;
  requesterEmail: string;
  siteName: string;
  equipmentNumber: string;
  materials: Material[];
  attachments: Attachment[];
}
