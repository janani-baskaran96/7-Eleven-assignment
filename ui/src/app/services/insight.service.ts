import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { InsightsOverview } from '../models/store.model';

@Injectable({ providedIn: 'root' })
export class InsightService {

  constructor(private http: HttpClient) {}

  getOverview(): Observable<InsightsOverview> {
    return this.http.get<InsightsOverview>('/v1/insights/overview');
  }
}
