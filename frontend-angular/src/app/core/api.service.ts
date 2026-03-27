import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { DashboardResponse, Plant, TicketDetail, TicketSummary, CreateTicketRequest } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api';

  getDashboard() {
    return this.http.get<DashboardResponse>(`${this.baseUrl}/dashboard`);
  }

  getPlants() {
    return this.http.get<Plant[]>(`${this.baseUrl}/plants`);
  }

  getTickets(view?: string) {
    let params = new HttpParams();
    if (view) {
      params = params.set('view', view);
    }
    return this.http.get<TicketSummary[]>(`${this.baseUrl}/tickets`, { params });
  }

  searchTickets(filters: Record<string, string>) {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params = params.set(key, value);
      }
    });
    return this.http.get<TicketSummary[]>(`${this.baseUrl}/tickets/search`, { params });
  }

  getTicket(ticketNumber: string) {
    return this.http.get<TicketDetail>(`${this.baseUrl}/tickets/${ticketNumber}`);
  }

  createTicket(payload: CreateTicketRequest) {
    return this.http.post<TicketDetail>(`${this.baseUrl}/tickets`, payload);
  }

  addComment(ticketNumber: string, message: string) {
    return this.http.post<TicketDetail>(`${this.baseUrl}/tickets/${ticketNumber}/comments`, {
      role: 'REQUESTER',
      message,
    });
  }
}
