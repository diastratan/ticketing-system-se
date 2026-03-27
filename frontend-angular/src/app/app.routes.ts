import { Routes } from '@angular/router';
import { AppShellComponent } from './layout/app-shell.component';
import { DashboardComponent } from './pages/dashboard.component';
import { CreateTicketPageComponent } from './pages/create-ticket-page.component';
import { SearchPageComponent } from './pages/search-page.component';
import { TicketDetailPageComponent } from './pages/ticket-detail-page.component';
import { NotStartedPageComponent } from './pages/not-started-page.component';
import { InProgressPageComponent } from './pages/in-progress-page.component';
import { ClosedPageComponent } from './pages/closed-page.component';
import { PendingReplyPageComponent } from './pages/pending-reply-page.component';

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'tickets/new', component: CreateTicketPageComponent },
      { path: 'tickets/search', component: SearchPageComponent },
      { path: 'tickets/not-started', component: NotStartedPageComponent },
      { path: 'tickets/in-progress', component: InProgressPageComponent },
      { path: 'tickets/closed', component: ClosedPageComponent },
      { path: 'tickets/pending-reply', component: PendingReplyPageComponent },
      { path: 'tickets/:ticketNumber', component: TicketDetailPageComponent }
    ]
  }
];
