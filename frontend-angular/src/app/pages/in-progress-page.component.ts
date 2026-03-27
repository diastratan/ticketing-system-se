import { Component } from '@angular/core';
import { TicketListPageComponent } from './ticket-list-page.component';

@Component({
  standalone: true,
  imports: [TicketListPageComponent],
  template: `<app-ticket-list-page title="In progress tickets" subtitle="Tickets currently being worked on" view="in-progress" />`
})
export class InProgressPageComponent {}
