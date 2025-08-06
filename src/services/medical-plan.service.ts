import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { MedicalPlan, MedicalPlanDiff, Patient, VersionHistory, DiffVisualization } from '../models/medical-plan.model';
import * as DiffMatchPatch from 'diff-match-patch';

@Injectable({
  providedIn: 'root'
})
export class MedicalPlanService {
  private dmp = new DiffMatchPatch.diff_match_patch();
  
  // Mock data storage - in real app, this would be API calls
  private medicalPlans: MedicalPlan[] = [
    {
      id: 1,
      patientId: 23,
      patientName: 'John Smith',
      currentText: 'Take Amoxicillin 500mg three times daily for 7 days. Follow up in 1 week. Monitor for allergic reactions.',
      lastModifiedOn: new Date('2025-08-06'),
      createdBy: 'Dr. Anderson',
      version: 3
    },
    {
      id: 2,
      patientId: 24,
      patientName: 'Sarah Johnson',
      currentText: 'Continue current diabetes medication. Check blood sugar twice daily. Schedule quarterly HbA1c test.',
      lastModifiedOn: new Date('2025-08-05'),
      createdBy: 'Dr. Wilson',
      version: 2
    }
  ];

  private medicalPlanDiffs: MedicalPlanDiff[] = [
    {
      id: 1,
      medicalPlanId: 1,
      version: 1,
      diffDelta: 'Take Amoxicillin 500mg twice daily for 10 days.',
      createdBy: 'Dr. Anderson',
      createdOn: new Date('2025-08-01'),
      changeDescription: 'Initial plan created'
    },
    {
      id: 2,
      medicalPlanId: 1,
      version: 2,
      diffDelta: '@@ -23,5 +23,5 @@\n twice\n- daily for 10\n+ daily for 7\n  days\n@@ -35,0 +35,32 @@\n days.\n+ Follow up in 1 week.\n',
      createdBy: 'Dr. Anderson',
      createdOn: new Date('2025-08-03'),
      changeDescription: 'Reduced duration and added follow-up'
    },
    {
      id: 3,
      medicalPlanId: 1,
      version: 3,
      diffDelta: '@@ -23,5 +23,6 @@\n twice\n+ three times\n- daily\n+ daily\n  for 7\n@@ -67,0 +68,33 @@\n week.\n+ Monitor for allergic reactions.\n',
      createdBy: 'Dr. Anderson',
      createdOn: new Date('2025-08-06'),
      changeDescription: 'Increased frequency and added monitoring note'
    }
  ];

  private patients: Patient[] = [
    {
      id: 23,
      name: 'John Smith',
      dateOfBirth: new Date('1985-03-15'),
      medicalRecordNumber: 'MRN001'
    },
    {
      id: 24,
      name: 'Sarah Johnson',
      dateOfBirth: new Date('1978-11-22'),
      medicalRecordNumber: 'MRN002'
    }
  ];

  private plansSubject = new BehaviorSubject<MedicalPlan[]>(this.medicalPlans);
  public plans$ = this.plansSubject.asObservable();

  getAllPlans(): Observable<MedicalPlan[]> {
    return this.plans$;
  }

  getPlanById(id: number): Observable<MedicalPlan | undefined> {
    const plan = this.medicalPlans.find(p => p.id === id);
    return of(plan);
  }

  getPatients(): Observable<Patient[]> {
    return of(this.patients);
  }

  createPlan(patientId: number, text: string, createdBy: string, changeDescription?: string): Observable<MedicalPlan> {
    const patient = this.patients.find(p => p.id === patientId);
    const newId = Math.max(...this.medicalPlans.map(p => p.id)) + 1;
    
    const newPlan: MedicalPlan = {
      id: newId,
      patientId,
      patientName: patient?.name || 'Unknown Patient',
      currentText: text,
      lastModifiedOn: new Date(),
      createdBy,
      version: 1
    };

    // Create initial diff entry
    const initialDiff: MedicalPlanDiff = {
      id: Math.max(...this.medicalPlanDiffs.map(d => d.id)) + 1,
      medicalPlanId: newId,
      version: 1,
      diffDelta: text,
      createdBy,
      createdOn: new Date(),
      changeDescription: changeDescription || 'Initial plan created'
    };

    this.medicalPlans.push(newPlan);
    this.medicalPlanDiffs.push(initialDiff);
    this.plansSubject.next([...this.medicalPlans]);

    return of(newPlan);
  }

  updatePlan(planId: number, newText: string, updatedBy: string, changeDescription?: string): Observable<MedicalPlan> {
    const planIndex = this.medicalPlans.findIndex(p => p.id === planId);
    if (planIndex === -1) {
      throw new Error('Plan not found');
    }

    const currentPlan = this.medicalPlans[planIndex];
    const oldText = currentPlan.currentText;
    
    // Generate diff
    const diffs = this.dmp.diff_main(oldText, newText);
    this.dmp.diff_cleanupSemantic(diffs);
    const patches = this.dmp.patch_make(oldText, diffs);
    const diffDelta = this.dmp.patch_toText(patches);

    // Update plan
    const updatedPlan: MedicalPlan = {
      ...currentPlan,
      currentText: newText,
      lastModifiedOn: new Date(),
      version: currentPlan.version + 1
    };

    // Create diff entry
    const newDiff: MedicalPlanDiff = {
      id: Math.max(...this.medicalPlanDiffs.map(d => d.id)) + 1,
      medicalPlanId: planId,
      version: updatedPlan.version,
      diffDelta,
      createdBy: updatedBy,
      createdOn: new Date(),
      changeDescription
    };

    this.medicalPlans[planIndex] = updatedPlan;
    this.medicalPlanDiffs.push(newDiff);
    this.plansSubject.next([...this.medicalPlans]);

    return of(updatedPlan);
  }

  getVersionHistory(planId: number): Observable<VersionHistory[]> {
    const planDiffs = this.medicalPlanDiffs
      .filter(d => d.medicalPlanId === planId)
      .sort((a, b) => a.version - b.version);

    const history: VersionHistory[] = [];
    let currentText = '';

    for (const diff of planDiffs) {
      if (diff.version === 1) {
        // First version is the full text
        currentText = diff.diffDelta;
      } else {
        // Apply patch to get the text at this version
        const patches = this.dmp.patch_fromText(diff.diffDelta);
        const result = this.dmp.patch_apply(patches, currentText);
        currentText = result[0];
      }

      // Generate visual diffs for this version
      let visualDiffs: DiffVisualization[] = [];
      if (diff.version > 1) {
        const prevDiff = planDiffs.find(d => d.version === diff.version - 1);
        if (prevDiff) {
          let prevText = '';
          if (diff.version === 2) {
            prevText = planDiffs[0].diffDelta;
          } else {
            // Reconstruct previous version
            let tempText = planDiffs[0].diffDelta;
            for (let i = 1; i < diff.version - 1; i++) {
              const tempDiff = planDiffs.find(d => d.version === i + 1);
              if (tempDiff) {
                const tempPatches = this.dmp.patch_fromText(tempDiff.diffDelta);
                const tempResult = this.dmp.patch_apply(tempPatches, tempText);
                tempText = tempResult[0];
              }
            }
            prevText = tempText;
          }
          
          const diffs = this.dmp.diff_main(prevText, currentText);
          this.dmp.diff_cleanupSemantic(diffs);
          
          visualDiffs = diffs.map(([operation, text]) => ({
            type: operation === 1 ? 'insert' : operation === -1 ? 'delete' : 'equal',
            text
          }));
        }
      }

      history.push({
        version: diff.version,
        text: currentText,
        createdBy: diff.createdBy,
        createdOn: diff.createdOn,
        changeDescription: diff.changeDescription,
        diffs: visualDiffs
      });
    }

    return of(history);
  }

  rollbackToVersion(planId: number, targetVersion: number, rolledBackBy: string): Observable<MedicalPlan> {
    const history = this.medicalPlanDiffs
      .filter(d => d.medicalPlanId === planId && d.version <= targetVersion)
      .sort((a, b) => a.version - b.version);

    if (history.length === 0) {
      throw new Error('Version not found');
    }

    // Reconstruct text at target version
    let reconstructedText = history[0].diffDelta;
    for (let i = 1; i < history.length; i++) {
      const patches = this.dmp.patch_fromText(history[i].diffDelta);
      const result = this.dmp.patch_apply(patches, reconstructedText);
      reconstructedText = result[0];
    }

    // Update plan with rollback
    return this.updatePlan(planId, reconstructedText, rolledBackBy, `Rolled back to version ${targetVersion}`);
  }
}