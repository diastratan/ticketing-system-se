import { Component } from '@angular/core';
import { TicketListPageComponent } from './ticket-list-page.component';

@Component({
  standalone: true,
  imports: [TicketListPageComponent],
  template: `<app-ticket-list-page title="Closed tickets" subtitle="Resolved and cancelled tickets" view="closed" />`
})
export class ClosedPageComponent {}
