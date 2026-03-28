import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { ChatResponse } from '../../models/store.model';
import { ChatService } from '../../services/chat.service';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatExpansionModule,
    MatProgressSpinnerModule, MatChipsModule
  ],
  template: `
    <div class="page-container">
      <h1 class="page-title">Ask About Your Stores</h1>

      <mat-card class="chat-input-card">
        <mat-card-content>
          <div class="input-row">
            <mat-form-field appearance="outline" class="question-field">
              <mat-label>Ask a question...</mat-label>
              <input matInput [(ngModel)]="question" (keyup.enter)="ask()"
                     placeholder="e.g. Which stores have the highest offline pumps?">
            </mat-form-field>
            <mat-form-field appearance="outline" class="store-id-field">
              <mat-label>Store ID (optional)</mat-label>
              <input matInput [(ngModel)]="storeId" placeholder="e.g. 10001">
            </mat-form-field>
            <button mat-raised-button color="primary" (click)="ask()" [disabled]="loading || !question.trim()">
              <mat-icon>send</mat-icon> Ask
            </button>
          </div>
          <div class="example-questions">
            <span class="example-label">Try:</span>
            <button mat-stroked-button class="example-btn" *ngFor="let ex of examples" (click)="useExample(ex)">
              {{ ex }}
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <div *ngIf="loading" class="loading-container">
        <mat-spinner diameter="36"></mat-spinner>
        <span class="loading-text">Analyzing your data...</span>
      </div>

      <mat-card *ngIf="response && !loading" class="response-card">
        <mat-card-header>
          <mat-icon class="answer-icon">smart_toy</mat-icon>
          <mat-card-title>Answer</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="answer-text">{{ response.answer }}</div>

          <mat-accordion>
            <mat-expansion-panel>
              <mat-expansion-panel-header>
                <mat-panel-title>
                  <mat-icon>format_quote</mat-icon>
                  Citations ({{ response.citations.length }})
                </mat-panel-title>
              </mat-expansion-panel-header>
              <div class="citations-list">
                <div *ngFor="let c of response.citations" class="citation-item">
                  <span class="citation-type"
                        [class.type-store]="c.recordType === 'STORE'"
                        [class.type-transaction]="c.recordType === 'TRANSACTION'"
                        [class.type-incident]="c.recordType === 'INCIDENT'">
                    {{ c.recordType }}
                  </span>
                  <span class="citation-id">{{ c.recordId }}</span>
                  <span class="citation-store">Store {{ c.storeId }}</span>
                  <span class="citation-time">{{ c.timestamp | date:'short' }}</span>
                </div>
              </div>
            </mat-expansion-panel>

            <mat-expansion-panel>
              <mat-expansion-panel-header>
                <mat-panel-title>
                  <mat-icon>info</mat-icon>
                  Retrieved Context Summary
                </mat-panel-title>
              </mat-expansion-panel-header>
              <p class="context-summary">{{ response.retrievedContextSummary }}</p>
            </mat-expansion-panel>
          </mat-accordion>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .chat-input-card {
      margin-bottom: 20px;
    }
    .input-row {
      display: flex;
      gap: 12px;
      align-items: flex-start;
      flex-wrap: wrap;
    }
    .question-field {
      flex: 1;
      min-width: 300px;
    }
    .store-id-field {
      width: 140px;
    }
    .example-questions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 4px;
    }
    .example-label {
      font-size: 12px;
      color: #888;
      font-weight: 500;
    }
    .example-btn {
      font-size: 11px;
      padding: 2px 10px;
      min-height: 28px;
      line-height: 28px;
    }
    .loading-container {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 24px;
      justify-content: center;
    }
    .loading-text {
      font-size: 14px;
      color: #888;
    }
    .response-card {
      margin-top: 12px;
    }
    .answer-icon {
      color: #1a237e;
      margin-right: 8px;
    }
    .answer-text {
      white-space: pre-wrap;
      font-size: 14px;
      line-height: 1.7;
      padding: 16px 0;
      color: #333;
    }
    .citations-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .citation-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 6px 0;
      border-bottom: 1px solid #f5f5f5;
      font-size: 13px;
    }
    .citation-item:last-child { border-bottom: none; }
    .citation-type {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      min-width: 90px;
      text-align: center;
    }
    .type-store { background: #e8eaf6; color: #283593; }
    .type-transaction { background: #e8f5e9; color: #2e7d32; }
    .type-incident { background: #fce4ec; color: #c62828; }
    .citation-id { font-weight: 500; }
    .citation-store { color: #666; }
    .citation-time { color: #aaa; margin-left: auto; }
    .context-summary {
      font-size: 13px;
      color: #555;
      line-height: 1.6;
    }
  `]
})
export class ChatComponent {
  question = '';
  storeId = '';
  loading = false;
  response: ChatResponse | null = null;

  examples = [
    'Which stores have the highest offline pumps and what incidents are associated with them?',
    'Summarize store 10001 health and recent activity',
    'Any stores with low tank levels that look like runout risk?'
  ];

  constructor(private chatService: ChatService) {}

  ask(): void {
    if (!this.question.trim()) return;
    this.loading = true;
    this.response = null;

    this.chatService.ask({
      question: this.question,
      storeId: this.storeId.trim() || undefined
    }).subscribe({
      next: (data) => { this.response = data; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  useExample(text: string): void {
    this.question = text;
    this.storeId = '';
    if (text.includes('10001')) {
      this.storeId = '10001';
    }
    this.ask();
  }
}
