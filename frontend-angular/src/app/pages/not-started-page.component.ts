import { Component } from '@angular/core';
import { TicketListPageComponent } from './ticket-list-page.component';

@Component({
  standalone: true,
  imports: [TicketListPageComponent],
  template: `<app-ticket-list-page title="Not started tickets" subtitle="Submitted tickets awaiting processing" view="not-started" />`
})
export class NotStartedPageComponent {}
