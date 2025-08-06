import { Routes } from '@angular/router';
import { PlanListComponent } from './components/plan-list/plan-list.component';
import { PlanDetailComponent } from './components/plan-detail/plan-detail.component';
import { PlanFormComponent } from './components/plan-form/plan-form.component';
import { VersionHistoryComponent } from './components/version-history/version-history.component';

export const routes: Routes = [
  { path: '', component: PlanListComponent },
  { path: 'create', component: PlanFormComponent },
  { path: 'plan/:id', component: PlanDetailComponent },
  { path: 'edit/:id', component: PlanFormComponent },
  { path: 'history/:id', component: VersionHistoryComponent },
  { path: '**', redirectTo: '' }
];