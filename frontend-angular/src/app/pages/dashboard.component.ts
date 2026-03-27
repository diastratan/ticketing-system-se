import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { DashboardResponse } from '../core/models';
import { PageHeaderComponent } from '../shared/page-header.component';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PageHeaderComponent],
  template: `
    <app-page-header title="Dashboard" subtitle="Good evening, Diana — here's your ticket overview" [showRefresh]="true" />

    <section class="page" *ngIf="dashboard as vm; else stateBlock">
      <div class="search-row">
        <form class="search" (submit)="search($event)" autocomplete="off">
          <input [(ngModel)]="query" name="query" placeholder="Search by ticket number or title..." autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />
          <button type="submit">Search</button>
        </form>
      </div>

      <div class="kpis">
        <article class="card clickable" *ngFor="let card of cards(vm)" (click)="openCard(card.route)">
          <div class="eyebrow">{{ card.eyebrow }}</div>
          <h3>{{ card.title }}</h3>
          <div class="value" [style.color]="card.color">{{ card.value }}</div>
          <p [style.color]="card.subColor">{{ card.sub }}</p>
        </article>
      </div>

      <div class="grid">
        <section class="panel large">
          <div class="panel-title">Recent tickets</div>
          <a class="ticket-row" *ngFor="let ticket of vm.recentTickets" [routerLink]="['/tickets', ticket.ticketNumber]">
            <span>{{ ticket.ticketNumber }}</span>
            <strong>{{ ticket.title }}</strong>
            <em>{{ prettyStatus(ticket.status) }}</em>
          </a>
        </section>

        <div class="stack">
          <section class="panel">
            <div class="panel-title">Open tickets by priority</div>
            <div class="bar-row" *ngFor="let item of vm.openByPriority">
              <span class="label">{{ prettyLabel(item.label) }}</span>
              <div class="bar"><div class="fill priority" [style.width.%]="priorityWidth(vm, item.count)"></div></div>
              <strong>{{ item.count }}</strong>
            </div>
          </section>

          <section class="panel">
            <div class="panel-title">Open tickets by plant</div>
            <div class="bar-row plant-row" *ngFor="let item of vm.openByPlant">
              <div class="plant-label"><span class="accent"></span><span class="text">{{ item.label }}</span></div>
              <div class="bar"><div class="fill plant" [style.width.%]="plantWidth(vm, item.count)"></div></div>
              <strong class="plant-count">{{ item.count }}</strong>
            </div>
          </section>
        </div>
      </div>

    </section>

    <ng-template #stateBlock>
      <section class="page">
        <div class="panel state-panel" *ngIf="error; else loadingBlock">{{ error }}</div>
        <ng-template #loadingBlock>
          <div class="panel state-panel">Loading dashboard...</div>
        </ng-template>
      </section>
    </ng-template>
  `,
  styles: [`
    .page { padding: 24px; display: grid; gap: 22px; height: calc(100dvh - 84px); overflow: auto; }
    .search-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
    .search { display: flex; grid-column: span 2; width: 100%; height: 48px; background: #fff; border: 1px solid #dcdce6; border-radius: var(--radius-ui); overflow: hidden; }
    .search:focus-within { border-color: #cfcfe0; box-shadow: none; }
    .search input { flex: 1; border: 0; padding: 0 18px; font: inherit; background: transparent; outline: none; box-shadow: none; }
    .search input:focus, .search input:focus-visible { outline: none; box-shadow: none; }
    .search button { border: 0; background: #584cb9; color: #fff; width: 140px; font: inherit; font-weight: 600; cursor: pointer; border-radius: 0 var(--radius-ui) var(--radius-ui) 0; }
    .kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
    .card, .panel { background: #fff; border: 1px solid #e4e4ed; border-radius: var(--radius-ui); padding: 24px; }
    .clickable { cursor: pointer; transition: transform 140ms ease, box-shadow 140ms ease, border-color 140ms ease; }
    .clickable:hover { transform: translateY(-1px); box-shadow: 0 10px 24px rgba(22, 22, 34, 0.06); border-color: #d6d1fb; }
    .eyebrow { font-size: 11px; text-transform: uppercase; letter-spacing: .14em; color: #8a8a99; font-weight: 700; }
    h3 { margin: 8px 0 14px; font-size: 19px; line-height: 1.2; }
    .value { font-size: 46px; line-height: 1; font-weight: 700; }
    p { margin: 10px 0 0; color: #6e6e7c; font-size: 14px; line-height: 1.4; }
    .grid { display: grid; grid-template-columns: minmax(0, 3fr) minmax(360px, 2fr); gap: 16px; }
    .large { min-height: 240px; }
    .stack { display: grid; gap: 16px; }
    .panel-title { font-size: 20px; font-weight: 700; margin-bottom: 18px; }
    .ticket-row { display: grid; grid-template-columns: 170px 1fr 120px; gap: 16px; align-items: center; padding: 14px 0; border-top: 1px solid #f0f0f5; color: inherit; text-decoration: none; }
    .ticket-row:first-of-type { border-top: 0; }
    .ticket-row span { color: #7a7a89; font-size: 13px; }
    .ticket-row strong { font-size: 14px; color: #22222d; }
    .ticket-row em { justify-self: end; color: #584cb9; font-style: normal; font-size: 13px; }
    .bar-row { display: grid; grid-template-columns: 90px 1fr 28px; align-items: center; gap: 12px; margin-top: 14px; }
    .label { color: #666678; font-size: 13px; }
    .bar { height: 10px; border-radius: 999px; background: #ececf3; overflow: hidden; }
    .fill { height: 100%; border-radius: 999px; background: #584cb9; }
    .plant-row { grid-template-columns: minmax(0, 210px) 1fr 28px; }
    .plant-label { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .accent { width: 4px; height: 28px; border-radius: 999px; background: #584cb9; flex: none; }
    .text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 14px; }
    .plant-count { color: #584cb9; }
    .state-panel { color: #666678; font-size: 15px; }
    @media (max-width: 1100px) { .kpis, .grid, .search-row { grid-template-columns: 1fr; } .search { grid-column: span 1; } }
    @media (max-width: 960px) { .page { padding: 18px; } .kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 640px) { .kpis { grid-template-columns: 1fr; } }
  `]
})
export class DashboardComponent {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  dashboard?: DashboardResponse;
  error = '';
  query = '';

  constructor() {
    this.api.getDashboard().subscribe({
      next: response => {
        this.dashboard = response;
        this.error = '';
      },
      error: () => {
        this.error = 'Cannot connect to the backend on http://localhost:8080. Start Spring Boot and refresh this page.';
      }
    });
  }

  search(event: Event) {
    event.preventDefault();
    this.router.navigate(['/tickets/search'], { queryParams: { ticket: this.query } });
  }

  cards(vm: DashboardResponse) {
    return [
      { eyebrow: 'Overview', title: 'Total tickets', value: vm.stats.total, sub: `+${vm.stats.newThisWeek} created this week`, color: '#584cb9', subColor: '#16a34a', route: '' },
      { eyebrow: 'Active workload', title: 'In progress', value: vm.stats.inProgress, sub: `${vm.stats.inProgressPercent}% of your tickets are moving`, color: '#d97706', subColor: '#6e6e7c', route: '/tickets/in-progress' },
      { eyebrow: 'Completed', title: 'Closed', value: vm.stats.closed, sub: `Average closure time is ${vm.stats.avgDaysToClose} days`, color: '#0f9f75', subColor: '#6e6e7c', route: '/tickets/closed' },
      { eyebrow: 'Needs attention', title: 'Pending your reply', value: vm.stats.pendingReply, sub: `Oldest waiting reply: ${vm.stats.oldestPendingDays} days`, color: '#584cb9', subColor: '#584cb9', route: '/tickets/pending-reply' },
    ];
  }

  openCard(route: string) {
    if (!route) {
      return;
    }
    this.router.navigateByUrl(route);
  }

  priorityWidth(vm: DashboardResponse, count: number) {
    const max = Math.max(...vm.openByPriority.map(item => item.count), 1);
    return (count / max) * 100;
  }

  plantWidth(vm: DashboardResponse, count: number) {
    const max = Math.max(...vm.openByPlant.map(item => item.count), 1);
    return (count / max) * 100;
  }

  prettyStatus(status: string) {
    return ({ SUBMITTED: 'Submitted', IN_ANALYSIS: 'Processing', IN_PROGRESS: 'In progress', RESOLVED: 'Closed', CANCELLED: 'Cancelled', DRAFT: 'Draft' } as Record<string, string>)[status] ?? status;
  }

  prettyLabel(value: string) {
    return value.charAt(0) + value.slice(1).toLowerCase();
  }
}
