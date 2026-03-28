import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <mat-toolbar color="primary" class="app-toolbar">
      <mat-icon class="toolbar-icon">insights</mat-icon>
      <span class="toolbar-title">Dex Insights Mini</span>
      <nav class="nav-links">
        <a mat-button routerLink="/stores" routerLinkActive="active-link">
          <mat-icon>store</mat-icon> Stores
        </a>
        <a mat-button routerLink="/insights" routerLinkActive="active-link">
          <mat-icon>dashboard</mat-icon> Insights
        </a>
        <a mat-button routerLink="/chat" routerLinkActive="active-link">
          <mat-icon>chat</mat-icon> Chat
        </a>
      </nav>
    </mat-toolbar>
    <router-outlet></router-outlet>
  `,
  styles: [`
    .app-toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .toolbar-icon {
      margin-right: 4px;
    }
    .toolbar-title {
      font-weight: 600;
      font-size: 18px;
      margin-right: 32px;
    }
    .nav-links a {
      color: white;
      text-decoration: none;
      margin-right: 8px;
    }
    .active-link {
      background-color: rgba(255, 255, 255, 0.15);
      border-radius: 4px;
    }
  `]
})
export class AppComponent {}
