export interface MedicalPlan {
  id: number;
  patientId: number;
  patientName: string;
  currentText: string;
  lastModifiedOn: Date;
  createdBy: string;
  version: number;
}

export interface MedicalPlanDiff {
  id: number;
  medicalPlanId: number;
  version: number;
  diffDelta: string;
  createdBy: string;
  createdOn: Date;
  changeDescription?: string;
}

export interface Patient {
  id: number;
  name: string;
  dateOfBirth: Date;
  medicalRecordNumber: string;
}

export interface DiffVisualization {
  type: 'equal' | 'insert' | 'delete';
  text: string;
}

export interface VersionHistory {
  version: number;
  text: string;
  createdBy: string;
  createdOn: Date;
  changeDescription?: string;
  diffs: DiffVisualization[];
}