import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { Plant, TicketSummary } from '../core/models';
import { PageHeaderComponent } from '../shared/page-header.component';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PageHeaderComponent],
  template: `
    <app-page-header title="Search tickets" />
    <section class="page">
      <div class="filter-grid">
        <label><span>Ticket</span><input [(ngModel)]="filters.ticket" (ngModelChange)="apply()" /></label>
        <label><span>Ticket Type</span><select [(ngModel)]="filters.ticketType" (ngModelChange)="apply()"><option value="">Toate</option><option *ngFor="let type of ticketTypes" [value]="type">{{ type }}</option></select></label>
        <label><span>Task</span><select [(ngModel)]="filters.task" (ngModelChange)="apply()"><option value="">Toate</option><option *ngFor="let task of tasks" [value]="task">{{ task }}</option></select></label>
        <label><span>Plant</span><select [(ngModel)]="filters.plant" (ngModelChange)="apply()"><option value="">Toate</option><option *ngFor="let plant of plants" [value]="plant.name">{{ plant.name }}</option></select></label>
        <label><span>Material</span><select [(ngModel)]="filters.material" (ngModelChange)="apply()"><option value="">Toate</option><option *ngFor="let material of materials" [value]="material">{{ material }}</option></select></label>
        <label><span>Ticket Status</span><select [(ngModel)]="filters.ticketStatus" (ngModelChange)="apply()"><option value="">Toate</option><option *ngFor="let item of statuses" [value]="item">{{ item }}</option></select></label>
        <label><span>Task Status</span><select [(ngModel)]="filters.taskStatus" (ngModelChange)="apply()"><option value="">Toate</option><option *ngFor="let item of taskStatuses" [value]="item">{{ item }}</option></select></label>
        <label><span>Requester</span><select [(ngModel)]="filters.requester" (ngModelChange)="apply()"><option value="">Toate</option><option *ngFor="let item of requesters" [value]="item">{{ item }}</option></select></label>
      </div>

      <div class="table-card">
        <div class="table-wrap" *ngIf="results.length; else empty">
          <table>
            <thead><tr><th>Ticket</th><th>Created on</th><th>Ticket Type</th><th>Plant</th><th>Status</th><th>Materials</th></tr></thead>
            <tbody>
              <tr *ngFor="let ticket of results" [routerLink]="['/tickets', ticket.ticketNumber]">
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
        <ng-template #empty><div class="empty">No results found.</div></ng-template>
      </div>
    </section>
  `,
  styles: [`
    .page { padding: 20px 24px 24px; height: calc(100dvh - 84px); overflow: hidden; display: flex; flex-direction: column; }
    .filter-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px 22px; flex: none; }
    label span { display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; }
    input, select { width: 100%; height: 48px; border: 1px solid #dcdce6; background: #fff; padding: 0 14px; font: inherit; border-radius: var(--radius-ui); }
    select { background-image: var(--select-arrow); background-repeat: no-repeat; background-position: right 16px center; background-size: 12px 8px; padding-right: 44px; }
    .table-card { margin-top: 20px; background: #fff; border: 1px solid #e4e4ed; border-radius: var(--radius-ui); overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column; }
    .table-wrap { overflow: auto; min-height: 0; flex: 1; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 16px 20px; border-top: 1px solid #f0f0f5; text-align: left; font-size: 14px; }
    th { font-size: 15px; font-weight: 700; }
    tbody tr { cursor: pointer; }
    tbody tr:hover { background: #fafafe; }
    .empty { padding: 64px 20px; text-align: center; color: #7a7a89; }
    @media (max-width: 1100px) { .filter-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 960px) { .page { padding: 16px 18px 18px; } }
    @media (max-width: 640px) { .filter-grid { grid-template-columns: 1fr; } }
  `]
})
export class SearchPageComponent {
  private readonly api = inject(ApiService);

  plants: Plant[] = [];
  results: TicketSummary[] = [];
  ticketTypes: string[] = [];
  tasks = ['Activation', 'Material follow-up', 'Additional requester'];
  statuses = ['Draft', 'Submitted', 'Processing', 'In Progress', 'Closed', 'Cancelled'];
  taskStatuses = ['Open', 'Processing', 'Completed'];
  requesters = ['Diana Stratan'];
  materials: string[] = [];
  filters = {
    ticket: '',
    ticketType: '',
    task: '',
    plant: '',
    material: '',
    ticketStatus: '',
    taskStatus: '',
    requester: ''
  };

  constructor() {
    this.api.getPlants().subscribe(data => this.plants = data);
    this.api.getTickets().subscribe(data => {
      this.results = data;
      this.ticketTypes = [...new Set(data.map(item => item.ticketType))];
      this.materials = [...new Set(data.flatMap(item => item.materials.map(material => material.name)))];
    });
  }

  apply() {
    this.api.searchTickets(this.filters).subscribe(data => this.results = data);
  }

  materialLabel(ticket: TicketSummary) {
    return ticket.materials.map(item => item.name).join(', ') || '—';
  }

  prettyStatus(status: string) {
    return ({ SUBMITTED: 'Submitted', IN_ANALYSIS: 'Processing', IN_PROGRESS: 'In Progress', RESOLVED: 'Closed', CANCELLED: 'Cancelled', DRAFT: 'Draft' } as Record<string, string>)[status] ?? status;
  }
}
