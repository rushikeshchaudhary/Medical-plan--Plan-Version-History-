import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { Observable, switchMap } from 'rxjs';
import { MedicalPlan, Patient } from '../../models/medical-plan.model';
import { MedicalPlanService } from '../../services/medical-plan.service';

@Component({
  selector: 'app-plan-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule
  ],
  template: `
    <div class="form-container">
      <div class="header">
        <button mat-icon-button (click)="goBack()" class="back-button">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>{{ isEditMode ? 'Edit Medical Plan' : 'Create New Medical Plan' }}</h1>
      </div>

      <mat-card class="form-card">
        <mat-card-content>
          <form [formGroup]="planForm" (ngSubmit)="onSubmit()">
            <div class="form-row">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Patient</mat-label>
                <mat-select formControlName="patientId" [disabled]="isEditMode">
                  <mat-option *ngFor="let patient of patients$ | async" [value]="patient.id">
                    {{ patient.name }} ({{ patient.medicalRecordNumber }})
                  </mat-option>
                </mat-select>
                <mat-error *ngIf="planForm.get('patientId')?.hasError('required')">
                  Please select a patient
                </mat-error>
              </mat-form-field>
            </div>

            <div class="form-row">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Medical Plan</mat-label>
                <textarea 
                  matInput 
                  formControlName="planText"
                  rows="8"
                  placeholder="Enter the medical plan details...">
                </textarea>
                <mat-hint>Describe the treatment plan, medications, follow-up instructions, etc.</mat-hint>
                <mat-error *ngIf="planForm.get('planText')?.hasError('required')">
                  Medical plan text is required
                </mat-error>
                <mat-error *ngIf="planForm.get('planText')?.hasError('minlength')">
                  Plan must be at least 10 characters long
                </mat-error>
              </mat-form-field>
            </div>

            <div class="form-row">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Created/Modified By</mat-label>
                <input matInput formControlName="createdBy" placeholder="Dr. Smith">
                <mat-error *ngIf="planForm.get('createdBy')?.hasError('required')">
                  Please enter the provider name
                </mat-error>
              </mat-form-field>
            </div>

            <div class="form-row" *ngIf="isEditMode">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Change Description (Optional)</mat-label>
                <input matInput formControlName="changeDescription" placeholder="Brief description of changes made">
                <mat-hint>Help track what was changed in this version</mat-hint>
              </mat-form-field>
            </div>

            <div class="form-actions">
              <button mat-button type="button" (click)="goBack()">
                <mat-icon>cancel</mat-icon>
                Cancel
              </button>
              <button 
                mat-raised-button 
                color="primary" 
                type="submit"
                [disabled]="planForm.invalid || isSubmitting">
                <mat-icon>{{ isEditMode ? 'save' : 'add' }}</mat-icon>
                {{ isEditMode ? 'Update Plan' : 'Create Plan' }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .form-container {
      padding: 24px;
      max-width: 800px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      align-items: center;
      margin-bottom: 24px;
      gap: 16px;
    }

    .header h1 {
      margin: 0;
      color: #1976d2;
      font-weight: 500;
    }

    .back-button {
      color: #1976d2;
    }

    .form-card {
      margin-bottom: 24px;
    }

    .form-row {
      margin-bottom: 20px;
    }

    .full-width {
      width: 100%;
    }

    .form-actions {
      display: flex;
      gap: 16px;
      justify-content: flex-end;
      margin-top: 32px;
      padding-top: 16px;
      border-top: 1px solid #e0e0e0;
    }

    textarea {
      min-height: 120px;
      resize: vertical;
    }

    @media (max-width: 768px) {
      .form-container {
        padding: 16px;
      }
      
      .form-actions {
        flex-direction: column-reverse;
      }
      
      .form-actions button {
        width: 100%;
      }
    }
  `]
})
export class PlanFormComponent implements OnInit {
  planForm!: FormGroup;
  patients$!: Observable<Patient[]>;
  isEditMode = false;
  isSubmitting = false;
  planId?: number;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private medicalPlanService: MedicalPlanService,
    private snackBar: MatSnackBar
  ) {
    this.createForm();
  }

  ngOnInit() {
    this.patients$ = this.medicalPlanService.getPatients();
    
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.planId = +params['id'];
        this.loadPlan(this.planId);
      }
    });
  }

  private createForm() {
    this.planForm = this.fb.group({
      patientId: ['', Validators.required],
      planText: ['', [Validators.required, Validators.minLength(10)]],
      createdBy: ['', Validators.required],
      changeDescription: ['']
    });
  }

  private loadPlan(id: number) {
    this.medicalPlanService.getPlanById(id).subscribe(plan => {
      if (plan) {
        this.planForm.patchValue({
          patientId: plan.patientId,
          planText: plan.currentText,
          createdBy: plan.createdBy
        });
      }
    });
  }

  onSubmit() {
    if (this.planForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formValue = this.planForm.value;

      const operation = this.isEditMode
        ? this.medicalPlanService.updatePlan(
            this.planId!,
            formValue.planText,
            formValue.createdBy,
            formValue.changeDescription
          )
        : this.medicalPlanService.createPlan(
            formValue.patientId,
            formValue.planText,
            formValue.createdBy,
            formValue.changeDescription
          );

      operation.subscribe({
        next: (plan) => {
          this.snackBar.open(
            `Medical plan ${this.isEditMode ? 'updated' : 'created'} successfully!`,
            'Close',
            { duration: 3000 }
          );
          this.router.navigate(['/plan', plan.id]);
        },
        error: (error) => {
          this.snackBar.open(
            `Error ${this.isEditMode ? 'updating' : 'creating'} plan: ${error.message}`,
            'Close',
            { duration: 5000 }
          );
          this.isSubmitting = false;
        }
      });
    }
  }

  goBack() {
    if (this.isEditMode && this.planId) {
      this.router.navigate(['/plan', this.planId]);
    } else {
      this.router.navigate(['/']);
    }
  }
}