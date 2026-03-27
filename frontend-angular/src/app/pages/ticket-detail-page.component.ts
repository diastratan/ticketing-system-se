import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { TicketDetail } from '../core/models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="page" *ngIf="ticket as vm">
      <div class="header">
        <div class="left">
          <a routerLink="/dashboard" class="back">‹</a>
          <h1>{{ vm.ticketNumber }}</h1>
          <button class="icon-button" type="button" (click)="copy(vm.ticketNumber)" aria-label="Copy ticket number" title="Copy ticket number">
            <span class="copy-icon"></span>
          </button>
          <button class="refresh" type="button" (click)="reload()">
            <span class="refresh-icon"></span>
            Refresh
          </button>
        </div>
        <div class="action-wrap">
          <button class="action" type="button" (click)="actionOpen = !actionOpen">
            <span>Action</span>
            <span class="chevron" [class.open]="actionOpen" aria-hidden="true"></span>
          </button>
          <div class="action-menu" *ngIf="actionOpen">
            <button type="button">Escalate ticket</button>
            <button type="button">Request cancellation</button>
            <button type="button" class="disabled" disabled>Cancel ticket</button>
            <button type="button" class="disabled" disabled>Re-open ticket</button>
            <button type="button">Assign Additional Requester</button>
            <button type="button">Add an attachment</button>
          </div>
        </div>
      </div>

      <div class="info-grid">
        <div><span>Ticket Type</span><strong>{{ vm.ticketType }}</strong></div>
        <div><span>Ticket Reason</span><strong>{{ vm.title }}</strong></div>
        <div><span>Status</span><strong>{{ prettyStatus(vm.status) }}</strong></div>
        <div><span>Requester e-mail</span><strong>{{ vm.requesterEmail }}</strong></div>
        <div><span>Plant</span><strong>{{ vm.plant }}</strong></div>
        <div><span>Platform / Turbine Number</span><strong>{{ vm.equipmentNumber || '—' }}</strong></div>
        <div><span>Assigned to</span><strong>{{ vm.assignedTo }}</strong></div>
        <div><span>Site/base/Windfarm name</span><strong>{{ vm.siteName || '—' }}</strong></div>
        <div><span>Created on</span><strong>{{ vm.createdAt | date:'dd.MM.yyyy HH:mm' }}</strong></div>
        <div><span>Description</span><strong>{{ vm.description }}</strong></div>
        <div><span>Attachments</span><strong>{{ attachmentLabel(vm) }}</strong></div>
      </div>

      <div class="tabs">
        <button [class.active]="tab === 'timeline'" (click)="tab = 'timeline'">Timeline</button>
        <button [class.active]="tab === 'materials'" (click)="tab = 'materials'">Materials</button>
        <button [class.active]="tab === 'tasks'" (click)="tab = 'tasks'">Tasks</button>
      </div>

      <section class="panel">
        <ng-container [ngSwitch]="tab">
          <div *ngSwitchCase="'timeline'" class="timeline">
            <div class="message" *ngFor="let comment of vm.comments" [class.right]="comment.role !== 'REQUESTER'">
              <div class="message-stack">
                <div class="author">{{ comment.role === 'REQUESTER' ? 'Requester' : comment.author }}</div>
                <div class="bubble">
                  <p>{{ comment.message }}</p>
                </div>
                <span class="timestamp">{{ comment.timestamp | date:'dd/MM/yyyy HH:mm:ss' }}</span>
              </div>
            </div>
            <div class="empty" *ngIf="!vm.comments.length">No messages yet</div>
          </div>
          <div *ngSwitchCase="'materials'" class="materials">
            <table *ngIf="vm.materials.length; else noMaterials">
              <thead><tr><th>No.</th><th>Material</th><th>Quantity</th></tr></thead>
              <tbody><tr *ngFor="let item of vm.materials; let i = index"><td>{{ i + 1 }}</td><td>{{ item.name }}</td><td>{{ item.quantity }}</td></tr></tbody>
            </table>
            <ng-template #noMaterials><div class="empty">No materials listed.</div></ng-template>
          </div>
          <div *ngSwitchDefault class="empty">No tasks assigned to this ticket.</div>
        </ng-container>

        <div class="comment-box" *ngIf="tab === 'timeline'">
          <input [(ngModel)]="newComment" placeholder="Comment" />
          <button type="button" (click)="sendComment()">Send</button>
        </div>
      </section>
    </section>
  `,
  styles: [`
    .page { padding: 24px 32px 24px; height: 100vh; overflow: hidden; display: flex; flex-direction: column; }
    .header { display: flex; justify-content: space-between; gap: 20px; align-items: center; flex: none; }
    .left { display: flex; align-items: center; gap: 14px; }
    .back { width: 48px; height: 48px; border-radius: 50%; border: 2px solid #584cb9; color: #584cb9; display: grid; place-items: center; text-decoration: none; font-size: 32px; line-height: 1; }
    h1 { margin: 0; color: #584cb9; font-size: 34px; line-height: 1; font-weight: 700; letter-spacing: -0.02em; }
    .icon-button, .refresh, .action { height: 44px; border-radius: var(--radius-ui); padding: 0 18px; font: inherit; font-weight: 600; cursor: pointer; }
    .icon-button { width: 44px; padding: 0; border: 0; background: transparent; display: grid; place-items: center; }
    .copy-icon { position: relative; width: 18px; height: 18px; display: inline-block; }
    .copy-icon::before, .copy-icon::after { content: ''; position: absolute; border: 2px solid #8a8a99; border-radius: var(--radius-tight); background: #fff; }
    .copy-icon::before { width: 12px; height: 14px; left: 5px; top: 1px; }
    .copy-icon::after { width: 12px; height: 14px; left: 1px; top: 5px; }
    .refresh { border: 1px solid #dcdce6; background: #fff; color: #22222d; display: inline-flex; align-items: center; gap: 10px; transition: border-color 140ms ease, box-shadow 140ms ease, background 140ms ease, transform 80ms ease; }
    .refresh:hover { border-color: #c9c9da; background: #fcfcff; }
    .refresh:focus-visible { outline: none; border-color: #584cb9; box-shadow: 0 0 0 3px rgba(88, 76, 185, 0.14); }
    .refresh:active { border-color: #584cb9; background: #f3f1ff; box-shadow: inset 0 0 0 1px rgba(88, 76, 185, 0.22); transform: translateY(1px); }
    .refresh-icon { width: 16px; height: 16px; border: 2px solid #22222d; border-right-color: transparent; border-radius: 50%; display: inline-block; position: relative; transform: rotate(-35deg); }
    .refresh-icon::after { content: ''; position: absolute; right: -3px; top: -4px; width: 6px; height: 6px; border-top: 2px solid #22222d; border-right: 2px solid #22222d; transform: rotate(20deg); }
    .action-wrap { position: relative; }
    .action { height: 50px; border: 1px solid #584cb9; background: #fff; color: #584cb9; display: inline-flex; align-items: center; gap: 14px; min-width: 168px; justify-content: center; border-radius: var(--radius-ui); box-shadow: 0 1px 0 rgba(20, 20, 30, 0.02); padding: 0 22px; }
    .action:hover { background: #f8f6ff; border-color: #4f43b0; }
    .action:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(88, 76, 185, 0.14); }
    .chevron { width: 10px; height: 10px; border-right: 2px solid #584cb9; border-bottom: 2px solid #584cb9; transform: rotate(45deg) translateY(-2px); transform-origin: center; transition: transform 140ms ease; flex: none; }
    .chevron.open { transform: rotate(-135deg) translateY(-1px); }
    .action-menu { position: absolute; top: calc(100% + 10px); right: 0; width: 320px; background: #fff; border: 1px solid #ececf2; border-radius: var(--radius-ui); box-shadow: 0 14px 30px rgba(20, 20, 30, 0.10); padding: 8px 0; z-index: 10; overflow: hidden; }
    .action-menu button { display: block; width: 100%; text-align: left; background: transparent; border: 0; padding: 18px 22px; font: inherit; font-size: 15px; color: #22222d; cursor: pointer; }
    .action-menu button:hover { background: #fafafe; }
    .action-menu button.disabled { color: #b2b2bd; cursor: default; }
    .info-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 26px 24px; margin-top: 28px; flex: none; }
    .info-grid span { display: block; font-size: 14px; font-weight: 700; margin-bottom: 10px; }
    .info-grid strong { display: block; color: #666678; font-size: 15px; line-height: 1.45; font-weight: 500; }
    .tabs { display: flex; gap: 10px; margin-top: 24px; flex: none; }
    .tabs button { min-width: 132px; height: 46px; border: 1px solid #584cb9; border-radius: var(--radius-ui) var(--radius-ui) 0 0; background: #fff; color: #584cb9; font: inherit; font-weight: 700; cursor: pointer; }
    .tabs button.active { background: #584cb9; color: #fff; }
    .panel { background: #fff; border: 1px solid #e4e4ed; border-radius: 0 var(--radius-ui) var(--radius-ui) var(--radius-ui); margin-top: 0; display: flex; flex-direction: column; flex: 1; min-height: 0; overflow: hidden; }
    .timeline { flex: 1; padding: 18px 20px; display: grid; gap: 14px; overflow: auto; min-height: 0; align-content: start; }
    .message { display: flex; }
    .message.right { justify-content: flex-end; }
    .message-stack { max-width: 62%; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
    .message.right .message-stack { align-items: flex-end; }
    .author { font-size: 12px; font-weight: 700; color: #596273; }
    .bubble { background: #f4f4fb; border-radius: var(--radius-ui); padding: 12px 16px; width: fit-content; max-width: 100%; }
    .message.right .bubble { background: #eef8ef; }
    .bubble p { margin: 0; line-height: 1.45; color: #22222d; word-break: break-word; }
    .timestamp { font-size: 12px; color: #8a8a99; }
    .comment-box { padding: 14px 18px; border-top: 1px solid #ededf4; display: flex; gap: 12px; flex: none; }
    .comment-box input { flex: 1; height: 44px; border: 1px solid #dcdce6; padding: 0 14px; font: inherit; }
    .comment-box button { width: 96px; border: 0; border-radius: var(--radius-ui); background: #584cb9; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
    .materials { padding: 20px; overflow: auto; min-height: 0; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 14px 12px; border-bottom: 1px solid #f0f0f5; text-align: left; }
    .empty { padding: 48px 20px; text-align: center; color: #7a7a89; }
    @media (max-width: 1200px) { .info-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  `]
})
export class TicketDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);

  ticket?: TicketDetail;
  tab: 'timeline' | 'materials' | 'tasks' = 'timeline';
  newComment = '';
  actionOpen = false;

  constructor() {
    this.load();
  }

  load() {
    const ticketNumber = this.route.snapshot.paramMap.get('ticketNumber') ?? '';
    this.api.getTicket(ticketNumber).subscribe(data => this.ticket = data);
  }

  reload() {
    this.actionOpen = false;
    this.load();
  }

  sendComment() {
    if (!this.ticket || !this.newComment.trim()) {
      return;
    }
    this.api.addComment(this.ticket.ticketNumber, this.newComment.trim()).subscribe(data => {
      this.ticket = data;
      this.newComment = '';
      this.actionOpen = false;
    });
  }

  copy(value: string) {
    navigator.clipboard.writeText(value);
  }

  attachmentLabel(ticket: TicketDetail) {
    return ticket.attachments.map(item => item.name).join(', ') || 'There is no...';
  }

  prettyStatus(status: string) {
    return ({ SUBMITTED: 'Submitted', IN_ANALYSIS: 'In Analysis', IN_PROGRESS: 'In Progress', RESOLVED: 'Closed', CANCELLED: 'Cancelled', DRAFT: 'Draft' } as Record<string, string>)[status] ?? status;
  }
}
