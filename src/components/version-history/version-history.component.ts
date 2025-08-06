import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { Observable, switchMap } from 'rxjs';
import { VersionHistory } from '../../models/medical-plan.model';
import { MedicalPlanService } from '../../services/medical-plan.service';
import { RollbackConfirmDialogComponent } from '../rollback-confirm-dialog/rollback-confirm-dialog.component';

@Component({
  selector: 'app-version-history',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatExpansionModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  template: `
    <div class="history-container">
      <div class="header">
        <button mat-icon-button routerLink="/" class="back-button">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>Version History</h1>
      </div>

      <div class="timeline" *ngIf="history$ | async as history">
        <mat-accordion multi="true">
          <mat-expansion-panel 
            *ngFor="let version of history; let i = index" 
            [expanded]="i === 0"
            class="version-panel">
            
            <mat-expansion-panel-header>
              <mat-panel-title>
                <div class="version-header">
                  <mat-chip color="primary" selected>Version {{ version.version }}</mat-chip>
                  <span class="version-info">
                    by {{ version.createdBy }} • {{ version.createdOn | date:'short' }}
                  </span>
                </div>
              </mat-panel-title>
              <mat-panel-description *ngIf="version.changeDescription">
                {{ version.changeDescription }}
              </mat-panel-description>
            </mat-expansion-panel-header>

            <div class="version-content">
              <div class="version-text">
                <h4>Full Text at This Version</h4>
                <div class="text-content">
                  {{ version.text }}
                </div>
              </div>

              <div class="changes-section" *ngIf="version.diffs.length > 0">
                <h4>Changes Made</h4>
                <div class="diff-visualization">
                  <span 
                    *ngFor="let diff of version.diffs"
                    [ngClass]="{
                      'diff-equal': diff.type === 'equal',
                      'diff-insert': diff.type === 'insert',
                      'diff-delete': diff.type === 'delete'
                    }">{{ diff.text }}</span>
                </div>
              </div>

              <div class="version-actions" *ngIf="i > 0">
                <button 
                  mat-raised-button 
                  color="warn"
                  (click)="confirmRollback(version.version)">
                  <mat-icon>restore</mat-icon>
                  Rollback to This Version
                </button>
              </div>
            </div>
          </mat-expansion-panel>
        </mat-accordion>
      </div>

      <div class="loading-container" *ngIf="!(history$ | async)">
        <mat-icon>history</mat-icon>
        <p>Loading version history...</p>
      </div>
    </div>
  `,
  styles: [`
    .history-container {
      padding: 24px;
      max-width: 1000px;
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

    .timeline {
      position: relative;
    }

    .version-panel {
      margin-bottom: 16px;
      border-left: 4px solid #e0e0e0;
      transition: border-color 0.3s ease;
    }

    .version-panel.mat-expanded {
      border-left-color: #1976d2;
    }

    .version-header {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 1;
    }

    .version-info {
      color: #666;
      font-size: 0.875rem;
    }

    .version-content {
      padding: 16px 0;
    }

    .version-text {
      margin-bottom: 24px;
    }

    .version-text h4 {
      margin: 0 0 12px 0;
      color: #333;
      font-weight: 500;
    }

    .text-content {
      background-color: #f8f9fa;
      padding: 16px;
      border-radius: 8px;
      border-left: 4px solid #28a745;
      line-height: 1.6;
      white-space: pre-wrap;
      word-wrap: break-word;
    }

    .changes-section {
      margin-bottom: 24px;
    }

    .changes-section h4 {
      margin: 0 0 12px 0;
      color: #333;
      font-weight: 500;
    }

    .diff-visualization {
      background-color: #f8f9fa;
      padding: 16px;
      border-radius: 8px;
      border-left: 4px solid #ffc107;
      line-height: 1.6;
      white-space: pre-wrap;
      word-wrap: break-word;
    }

    .diff-equal {
      background-color: transparent;
    }

    .diff-insert {
      background-color: #d4edda;
      color: #155724;
      padding: 2px 4px;
      border-radius: 3px;
    }

    .diff-delete {
      background-color: #f8d7da;
      color: #721c24;
      text-decoration: line-through;
      padding: 2px 4px;
      border-radius: 3px;
    }

    .version-actions {
      display: flex;
      gap: 12px;
      padding-top: 16px;
      border-top: 1px solid #e0e0e0;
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
      .history-container {
        padding: 16px;
      }
      
      .version-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
      }
    }
  `]
})
export class VersionHistoryComponent implements OnInit {
  history$!: Observable<VersionHistory[]>;
  planId!: number;

  constructor(
    private route: ActivatedRoute,
    private medicalPlanService: MedicalPlanService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.history$ = this.route.params.pipe(
      switchMap(params => {
        this.planId = +params['id'];
        return this.medicalPlanService.getVersionHistory(this.planId);
      })
    );
  }

  confirmRollback(version: number) {
    const dialogRef = this.dialog.open(RollbackConfirmDialogComponent, {
      width: '400px',
      data: { version }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.performRollback(version, result.rolledBackBy);
      }
    });
  }

  private performRollback(version: number, rolledBackBy: string) {
    this.medicalPlanService.rollbackToVersion(this.planId, version, rolledBackBy).subscribe({
      next: () => {
        this.snackBar.open(
          `Successfully rolled back to version ${version}`,
          'Close',
          { duration: 3000 }
        );
        // Refresh the history
        this.history$ = this.medicalPlanService.getVersionHistory(this.planId);
      },
      error: (error) => {
        this.snackBar.open(
          `Error rolling back: ${error.message}`,
          'Close',
          { duration: 5000 }
        );
      }
    });
  }
}