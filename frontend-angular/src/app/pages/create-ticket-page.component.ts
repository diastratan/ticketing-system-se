import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../core/api.service';
import { Plant } from '../core/models';
import { PageHeaderComponent } from '../shared/page-header.component';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="New ticket" subtitle="Create a new maintenance ticket" />
    <section class="page">
      <div class="stepper">
        <div *ngFor="let label of steps; let i = index" class="step">
          <div class="dot" [class.active]="i <= step">{{ i + 1 }}</div>
          <span>{{ label }}</span>
        </div>
      </div>

      <form class="form-card" [formGroup]="form" (ngSubmit)="submit()">
        <ng-container [ngSwitch]="step">
          <div *ngSwitchCase="0" class="grid">
            <label><span>Plant *</span><select formControlName="plantName"><option value="">Select plant</option><option *ngFor="let plant of plants" [value]="plant.name">{{ plant.name }}</option></select></label>
            <label><span>Priority *</span><select formControlName="priority"><option value="">Select priority</option><option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>CRITICAL</option></select></label>
            <label class="full"><span>Reason *</span><select formControlName="ticketType"><option value="">Select reason</option><option>Activation</option><option>Material request</option><option>Additional requester</option><option>Downgrading</option></select></label>
            <label class="full"><span>Are you raising the ticket for another customer?</span><select formControlName="anotherCustomer"><option>No</option><option>Yes</option></select></label>
            <div class="section-title full">Location details</div>
            <label><span>Site / Base / Location name</span><input formControlName="siteName" placeholder="Enter site or location name" /></label>
            <label><span>Platform / Equipment number</span><input formControlName="equipmentNumber" placeholder="Enter platform or equipment number" /></label>
          </div>
          <div *ngSwitchCase="1" class="grid">
            <div class="full section-copy">Add one or more materials if this request needs specific items.</div>
            <button class="secondary" type="button" (click)="materialDialogOpen = true">Add materials</button>
            <div formArrayName="materials" class="full material-list" *ngIf="materials.length; else noMaterials">
              <div class="material-header">
                <span>Material</span>
                <span>Quantity</span>
                <span></span>
              </div>
              <div class="material-row" *ngFor="let group of materials.controls; let i = index" [formGroupName]="i">
                <div class="material-name">{{ group.get('name')?.value }}</div>
                <div class="material-qty">{{ group.get('quantity')?.value }}</div>
                <button type="button" class="delete-button" (click)="removeMaterial(i)" aria-label="Delete material" title="Delete material">
                  <span class="trash-icon" aria-hidden="true"></span>
                </button>
              </div>
            </div>
            <ng-template #noMaterials>
              <div class="empty-materials full">No materials added yet.</div>
            </ng-template>
          </div>
          <div *ngSwitchCase="2" class="grid">
            <label class="full"><span>Description *</span><textarea rows="6" formControlName="description" placeholder="Describe the issue or request"></textarea></label>
            <div class="full attachment-block">
              <span>Attachments</span>
              <input #fileInput type="file" multiple hidden (change)="onFilesSelected($event)" />
              <button type="button" class="attachment-trigger" (click)="openFilePicker()">
                <span class="attachment-icon" aria-hidden="true"></span>
                Add attachment
              </button>
              <div class="attachment-list" *ngIf="attachments.length; else noAttachments">
                <div class="attachment-item" *ngFor="let item of attachments; let i = index">
                  <span class="attachment-name">{{ item.name }}</span>
                  <button type="button" class="delete-button" (click)="removeAttachment(i)" aria-label="Delete attachment" title="Delete attachment">
                    <span class="trash-icon" aria-hidden="true"></span>
                  </button>
                </div>
              </div>
              <ng-template #noAttachments>
                <div class="empty-materials">No attachments added yet.</div>
              </ng-template>
            </div>
          </div>
          <div *ngSwitchDefault class="review">
            <div class="review-group">
              <h3>Basic info</h3>
              <div><strong>Plant:</strong> {{ form.value.plantName }}</div>
              <div><strong>Priority:</strong> {{ form.value.priority }}</div>
              <div><strong>Reason:</strong> {{ form.value.ticketType }}</div>
              <div><strong>Another customer:</strong> {{ form.value.anotherCustomer }}</div>
              <div><strong>Location:</strong> {{ form.value.siteName || 'Not provided' }}</div>
              <div><strong>Equipment:</strong> {{ form.value.equipmentNumber || 'Not provided' }}</div>
            </div>
            <div class="review-group">
              <h3>Description & files</h3>
              <div><strong>Description:</strong> {{ form.value.description }}</div>
              <div><strong>Attachments:</strong> {{ attachmentNames() }}</div>
            </div>
          </div>
        </ng-container>

        <div class="actions">
          <button type="button" class="link" (click)="back()" *ngIf="step > 0">Previous</button>
          <span *ngIf="step === 0"></span>
          <button *ngIf="step < 3" type="button" class="primary" (click)="next()" [disabled]="!canProceed()">Next</button>
          <button *ngIf="step === 3" type="submit" class="primary">Submit</button>
        </div>
      </form>

      <div class="modal-backdrop" *ngIf="materialDialogOpen" (click)="closeMaterialDialog()">
        <div class="modal" (click)="$event.stopPropagation()">
          <h3>Add materials</h3>
          <p>Paste one material per line using the format: material name, then quantity at the end.</p>
          <textarea [(ngModel)]="materialDraft" rows="8" placeholder="Bearing kit 2&#10;Rotor bolt set 12&#10;Cable tie pack 5"></textarea>
          <div class="modal-actions">
            <button type="button" class="link-button" (click)="closeMaterialDialog()">Cancel</button>
            <button type="button" class="primary" (click)="applyMaterials()">Add</button>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page { padding: 58px 24px 24px; height: calc(100dvh - 84px); overflow: hidden; display: flex; flex-direction: column; }
    .stepper { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 28px; max-width: 920px; width: 100%; margin: 0 auto 28px; }
    .step { text-align: center; position: relative; display: grid; justify-items: center; }
    .step::after { content: ''; position: absolute; height: 2px; background: #e5e5ef; width: calc(100% - 52px); left: calc(50% + 26px); top: 19px; }
    .step:last-child::after { display: none; }
    .dot { width: 40px; height: 40px; margin: 0 auto 10px; border-radius: 50%; display: grid; place-items: center; background: #fff; border: 1px solid #dcdce6; color: #7a7a89; position: relative; z-index: 1; }
    .dot.active { background: #584cb9; color: #fff; border-color: #584cb9; }
    .step span { font-size: 14px; color: #6e6e7c; font-weight: 600; }
    .form-card { max-width: 980px; width: 100%; margin: 0 auto; background: #fff; border: 1px solid #e4e4ed; border-radius: var(--radius-ui); padding: 24px; overflow: auto; min-height: 0; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
    .full { grid-column: 1 / -1; }
    .section-title { margin-top: 6px; padding-top: 18px; border-top: 1px solid #ededf4; font-size: 15px; font-weight: 700; color: #2c2c37; }
    .section-copy { color: #6e6e7c; font-size: 14px; margin-bottom: -2px; }
    label span { display: block; margin-bottom: 8px; font-weight: 600; }
    input, select, textarea { width: 100%; border: 1px solid #dcdce6; border-radius: var(--radius-ui); padding: 14px 16px; font: inherit; background: #fff; }
    select { background-image: var(--select-arrow); background-repeat: no-repeat; background-position: right 16px center; background-size: 12px 8px; padding-right: 46px; }
    .material-list { display: grid; gap: 12px; }
    .material-header { display: grid; grid-template-columns: 1fr 140px 100px; gap: 12px; align-items: center; padding: 0 14px; color: #6e6e7c; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; }
    .material-row { display: grid; grid-template-columns: 1fr 140px 100px; gap: 12px; align-items: center; padding: 12px 14px; border: 1px solid #ececf2; border-radius: var(--radius-ui); background: #fafafe; }
    .material-name, .material-qty { color: #2c2c37; }
    .material-qty { font-weight: 600; color: #584cb9; }
    .delete-button { width: 40px; height: 40px; justify-self: end; border: 1px solid #ddddeb; border-radius: 12px; background: #fff; cursor: pointer; display: grid; place-items: center; transition: border-color 140ms ease, background 140ms ease; }
    .delete-button:hover { border-color: #d1cdef; background: #f8f6ff; }
    .trash-icon { width: 14px; height: 14px; position: relative; display: inline-block; border: 2px solid #7b76a7; border-top: 0; border-radius: 0 0 3px 3px; }
    .trash-icon::before { content: ''; position: absolute; left: -3px; top: -4px; width: 16px; height: 2px; background: #7b76a7; border-radius: 999px; }
    .trash-icon::after { content: ''; position: absolute; left: 3px; top: 2px; width: 2px; height: 6px; background: #7b76a7; box-shadow: 4px 0 0 #7b76a7; }
    .attachment-block { display: grid; gap: 12px; }
    .attachment-trigger { width: fit-content; height: 46px; padding: 0 18px; border: 1px solid #dcdce6; border-radius: var(--radius-ui); background: #fff; display: inline-flex; align-items: center; gap: 10px; font: inherit; font-weight: 600; cursor: pointer; }
    .attachment-trigger:hover { border-color: #d1cdef; background: #f8f6ff; }
    .attachment-icon { width: 12px; height: 18px; position: relative; display: inline-block; border: 2px solid #584cb9; border-top-color: transparent; border-radius: 8px; transform: rotate(42deg); box-sizing: border-box; margin-right: 2px; }
    .attachment-icon::before { content: ''; position: absolute; inset: 2px; border: 2px solid #584cb9; border-top-color: transparent; border-radius: 8px; }
    .attachment-list { display: grid; gap: 10px; }
    .attachment-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; border: 1px solid #ececf2; border-radius: var(--radius-ui); background: #fafafe; }
    .attachment-name { color: #2c2c37; }
    .empty-materials { padding: 20px; border: 1px dashed #d9d9e6; border-radius: var(--radius-ui); color: #7a7a89; text-align: center; background: #fcfcff; }
    .secondary, .primary { height: 46px; border-radius: var(--radius-ui); padding: 0 18px; border: 0; font: inherit; font-weight: 600; cursor: pointer; }
    .secondary { background: #efedff; color: #584cb9; width: fit-content; }
    .primary { background: #584cb9; color: #fff; }
    .primary[disabled] { opacity: 0.45; cursor: not-allowed; }
    .link { height: 46px; padding: 0 18px; border: 1px solid #dcdce6; border-radius: var(--radius-ui); background: #fff; color: #6e6e7c; font: inherit; font-weight: 600; cursor: pointer; }
    .link:hover { border-color: #cfcfdb; background: #fcfcff; }
    .actions { display: flex; justify-content: space-between; align-items: center; margin-top: 28px; padding-top: 20px; border-top: 1px solid #ededf4; }
    .review { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; color: #3a3a46; }
    .review-group { border: 1px solid #ededf4; border-radius: var(--radius-ui); padding: 18px; display: grid; gap: 10px; }
    .review-group h3 { margin: 0 0 6px; font-size: 16px; color: #584cb9; }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(26, 26, 35, 0.38); display: grid; place-items: center; padding: 24px; z-index: 20; }
    .modal { width: min(560px, 100%); background: #fff; border-radius: var(--radius-ui); padding: 24px; box-shadow: 0 20px 50px rgba(20, 20, 30, 0.18); display: grid; gap: 14px; }
    .modal h3 { margin: 0; font-size: 22px; color: #2c2c37; }
    .modal p { margin: 0; color: #6e6e7c; line-height: 1.45; }
    .modal textarea { resize: vertical; min-height: 180px; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 12px; }
    .link-button { height: 46px; padding: 0 18px; border: 1px solid #dcdce6; background: #fff; border-radius: var(--radius-ui); font: inherit; cursor: pointer; }
    @media (max-width: 960px) {
      .page { padding: 36px 18px 18px; }
      .stepper { gap: 12px; margin-bottom: 18px; }
      .step span { font-size: 12px; }
      .grid { grid-template-columns: 1fr; }
      .material-row { grid-template-columns: 1fr; }
      .review { grid-template-columns: 1fr; }
    }
  `]
})
export class CreateTicketPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;

  plants: Plant[] = [];
  step = 0;
  steps = ['Basic Info', 'Materials', 'Description & Files', 'Review'];
  materialDialogOpen = false;
  materialDraft = '';

  form = this.fb.group({
    plantName: ['', Validators.required],
    priority: ['', Validators.required],
    ticketType: ['', Validators.required],
    anotherCustomer: ['No', Validators.required],
    title: [''],
    description: ['', Validators.required],
    requesterName: ['Diana Stratan', Validators.required],
    requesterEmail: ['diana.stratan@company.com', [Validators.required, Validators.email]],
    siteName: ['', Validators.required],
    equipmentNumber: ['', Validators.required],
    materials: this.fb.array([]),
    attachments: this.fb.nonNullable.control<{ name: string; size: string }[]>([]),
    status: ['SUBMITTED', Validators.required],
  });

  get materials() {
    return this.form.get('materials') as FormArray;
  }

  get attachments() {
    return this.form.get('attachments')?.value ?? [];
  }

  constructor() {
    this.api.getPlants().subscribe(data => this.plants = data);
  }

  removeMaterial(index: number) {
    this.materials.removeAt(index);
  }

  next() {
    if (this.step < 3 && this.canProceed()) {
      this.step += 1;
    }
  }

  back() {
    if (this.step > 0) {
      this.step -= 1;
    }
  }

  canProceed() {
    if (this.step === 0) {
      return ['plantName', 'priority', 'ticketType', 'anotherCustomer', 'siteName', 'equipmentNumber']
        .every(field => this.form.get(field)?.valid);
    }

    if (this.step === 1) {
      return this.materials.length > 0;
    }

    if (this.step === 2) {
      return !!this.form.get('description')?.valid;
    }

    return true;
  }

  closeMaterialDialog() {
    this.materialDialogOpen = false;
    this.materialDraft = '';
  }

  openFilePicker() {
    this.fileInput?.nativeElement.click();
  }

  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    const next = [
      ...this.attachments,
      ...files.map(file => ({
        name: file.name,
        size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      })),
    ];
    this.form.patchValue({ attachments: next });
    input.value = '';
  }

  removeAttachment(index: number) {
    const next = [...this.attachments];
    next.splice(index, 1);
    this.form.patchValue({ attachments: next });
  }

  applyMaterials() {
    const rows = this.materialDraft
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        const match = line.match(/^(.*?)(\s+)(\d+(?:[.,]\d+)?)$/);
        if (!match) {
          return null;
        }

        return {
          name: match[1].trim(),
          quantity: match[3].replace(',', '.').trim(),
        };
      })
      .filter((item): item is { name: string; quantity: string } => !!item && !!item.name && !!item.quantity);

    if (!rows.length) {
      return;
    }

    this.materials.clear();
    rows.forEach(item => {
      this.materials.push(this.fb.group({ name: [item.name], quantity: [item.quantity] }));
    });
    this.closeMaterialDialog();
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = {
      ...this.form.getRawValue(),
      title: this.buildGeneratedTitle(),
    };

    this.api.createTicket(payload as any).subscribe(ticket => {
      this.router.navigate(['/tickets', ticket.ticketNumber]);
    });
  }

  private buildGeneratedTitle() {
    const reason = this.form.get('ticketType')?.value?.toString().trim();
    const plant = this.form.get('plantName')?.value?.toString().trim();
    const description = this.form.get('description')?.value?.toString().trim();

    if (reason && plant) {
      return `${reason} - ${plant}`;
    }

    if (reason) {
      return reason;
    }

    return description ? description.slice(0, 80) : 'New ticket';
  }

  attachmentNames() {
    return this.attachments.map((item: { name: string }) => item.name).join(', ') || 'No attachments';
  }
}
