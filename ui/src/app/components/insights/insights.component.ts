import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { InsightsOverview } from '../../models/store.model';
import { InsightService } from '../../services/insight.service';

@Component({
  selector: 'app-insights',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="page-container">
      <h1 class="page-title">Operational Insights</h1>

      <div *ngIf="loading" class="loading-container">
        <mat-spinner diameter="40"></mat-spinner>
      </div>

      <div *ngIf="!loading && overview" class="insights-grid">

        <!-- Offline Pumps -->
        <mat-card class="insight-card">
          <mat-card-header>
            <mat-icon class="card-icon" style="color:#c62828">warning</mat-icon>
            <mat-card-title>Stores with Offline Pumps</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div *ngIf="overview.topStoresByOfflinePumps.length === 0" class="empty-msg">
              All pumps are online across all stores.
            </div>
            <div *ngFor="let s of overview.topStoresByOfflinePumps" class="insight-row"
                 [routerLink]="['/stores', s.storeId]" style="cursor:pointer">
              <div class="insight-row-main">
                <span class="store-id">Store {{ s.storeId }}</span>
                <span class="store-meta">{{ s.brand }}, {{ s.city }}</span>
              </div>
              <div class="insight-row-stats">
                <span class="offline-count">{{ s.offlinePumps }}</span>
                <span class="offline-label">/ {{ s.totalPumps }} offline</span>
              </div>
              <span class="status-chip"
                    [class.status-online]="s.status === 'ONLINE'"
                    [class.status-degraded]="s.status === 'DEGRADED'"
                    [class.status-offline]="s.status === 'OFFLINE'">
                {{ s.status }}
              </span>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Low Tank Levels -->
        <mat-card class="insight-card">
          <mat-card-header>
            <mat-icon class="card-icon" style="color:#e65100">local_gas_station</mat-icon>
            <mat-card-title>Low Tank Levels (&lt;20%)</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div *ngIf="overview.lowTankLevelStores.length === 0" class="empty-msg">
              All tanks are above 20% capacity.
            </div>
            <div *ngFor="let t of overview.lowTankLevelStores" class="insight-row"
                 [routerLink]="['/stores', t.storeId]" style="cursor:pointer">
              <div class="insight-row-main">
                <span class="store-id">Store {{ t.storeId }}</span>
                <span class="store-meta">{{ t.brand }}, {{ t.city }}</span>
              </div>
              <div class="tank-info">
                <span class="tank-grade">{{ t.gradeName }}</span>
                <div class="mini-bar-bg">
                  <div class="mini-bar-fill tank-red" [style.width.%]="t.levelPercent"></div>
                </div>
                <span class="tank-pct-text">{{ t.levelPercent }}%</span>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Incident Counts by Severity -->
        <mat-card class="insight-card">
          <mat-card-header>
            <mat-icon class="card-icon" style="color:#1565c0">report</mat-icon>
            <mat-card-title>Incidents by Severity</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="severity-grid">
              <div class="severity-item" *ngFor="let entry of severityEntries">
                <span class="severity-count"
                      [class.severity-high-text]="entry[0] === 'HIGH'"
                      [class.severity-medium-text]="entry[0] === 'MEDIUM'"
                      [class.severity-low-text]="entry[0] === 'LOW'">
                  {{ entry[1] }}
                </span>
                <span class="severity-label">{{ entry[0] }}</span>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- HyperCare Stores -->
        <mat-card class="insight-card">
          <mat-card-header>
            <mat-icon class="card-icon" style="color:#ff6f00">shield</mat-icon>
            <mat-card-title>HyperCare Stores</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div *ngIf="overview.hyperCareStores.length === 0" class="empty-msg">
              No stores currently under HyperCare.
            </div>
            <div *ngFor="let s of overview.hyperCareStores" class="insight-row"
                 [routerLink]="['/stores', s.storeId]" style="cursor:pointer">
              <div class="insight-row-main">
                <span class="store-id">Store {{ s.storeId }}</span>
                <span class="store-meta">{{ s.brand }}, {{ s.city }}</span>
              </div>
              <div class="hypercare-stats">
                <span>{{ s.anomalyCount }} anomalies</span>
                <span>{{ s.incidentCount }} incidents</span>
                <span>{{ s.offlinePumps }} offline pumps</span>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

      </div>
    </div>
  `,
  styles: [`
    .loading-container {
      display: flex;
      justify-content: center;
      padding: 48px;
    }
    .insights-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(480px, 1fr));
      gap: 16px;
    }
    .insight-card {
      min-height: 160px;
    }
    .insight-card mat-card-header {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .card-icon {
      font-size: 28px;
      height: 28px;
      width: 28px;
      margin-right: 4px;
    }
    .empty-msg {
      color: #888;
      font-size: 14px;
      padding: 12px 0;
    }
    .insight-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 0;
      border-bottom: 1px solid #f0f0f0;
      flex-wrap: wrap;
    }
    .insight-row:last-child { border-bottom: none; }
    .insight-row:hover { background: #fafafa; }
    .insight-row-main {
      display: flex;
      flex-direction: column;
      min-width: 140px;
    }
    .store-id {
      font-weight: 600;
      font-size: 14px;
    }
    .store-meta {
      font-size: 12px;
      color: #888;
    }
    .insight-row-stats {
      display: flex;
      align-items: baseline;
      gap: 4px;
    }
    .offline-count {
      font-size: 22px;
      font-weight: 700;
      color: #c62828;
    }
    .offline-label {
      font-size: 12px;
      color: #888;
    }
    .tank-info {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1;
    }
    .tank-grade {
      font-size: 13px;
      font-weight: 500;
      width: 70px;
    }
    .mini-bar-bg {
      flex: 1;
      height: 8px;
      background: #e0e0e0;
      border-radius: 4px;
      overflow: hidden;
      max-width: 120px;
    }
    .mini-bar-fill {
      height: 100%;
      border-radius: 4px;
    }
    .tank-red { background-color: #e53935; }
    .tank-pct-text {
      font-size: 13px;
      font-weight: 600;
      color: #c62828;
    }
    .severity-grid {
      display: flex;
      gap: 32px;
      padding: 16px 0;
    }
    .severity-item {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .severity-count {
      font-size: 36px;
      font-weight: 700;
    }
    .severity-label {
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
      color: #666;
    }
    .severity-high-text { color: #c62828; }
    .severity-medium-text { color: #e65100; }
    .severity-low-text { color: #1565c0; }
    .hypercare-stats {
      display: flex;
      gap: 16px;
      font-size: 12px;
      color: #666;
    }
  `]
})
export class InsightsComponent implements OnInit {
  overview: InsightsOverview | null = null;
  loading = true;
  severityEntries: [string, number][] = [];

  constructor(private insightService: InsightService) {}

  ngOnInit(): void {
    this.insightService.getOverview().subscribe({
      next: (data) => {
        this.overview = data;
        this.severityEntries = Object.entries(data.incidentCountsBySeverity || {});
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }
}
