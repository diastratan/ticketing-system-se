import { CommonModule } from '@angular/common';
import { Component, signal, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="avatar">DS</div>
          <div>
            <div class="name">Diana Stratan</div>
            <div class="role">Requester</div>
          </div>
        </div>

        <nav class="nav">
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
          <a routerLink="/tickets/new" routerLinkActive="active">New ticket</a>
          <a routerLink="/tickets/not-started" routerLinkActive="active">Not started</a>
          <a routerLink="/tickets/in-progress" routerLinkActive="active">In progress</a>
          <a routerLink="/tickets/closed" routerLinkActive="active">Closed</a>
          <a routerLink="/tickets/pending-reply" routerLinkActive="active">
            Pending my reply
            <span class="badge urgent" *ngIf="pendingCount()">{{ pendingCount() }}</span>
          </a>
          <a routerLink="/tickets/search" routerLinkActive="active">Search tickets</a>
        </nav>
      </aside>

      <main class="content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .shell { display: flex; height: 100dvh; overflow: hidden; background: #f7f7fa; color: #18181b; font-family: Inter, system-ui, sans-serif; }
    .sidebar { width: 260px; background: #fff; border-right: 1px solid #e7e7ee; padding: 20px 14px; position: fixed; inset: 0 auto 0 0; overflow: auto; }
    .brand { display: flex; align-items: center; gap: 12px; padding: 0 8px 20px; border-bottom: 1px solid #ececf2; margin-bottom: 16px; }
    .avatar { width: 40px; height: 40px; border-radius: 999px; display: grid; place-items: center; background: #efedff; color: #584cb9; font-weight: 700; }
    .name { font-weight: 600; }
    .role { font-size: 12px; color: #777789; margin-top: 2px; }
    .nav { display: grid; gap: 4px; }
    .nav a { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 11px 12px; border-radius: var(--radius-ui); color: #666678; text-decoration: none; font-size: 14px; }
    .nav a.active, .nav a:hover { background: #f2f0ff; color: #584cb9; }
    .badge { min-width: 20px; height: 20px; padding: 0 6px; border-radius: 999px; display: inline-grid; place-items: center; font-size: 12px; font-weight: 600; }
    .urgent { background: #efedff; color: #584cb9; }
    .content { margin-left: 260px; width: calc(100% - 260px); height: 100dvh; overflow: hidden; }
    @media (max-width: 960px) {
      .shell { flex-direction: column; }
      .sidebar { position: static; width: 100%; height: auto; border-right: 0; border-bottom: 1px solid #e7e7ee; padding: 14px; }
      .brand { margin-bottom: 10px; padding-bottom: 14px; }
      .nav { grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); }
      .content { margin-left: 0; width: 100%; height: calc(100dvh - 162px); }
    }
  `]
})
export class AppShellComponent {
  private readonly api = inject(ApiService);
  pendingCount = signal(0);

  constructor() {
    this.api.getDashboard().subscribe({
      next: response => this.pendingCount.set(response.stats.pendingReply),
    });
  }
}
