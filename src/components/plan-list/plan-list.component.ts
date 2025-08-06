import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { MedicalPlan } from '../../models/medical-plan.model';
import { MedicalPlanService } from '../../services/medical-plan.service';

@Component({
  selector: 'app-plan-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatInputModule,
    MatFormFieldModule,
    FormsModule
  ],
  template: `
    <div class="plan-list-container">
      <div class="header">
        <h1>Medical Plans</h1>
        <button mat-raised-button color="primary" routerLink="/create">
          <mat-icon>add</mat-icon>
          Create New Plan
        </button>
      </div>

      <div class="search-container">
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Search plans...</mat-label>
          <input matInput [(ngModel)]="searchTerm" (input)="onSearch()" placeholder="Patient name or plan content">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
      </div>

      <div class="plans-grid">
        <mat-card *ngFor="let plan of filteredPlans$ | async" class="plan-card">
          <mat-card-header>
            <div mat-card-avatar class="plan-avatar">
              <mat-icon>medical_services</mat-icon>
            </div>
            <mat-card-title>{{ plan.patientName }}</mat-card-title>
            <mat-card-subtitle>Patient ID: {{ plan.patientId }}</mat-card-subtitle>
          </mat-card-header>
          
          <mat-card-content>
            <div class="plan-preview">
              {{ plan.currentText | slice:0:150 }}{{ plan.currentText.length > 150 ? '...' : '' }}
            </div>
            
            <div class="plan-meta">
              <mat-chip-set>
                <mat-chip>Version {{ plan.version }}</mat-chip>
                <mat-chip color="accent" selected>{{ plan.createdBy }}</mat-chip>
              </mat-chip-set>
              
              <div class="last-modified">
                Last modified: {{ plan.lastModifiedOn | date:'short' }}
              </div>
            </div>
          </mat-card-content>
          
          <mat-card-actions>
            <button mat-button color="primary" [routerLink]="['/plan', plan.id]">
              <mat-icon>visibility</mat-icon>
              View
            </button>
            <button mat-button color="accent" [routerLink]="['/edit', plan.id]">
              <mat-icon>edit</mat-icon>
              Edit
            </button>
            <button mat-button [routerLink]="['/history', plan.id]">
              <mat-icon>history</mat-icon>
              History
            </button>
          </mat-card-actions>
        </mat-card>
      </div>

      <div *ngIf="(filteredPlans$ | async)?.length === 0" class="no-plans">
        <mat-icon>medical_services</mat-icon>
        <h3>No medical plans found</h3>
        <p>{{ searchTerm ? 'Try adjusting your search criteria' : 'Create your first medical plan to get started' }}</p>
      </div>
    </div>
  `,
  styles: [`
    .plan-list-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
    }

    .header h1 {
      margin: 0;
      color: #1976d2;
      font-weight: 500;
    }

    .search-container {
      margin-bottom: 24px;
    }

    .search-field {
      width: 100%;
      max-width: 400px;
    }

    .plans-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      gap: 24px;
    }

    .plan-card {
      transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
    }

    .plan-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 16px rgba(0,0,0,0.1);
    }

    .plan-avatar {
      background-color: #e3f2fd;
      color: #1976d2;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .plan-preview {
      margin: 16px 0;
      line-height: 1.5;
      color: #666;
    }

    .plan-meta {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .last-modified {
      font-size: 0.875rem;
      color: #999;
    }

    mat-card-actions {
      display: flex;
      gap: 8px;
    }

    .no-plans {
      text-align: center;
      padding: 48px 24px;
      color: #666;
    }

    .no-plans mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #ccc;
      margin-bottom: 16px;
    }

    @media (max-width: 768px) {
      .plans-grid {
        grid-template-columns: 1fr;
      }
      
      .header {
        flex-direction: column;
        gap: 16px;
        align-items: stretch;
      }
    }
  `]
})
export class PlanListComponent implements OnInit {
  plans$!: Observable<MedicalPlan[]>;
  filteredPlans$!: Observable<MedicalPlan[]>;
  searchTerm = '';

  constructor(private medicalPlanService: MedicalPlanService) {}

  ngOnInit() {
    this.plans$ = this.medicalPlanService.getAllPlans();
    this.filteredPlans$ = this.plans$;
  }

  onSearch() {
    this.filteredPlans$ = this.plans$.pipe(
      map(plans => plans.filter(plan => 
        plan.patientName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        plan.currentText.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        plan.createdBy.toLowerCase().includes(this.searchTerm.toLowerCase())
      ))
    );
  }
}