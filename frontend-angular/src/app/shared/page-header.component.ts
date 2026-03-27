import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="header">
      <div>
        <h1>{{ title }}</h1>
        <p *ngIf="subtitle">{{ subtitle }}</p>
      </div>
      <button *ngIf="showRefresh" type="button" class="refresh" (click)="refresh()">
        <span class="refresh-icon"></span>
        Refresh
      </button>
    </header>
  `,
  styles: [`
    .header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 20px 24px 0; flex: none; }
    h1 { margin: 0; font-size: 26px; line-height: 1.1; }
    p { margin: 6px 0 0; color: #71717f; font-size: 14px; }
    .refresh { height: 44px; border: 1px solid #dcdce6; background: #fff; border-radius: var(--radius-ui); padding: 0 18px; font: inherit; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 10px; transition: border-color 140ms ease, box-shadow 140ms ease, background 140ms ease, transform 80ms ease; }
    .refresh:hover { border-color: #c9c9da; background: #fcfcff; }
    .refresh:focus-visible { outline: none; border-color: #584cb9; box-shadow: 0 0 0 3px rgba(88, 76, 185, 0.14); }
    .refresh:active { border-color: #584cb9; background: #f3f1ff; box-shadow: inset 0 0 0 1px rgba(88, 76, 185, 0.22); transform: translateY(1px); }
    .refresh-icon { width: 16px; height: 16px; border: 2px solid #22222d; border-right-color: transparent; border-radius: 50%; display: inline-block; position: relative; transform: rotate(-35deg); }
    .refresh-icon::after { content: ''; position: absolute; right: -3px; top: -4px; width: 6px; height: 6px; border-top: 2px solid #22222d; border-right: 2px solid #22222d; transform: rotate(20deg); }
    @media (max-width: 960px) {
      .header { padding: 16px 18px 0; }
      h1 { font-size: 22px; }
    }
  `]
})
export class PageHeaderComponent {
  @Input({ required: true }) title = '';
  @Input() subtitle = '';
  @Input() showRefresh = false;

  refresh() {
    window.location.reload();
  }
}
