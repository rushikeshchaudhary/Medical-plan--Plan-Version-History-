import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { Observable, switchMap } from 'rxjs';
import { MedicalPlan } from '../../models/medical-plan.model';
import { MedicalPlanService } from '../../services/medical-plan.service';

@Component({
  selector: 'app-plan-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule
  ],
  template: `
    <div class="plan-detail-container" *ngIf="plan$ | async as plan">
      <div class="header">
        <button mat-icon-button routerLink="/" class="back-button">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>Medical Plan Details</h1>
      </div>

      <mat-card class="plan-card">
        <mat-card-header>
          <div mat-card-avatar class="plan-avatar">
            <mat-icon>medical_services</mat-icon>
          </div>
          <mat-card-title>{{ plan.patientName }}</mat-card-title>
          <mat-card-subtitle>Patient ID: {{ plan.patientId }} | Plan ID: {{ plan.id }}</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <div class="plan-content">
            <h3>Current Plan</h3>
            <div class="plan-text">
              {{ plan.currentText }}
            </div>
          </div>

          <mat-divider></mat-divider>

          <div class="plan-metadata">
            <div class="metadata-row">
              <span class="label">Version:</span>
              <mat-chip color="primary" selected>{{ plan.version }}</mat-chip>
            </div>
            
            <div class="metadata-row">
              <span class="label">Created by:</span>
              <mat-chip color="accent" selected>{{ plan.createdBy }}</mat-chip>
            </div>
            
            <div class="metadata-row">
              <span class="label">Last Modified:</span>
              <span class="value">{{ plan.lastModifiedOn | date:'full' }}</span>
            </div>
          </div>
        </mat-card-content>

        <mat-card-actions>
          <button mat-raised-button color="primary" [routerLink]="['/edit', plan.id]">
            <mat-icon>edit</mat-icon>
            Edit Plan
          </button>
          <button mat-raised-button color="accent" [routerLink]="['/history', plan.id]">
            <mat-icon>history</mat-icon>
            View History
          </button>
          <button mat-button [routerLink]="['/']">
            <mat-icon>list</mat-icon>
            Back to List
          </button>
        </mat-card-actions>
      </mat-card>
    </div>

    <div class="loading-container" *ngIf="!(plan$ | async)">
      <mat-icon>medical_services</mat-icon>
      <p>Loading plan details...</p>
    </div>
  `,
  styles: [`
    .plan-detail-container {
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

    .plan-card {
      margin-bottom: 24px;
    }

    .plan-avatar {
      background-color: #e3f2fd;
      color: #1976d2;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .plan-content {
      margin: 24px 0;
    }

    .plan-content h3 {
      margin: 0 0 16px 0;
      color: #333;
      font-weight: 500;
    }

    .plan-text {
      background-color: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      border-left: 4px solid #1976d2;
      line-height: 1.6;
      font-family: 'Roboto', sans-serif;
      white-space: pre-wrap;
      word-wrap: break-word;
    }

    .plan-metadata {
      margin: 24px 0;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .metadata-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .label {
      font-weight: 500;
      color: #666;
      min-width: 120px;
    }

    .value {
      color: #333;
    }

    mat-card-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px;
      color: #666;
    }

    .loading-container mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
      color: #ccc;
    }

    @media (max-width: 768px) {
      .plan-detail-container {
        padding: 16px;
      }
      
      mat-card-actions {
        flex-direction: column;
      }
      
      mat-card-actions button {
        width: 100%;
      }
    }
  `]
})
export class PlanDetailComponent implements OnInit {
  plan$!: Observable<MedicalPlan | undefined>;

  constructor(
    private route: ActivatedRoute,
    private medicalPlanService: MedicalPlanService
  ) {}

  ngOnInit() {
    this.plan$ = this.route.params.pipe(
      switchMap(params => this.medicalPlanService.getPlanById(+params['id']))
    );
  }
}