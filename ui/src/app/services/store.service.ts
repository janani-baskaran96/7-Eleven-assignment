import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Store, StoreDetail } from '../models/store.model';

@Injectable({ providedIn: 'root' })
export class StoreService {

  private baseUrl = '/v1/stores';

  constructor(private http: HttpClient) {}

  getStores(brand?: string, status?: string, sortBy?: string): Observable<Store[]> {
    let params = new HttpParams();
    if (brand) params = params.set('brand', brand);
    if (status) params = params.set('status', status);
    if (sortBy) params = params.set('sortBy', sortBy);
    return this.http.get<Store[]>(this.baseUrl, { params });
  }

  getStoreDetail(storeId: string): Observable<StoreDetail> {
    return this.http.get<StoreDetail>(`${this.baseUrl}/${storeId}`);
  }
}
