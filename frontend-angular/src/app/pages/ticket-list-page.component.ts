import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { TicketSummary } from '../core/models';
import { PageHeaderComponent } from '../shared/page-header.component';

@Component({
  selector: 'app-ticket-list-page',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent, FormsModule],
  template: `
    <app-page-header [title]="title" [subtitle]="subtitle" [showRefresh]="true" />
    <section class="page">
      <div class="card">
        <div class="filters">
          <select [(ngModel)]="plantFilter"><option value="">Search by plant</option><option *ngFor="let plant of plants" [value]="plant">{{ plant }}</option></select>
          <select [(ngModel)]="ticketFilter"><option value="">Search by ticket</option><option *ngFor="let ticket of tickets" [value]="ticket.ticketNumber">{{ ticket.ticketNumber }}</option></select>
          <input [(ngModel)]="materialFilter" placeholder="Type material..." />
        </div>
        <div class="table-wrap" *ngIf="filtered().length; else empty">
          <table>
            <thead><tr><th>Ticket</th><th>Created on</th><th>Ticket Type</th><th>Plant</th><th>Status</th><th>Materials</th></tr></thead>
            <tbody>
              <tr *ngFor="let ticket of filtered()" [routerLink]="['/tickets', ticket.ticketNumber]">
                <td>{{ ticket.ticketNumber }}</td>
                <td>{{ ticket.createdAt | date:'dd/MM/yyyy HH:mm:ss' }}</td>
                <td>{{ ticket.ticketType }}</td>
                <td>{{ ticket.plant }}</td>
                <td>{{ prettyStatus(ticket.status) }}</td>
                <td>{{ materialLabel(ticket) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ng-template #empty><div class="empty">No tickets found.</div></ng-template>
      </div>
    </section>
  `,
  styles: [`
    .page { padding: 20px 24px 24px; height: calc(100dvh - 84px); overflow: hidden; }
    .card { background: #fff; border: 1px solid #e4e4ed; border-radius: var(--radius-ui); overflow: hidden; height: 100%; display: flex; flex-direction: column; }
    .filters { display: flex; gap: 16px; padding: 20px; flex-wrap: wrap; }
    select, input { height: 48px; min-width: 280px; border: 1px solid #dcdce6; background: #fff; padding: 0 14px; font: inherit; border-radius: var(--radius-ui); }
    select { background-image: var(--select-arrow); background-repeat: no-repeat; background-position: right 16px center; background-size: 12px 8px; padding-right: 44px; }
    .table-wrap { flex: 1; overflow: auto; min-height: 0; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 16px 20px; border-top: 1px solid #f0f0f5; text-align: left; font-size: 14px; }
    th { font-size: 15px; font-weight: 700; color: #2a2a35; }
    tbody tr { cursor: pointer; }
    tbody tr:hover { background: #fafafe; }
    td:first-child { font-weight: 600; color: #696979; }
    .empty { padding: 64px 20px; text-align: center; color: #7a7a89; }
    @media (max-width: 960px) { .page { padding: 16px 18px 18px; } .filters { padding: 16px; gap: 12px; } select, input { min-width: 220px; } }
  `]
})
export class TicketListPageComponent implements OnInit {
  @Input({ required: true }) title = '';
  @Input() subtitle = '';
  @Input() view = 'all';

  private readonly api = inject(ApiService);

  tickets: TicketSummary[] = [];
  plantFilter = '';
  ticketFilter = '';
  materialFilter = '';
  plants: string[] = [];

  ngOnInit() {
    this.api.getTickets(this.view).subscribe(items => {
      this.tickets = items;
      this.plants = [...new Set(items.map(item => item.plant))];
    });
  }

  filtered() {
    return this.tickets.filter(ticket =>
      (!this.plantFilter || ticket.plant === this.plantFilter) &&
      (!this.ticketFilter || ticket.ticketNumber === this.ticketFilter) &&
      (!this.materialFilter || ticket.materials.some(material => material.name.toLowerCase().includes(this.materialFilter.toLowerCase())))
    );
  }

  materialLabel(ticket: TicketSummary) {
    return ticket.materials.map(item => item.name).join(', ') || '—';
  }

  prettyStatus(status: string) {
    return ({ SUBMITTED: 'Submitted', IN_ANALYSIS: 'Processing', IN_PROGRESS: 'In Progress', RESOLVED: 'Closed', CANCELLED: 'Cancelled', DRAFT: 'Draft' } as Record<string, string>)[status] ?? status;
  }
}
