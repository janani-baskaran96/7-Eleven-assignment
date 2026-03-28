import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Store } from '../../models/store.model';
import { StoreService } from '../../services/store.service';

@Component({
  selector: 'app-store-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink, FormsModule,
    MatCardModule, MatSelectModule, MatFormFieldModule,
    MatSlideToggleModule, MatIconModule, MatChipsModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="page-container">
      <h1 class="page-title">Store Overview</h1>

      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-label>Brand</mat-label>
          <mat-select [(value)]="brandFilter" (selectionChange)="loadStores()">
            <mat-option value="">All Brands</mat-option>
            <mat-option value="7-Eleven">7-Eleven</mat-option>
            <mat-option value="Speedway">Speedway</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Status</mat-label>
          <mat-select [(value)]="statusFilter" (selectionChange)="loadStores()">
            <mat-option value="">All Statuses</mat-option>
            <mat-option value="ONLINE">Online</mat-option>
            <mat-option value="DEGRADED">Degraded</mat-option>
            <mat-option value="OFFLINE">Offline</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-slide-toggle [(ngModel)]="sortByOffline" (change)="loadStores()">
          Sort by Offline Pumps
        </mat-slide-toggle>
      </div>

      <div *ngIf="loading" class="loading-container">
        <mat-spinner diameter="40"></mat-spinner>
      </div>

      <div *ngIf="!loading" class="card-grid">
        <mat-card *ngFor="let store of stores" class="store-card" [routerLink]="['/stores', store.storeId]">
          <mat-card-header>
            <mat-card-title>
              <mat-icon class="store-icon">store</mat-icon>
              Store {{ store.storeId }}
            </mat-card-title>
            <mat-card-subtitle>{{ store.brand }} &mdash; {{ store.storeAddress.city }}, {{ store.storeAddress.state }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="store-metrics">
              <span class="status-chip"
                    [class.status-online]="store.status === 'ONLINE'"
                    [class.status-degraded]="store.status === 'DEGRADED'"
                    [class.status-offline]="store.status === 'OFFLINE'">
                {{ store.status }}
              </span>
              <div class="metric">
                <span class="metric-label">Pumps</span>
                <span class="metric-value">{{ store.activePumps }}/{{ store.totalPumps }}</span>
              </div>
              <div class="metric" *ngIf="store.offlinePumps > 0">
                <span class="metric-label">Offline</span>
                <span class="metric-value offline-value">{{ store.offlinePumps }}</span>
              </div>
              <div class="metric" *ngIf="store.anomalyCount > 0">
                <span class="metric-label">Anomalies</span>
                <span class="metric-value">{{ store.anomalyCount }}</span>
              </div>
            </div>
            <div class="tank-bars" *ngIf="store.tanks?.length">
              <div *ngFor="let tank of store.tanks" class="tank-row">
                <span class="tank-label">{{ tank.gradeName }}</span>
                <div class="tank-bar-bg">
                  <div class="tank-bar-fill"
                       [style.width.%]="tank.levelPercent"
                       [class.tank-green]="tank.levelPercent >= 50"
                       [class.tank-yellow]="tank.levelPercent >= 20 && tank.levelPercent < 50"
                       [class.tank-red]="tank.levelPercent < 20">
                  </div>
                </div>
                <span class="tank-pct">{{ tank.levelPercent | number:'1.0-0' }}%</span>
              </div>
            </div>
            <div class="hypercare-badge" *ngIf="store.hyperCare">
              <mat-icon>warning</mat-icon> HyperCare
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .filters {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .filters mat-form-field {
      width: 180px;
    }
    .loading-container {
      display: flex;
      justify-content: center;
      padding: 48px;
    }
    .store-card {
      cursor: pointer;
      transition: box-shadow 0.2s, transform 0.2s;
    }
    .store-card:hover {
      box-shadow: 0 4px 20px rgba(0,0,0,0.12);
      transform: translateY(-2px);
    }
    .store-icon {
      vertical-align: middle;
      margin-right: 4px;
      font-size: 20px;
    }
    .store-metrics {
      display: flex;
      align-items: center;
      gap: 16px;
      margin: 12px 0;
      flex-wrap: wrap;
    }
    .metric {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .metric-label {
      font-size: 11px;
      color: #888;
      text-transform: uppercase;
    }
    .metric-value {
      font-size: 18px;
      font-weight: 600;
    }
    .offline-value {
      color: #c62828;
    }
    .tank-bars {
      margin-top: 8px;
    }
    .tank-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }
    .tank-label {
      width: 70px;
      font-size: 12px;
      color: #666;
    }
    .tank-bar-bg {
      flex: 1;
      height: 10px;
      background: #e0e0e0;
      border-radius: 5px;
      overflow: hidden;
    }
    .tank-bar-fill {
      height: 100%;
      border-radius: 5px;
      transition: width 0.3s;
    }
    .tank-green { background-color: #43a047; }
    .tank-yellow { background-color: #fb8c00; }
    .tank-red { background-color: #e53935; }
    .tank-pct {
      width: 36px;
      font-size: 12px;
      text-align: right;
      font-weight: 500;
    }
    .hypercare-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-top: 8px;
      padding: 4px 10px;
      background: #fff3e0;
      color: #e65100;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }
    .hypercare-badge mat-icon {
      font-size: 16px;
      height: 16px;
      width: 16px;
    }
  `]
})
export class StoreListComponent implements OnInit {
  stores: Store[] = [];
  loading = true;
  brandFilter = '';
  statusFilter = '';
  sortByOffline = false;

  constructor(private storeService: StoreService) {}

  ngOnInit(): void {
    this.loadStores();
  }

  loadStores(): void {
    this.loading = true;
    const sortBy = this.sortByOffline ? 'offlinePumps' : undefined;
    this.storeService.getStores(
      this.brandFilter || undefined,
      this.statusFilter || undefined,
      sortBy
    ).subscribe({
      next: (data) => { this.stores = data; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }
}
