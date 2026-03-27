import { Component } from '@angular/core';
import { TicketListPageComponent } from './ticket-list-page.component';

@Component({
  standalone: true,
  imports: [TicketListPageComponent],
  template: `<app-ticket-list-page title="Pending Requester Comment" subtitle="Tickets waiting for your response" view="pending-reply" />`
})
export class PendingReplyPageComponent {}
