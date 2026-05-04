import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Submission {
  author: string;
  code_text: string;
  created_at?: string;
}

interface PlagiarismResponse {
  message: string;
  plagiarismScore: number;
  matchedWith: string | null;
  isPlagiarized: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'CodeScan AI';
  author: string = '';
  codeText: string = '';
  
  isScanning: boolean = false;
  error: string | null = null;
  scanResult: PlagiarismResponse | null = null;
  
  history: Submission[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchHistory();
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.codeText = e.target.result;
      };
      reader.readAsText(file);
    }
  }

  onSubmit() {
    if (!this.author || !this.codeText) return;
    
    this.isScanning = true;
    this.error = null;
    this.scanResult = null;

    this.http.post<PlagiarismResponse>('http://localhost:3000/api/check', {
      author: this.author,
      code_text: this.codeText
    }).subscribe({
      next: (res) => {
        setTimeout(() => {
          this.scanResult = res;
          this.isScanning = false;
          this.fetchHistory();
        }, 800);
      },
      error: (err) => {
        this.error = err.error?.error || 'An unknown API interaction error occurred';
        this.isScanning = false;
      }
    });
  }

  fetchHistory() {
    this.http.get<Submission[]>('http://localhost:3000/api/submissions')
      .subscribe({
        next: (data) => this.history = data,
        error: (err) => console.error('Failed to fetch history', err)
      });
  }

  getScoreColorClass(): string {
    if (!this.scanResult) return 'text-success';
    if (this.scanResult.plagiarismScore > 60) return 'text-danger';
    if (this.scanResult.plagiarismScore > 30) return 'text-warning';
    return 'text-success';
  }

  getScoreIconClass(): string {
    if (!this.scanResult) return 'fa-shield-check';
    if (this.scanResult.plagiarismScore > 60) return 'fa-skull-crossbones';
    if (this.scanResult.plagiarismScore > 30) return 'fa-triangle-exclamation';
    return 'fa-shield-check';
  }

  getScoreMessage(): string {
    if (!this.scanResult) return 'Code appears highly original.';
    if (this.scanResult.plagiarismScore > 60) return 'High Plagiarism Detected!';
    if (this.scanResult.plagiarismScore > 30) return 'Moderate Overlap. Review Needed.';
    return 'Code appears highly original.';
  }
}
