import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { StoreDetail } from '../../models/store.model';
import { StoreService } from '../../services/store.service';

@Component({
  selector: 'app-store-detail',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    MatCardModule, MatIconModule, MatButtonModule,
    MatDividerModule, MatProgressSpinnerModule, MatTableModule
  ],
  template: `
    <div class="page-container">
      <a mat-button routerLink="/stores" class="back-link">
        <mat-icon>arrow_back</mat-icon> Back to Stores
      </a>

      <div *ngIf="loading" class="loading-container">
        <mat-spinner diameter="40"></mat-spinner>
      </div>

      <div *ngIf="!loading && detail" class="detail-layout">
        <mat-card class="info-card">
          <mat-card-header>
            <mat-card-title>Store {{ detail.store.storeId }}</mat-card-title>
            <mat-card-subtitle>{{ detail.store.brand }} &mdash; {{ detail.store.storeAddress.city }}, {{ detail.store.storeAddress.state }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">Status</span>
                <span class="status-chip"
                      [class.status-online]="detail.store.status === 'ONLINE'"
                      [class.status-degraded]="detail.store.status === 'DEGRADED'"
                      [class.status-offline]="detail.store.status === 'OFFLINE'">
                  {{ detail.store.status }}
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">Pumps</span>
                <span class="info-value">{{ detail.store.activePumps }} active / {{ detail.store.totalPumps }} total</span>
              </div>
              <div class="info-item" *ngIf="detail.store.offlinePumps > 0">
                <span class="info-label">Offline Pumps</span>
                <span class="info-value" style="color: #c62828; font-weight: 600;">{{ detail.store.offlinePumps }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Anomalies</span>
                <span class="info-value">{{ detail.store.anomalyCount }}</span>
              </div>
              <div class="info-item" *ngIf="detail.store.hyperCare">
                <span class="info-label">HyperCare</span>
                <span class="info-value" style="color: #e65100; font-weight: 600;">Active</span>
              </div>
              <div class="info-item">
                <span class="info-label">Last Updated</span>
                <span class="info-value">{{ detail.store.lastUpdatedTime | date:'medium' }}</span>
              </div>
            </div>

            <h3 class="section-title">Tank Levels</h3>
            <div class="tank-detail-bars">
              <div *ngFor="let tank of detail.store.tanks" class="tank-detail-row">
                <div class="tank-detail-info">
                  <span class="tank-detail-name">{{ tank.gradeName }}</span>
                  <span class="tank-detail-stats">{{ tank.levelGallons | number }} / {{ tank.capacityGallons | number }} gal</span>
                </div>
                <div class="tank-bar-bg-lg">
                  <div class="tank-bar-fill"
                       [style.width.%]="tank.levelPercent"
                       [class.tank-green]="tank.levelPercent >= 50"
                       [class.tank-yellow]="tank.levelPercent >= 20 && tank.levelPercent < 50"
                       [class.tank-red]="tank.levelPercent < 20">
                  </div>
                </div>
                <span class="tank-pct-lg">{{ tank.levelPercent | number:'1.1-1' }}%</span>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card *ngIf="detail.transactions.length" class="section-card">
          <mat-card-header>
            <mat-card-title>Transactions ({{ detail.transactions.length }})</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <table mat-table [dataSource]="detail.transactions" class="full-width-table">
              <ng-container matColumnDef="transactionId">
                <th mat-header-cell *matHeaderCellDef>ID</th>
                <td mat-cell *matCellDef="let t">{{ t.transactionId }}</td>
              </ng-container>
              <ng-container matColumnDef="gradeName">
                <th mat-header-cell *matHeaderCellDef>Grade</th>
                <td mat-cell *matCellDef="let t">{{ t.gradeName }}</td>
              </ng-container>
              <ng-container matColumnDef="amount">
                <th mat-header-cell *matHeaderCellDef>Amount</th>
                <td mat-cell *matCellDef="let t">\${{ t.transactionAmnt }}</td>
              </ng-container>
              <ng-container matColumnDef="volume">
                <th mat-header-cell *matHeaderCellDef>Volume (gal)</th>
                <td mat-cell *matCellDef="let t">{{ t.volume }}</td>
              </ng-container>
              <ng-container matColumnDef="time">
                <th mat-header-cell *matHeaderCellDef>Time</th>
                <td mat-cell *matCellDef="let t">{{ t.transactionStartTime | date:'short' }}</td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="txColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: txColumns;"></tr>
            </table>
          </mat-card-content>
        </mat-card>

        <mat-card *ngIf="detail.incidents.length" class="section-card">
          <mat-card-header>
            <mat-card-title>Incidents ({{ detail.incidents.length }})</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div *ngFor="let inc of detail.incidents" class="incident-item">
              <div class="incident-header">
                <span class="status-chip"
                      [class.severity-high]="inc.severity === 'HIGH'"
                      [class.severity-medium]="inc.severity === 'MEDIUM'"
                      [class.severity-low]="inc.severity === 'LOW'">
                  {{ inc.severity }}
                </span>
                <span class="incident-category">{{ inc.category }}</span>
                <span class="incident-status">{{ inc.status }}</span>
                <span class="incident-time">{{ inc.timestamp | date:'medium' }}</span>
              </div>
              <p class="incident-desc">{{ inc.description }}</p>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div *ngIf="!loading && !detail" class="not-found">
        <mat-icon>error_outline</mat-icon>
        <p>Store not found.</p>
      </div>
    </div>
  `,
  styles: [`
    .back-link {
      margin-bottom: 16px;
      display: inline-flex;
    }
    .loading-container {
      display: flex;
      justify-content: center;
      padding: 48px;
    }
    .detail-layout {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .info-card { margin-bottom: 8px; }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
      margin: 16px 0;
    }
    .info-item {
      display: flex;
      flex-direction: column;
    }
    .info-label {
      font-size: 11px;
      text-transform: uppercase;
      color: #888;
      margin-bottom: 4px;
    }
    .info-value {
      font-size: 15px;
    }
    .section-title {
      font-size: 16px;
      font-weight: 600;
      margin: 16px 0 8px;
      color: #333;
    }
    .tank-detail-bars {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .tank-detail-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .tank-detail-info {
      width: 180px;
      display: flex;
      flex-direction: column;
    }
    .tank-detail-name {
      font-weight: 500;
      font-size: 14px;
    }
    .tank-detail-stats {
      font-size: 12px;
      color: #888;
    }
    .tank-bar-bg-lg {
      flex: 1;
      height: 16px;
      background: #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
    }
    .tank-bar-fill {
      height: 100%;
      border-radius: 8px;
      transition: width 0.3s;
    }
    .tank-green { background-color: #43a047; }
    .tank-yellow { background-color: #fb8c00; }
    .tank-red { background-color: #e53935; }
    .tank-pct-lg {
      width: 50px;
      font-size: 14px;
      font-weight: 600;
      text-align: right;
    }
    .section-card { margin-top: 8px; }
    .full-width-table { width: 100%; }
    .incident-item {
      padding: 12px 0;
      border-bottom: 1px solid #eee;
    }
    .incident-item:last-child { border-bottom: none; }
    .incident-header {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 4px;
    }
    .incident-category {
      font-weight: 500;
      font-size: 13px;
      color: #555;
    }
    .incident-status {
      font-size: 12px;
      color: #888;
    }
    .incident-time {
      font-size: 12px;
      color: #aaa;
      margin-left: auto;
    }
    .incident-desc {
      font-size: 14px;
      color: #333;
      margin-top: 4px;
    }
    .not-found {
      text-align: center;
      padding: 48px;
      color: #888;
    }
    .not-found mat-icon {
      font-size: 48px;
      height: 48px;
      width: 48px;
    }
  `]
})
export class StoreDetailComponent implements OnInit {
  detail: StoreDetail | null = null;
  loading = true;
  txColumns = ['transactionId', 'gradeName', 'amount', 'volume', 'time'];

  constructor(
    private route: ActivatedRoute,
    private storeService: StoreService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.storeService.getStoreDetail(id).subscribe({
        next: (data) => { this.detail = data; this.loading = false; },
        error: () => { this.loading = false; }
      });
    }
  }
}
