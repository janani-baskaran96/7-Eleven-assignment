import { Routes } from '@angular/router';
import { StoreListComponent } from './components/store-list/store-list.component';
import { StoreDetailComponent } from './components/store-detail/store-detail.component';
import { InsightsComponent } from './components/insights/insights.component';
import { ChatComponent } from './components/chat/chat.component';

export const routes: Routes = [
  { path: '', redirectTo: 'stores', pathMatch: 'full' },
  { path: 'stores', component: StoreListComponent },
  { path: 'stores/:id', component: StoreDetailComponent },
  { path: 'insights', component: InsightsComponent },
  { path: 'chat', component: ChatComponent }
];
