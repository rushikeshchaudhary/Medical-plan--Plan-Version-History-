import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-rollback-confirm-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <mat-icon color="warn">warning</mat-icon>
        <h2 mat-dialog-title>Confirm Rollback</h2>
      </div>
      
      <mat-dialog-content>
        <p class="warning-text">
          Are you sure you want to rollback to version {{ data.version }}? 
          This will create a new version with the content from version {{ data.version }}.
        </p>
        
        <form [formGroup]="rollbackForm">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Your Name</mat-label>
            <input matInput formControlName="rolledBackBy" placeholder="Dr. Smith">
            <mat-error *ngIf="rollbackForm.get('rolledBackBy')?.hasError('required')">
              Please enter your name
            </mat-error>
          </mat-form-field>
        </form>
      </mat-dialog-content>
      
      <mat-dialog-actions>
        <button mat-button (click)="onCancel()">
          <mat-icon>cancel</mat-icon>
          Cancel
        </button>
        <button 
          mat-raised-button 
          color="warn" 
          (click)="onConfirm()"
          [disabled]="rollbackForm.invalid">
          <mat-icon>restore</mat-icon>
          Confirm Rollback
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 8px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
    }

    .dialog-header h2 {
      margin: 0;
      color: #d32f2f;
    }

    .warning-text {
      margin-bottom: 24px;
      color: #666;
      line-height: 1.5;
    }

    .full-width {
      width: 100%;
    }

    mat-dialog-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 24px;
    }
  `]
})
export class RollbackConfirmDialogComponent {
  rollbackForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<RollbackConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { version: number }
  ) {
    this.rollbackForm = this.fb.group({
      rolledBackBy: ['', Validators.required]
    });
  }

  onCancel() {
    this.dialogRef.close();
  }

  onConfirm() {
    if (this.rollbackForm.valid) {
      this.dialogRef.close({
        rolledBackBy: this.rollbackForm.value.rolledBackBy
      });
    }
  }
}