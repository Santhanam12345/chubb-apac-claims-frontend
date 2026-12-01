import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Claim, CreateClaimRequest, ManagerDashboard } from './claim.model';
import { ClaimApiService } from './claim-api.service';

type Page = 'overview' | 'queue' | 'submit' | 'track' | 'assessment';
type Role = 'Manager' | 'Claims Officer' | 'Claimant';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe, DecimalPipe],
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit 
{
  private readonly api = inject(ClaimApiService);
  page: Page = 'overview';
  get pageTitle(): string {
    switch (this.page) {
      case 'overview': return 'Overview';
      case 'queue': return 'Claims Queue';
      case 'submit': return 'Submit Claim';
      case 'track': return 'Track Claim';
      case 'assessment': return 'Claim Assessment';
      default: return 'Claims Management';
    }
  }
  role: Role = 'Manager';
  claims: Claim[] = [];
  dashboard: ManagerDashboard | null = null;
  selected: Claim | null = null;
  busy = false;
  notice = '';
  error = '';
  search = '';
  trackNumber = '';
  trackedClaim: Claim | null = null;

  form: CreateClaimRequest = {
    claimantId: 2001, claimType: 'MOTOR', market: 'MY', currency: 'MYR',
    incidentDate: new Date().toISOString().slice(0, 10),
    description: '', estimatedLoss: 0
  };
  additionalInfo = '';
  assessmentReason = '';
  approvedAmount = 0;
  officerId = 501;

  ngOnInit(): void { this.refresh(); }

  refresh(): void {
    this.api.list().subscribe({
      next: rows => { this.claims = rows; },
      error: () => { this.error = 'Unable to load claims. Check that the Spring Boot API is running on port 8080.'; }
    });
    this.api.managerDashboard().subscribe({
      next: data => this.dashboard = data,
      error: () => this.dashboard = null
    });
  }

  navigate(page: Page): void { this.page = page; this.notice = ''; this.error = ''; }

  get filteredClaims(): Claim[] {
    const q = this.search.toLowerCase().trim();
    return this.claims.filter(c => !q || [c.claimNumber, c.market, c.claimType, c.status].some(v => String(v).toLowerCase().includes(q)));
  }

  submitClaim(): void
   {
    this.busy = true; this.notice = ''; this.error = '';
    this.api.create(this.form).subscribe({
      next: claim => {
        this.busy = false; this.notice = `Claim ${claim.claimNumber} was submitted successfully.`;
        this.form.description = ''; this.refresh(); this.page = 'track';
        this.trackNumber = claim.claimNumber; this.trackedClaim = claim;
      },
      error: e => { this.busy = false; this.error = e?.error?.message || 'Claim submission failed.'; }
    });
  }

  openClaim(claim: Claim): void { this.selected = claim; this.page = 'assessment'; this.assessmentReason = ''; this.approvedAmount = claim.estimatedLoss; }

  trackClaim(): void {
    this.trackedClaim = null; this.error = '';
    this.api.track(this.trackNumber).subscribe({
      next: c => this.trackedClaim = c,
      error: e => this.error = e?.error?.message || 'Claim could not be found.'
    });
  }

  assignSelected(): void {
    if (!this.selected) return;
    this.runAction(this.api.assign(this.selected.id, this.officerId, 900), 'Claim assigned.');
  }
  startReview(): void {
    if (!this.selected) return;
    this.runAction(this.api.startReview(this.selected.id, this.officerId, 'Review started'));
  }
  requestInfo(): void {
    if (!this.selected || !this.assessmentReason.trim()) return;
    this.runAction(this.api.requestInfo(this.selected.id, this.officerId, this.assessmentReason));
  }
  approve(): void {
    if (!this.selected || !this.assessmentReason.trim()) return;
    this.runAction(this.api.approve(this.selected.id, this.officerId, this.assessmentReason, this.approvedAmount), 'Claim approved.');
  }
  reject(): void {
    if (!this.selected || !this.assessmentReason.trim()) return;
    this.runAction(this.api.reject(this.selected.id, this.officerId, this.assessmentReason), 'Claim rejected.');
  }
  settle(): void {
    if (!this.selected) return;
    this.runAction(this.api.settle(this.selected.id, this.officerId, 'Settlement confirmed'), 'Claim settled.');
  }
  provideInfo(): void {
    if (!this.trackedClaim || !this.additionalInfo.trim()) return;
    this.api.provideInfo(this.trackedClaim.id, this.trackedClaim.claimantId, this.additionalInfo).subscribe({
      next: c => { this.trackedClaim = c; this.additionalInfo = ''; this.notice = 'Additional information submitted.'; this.refresh(); },
      error: e => this.error = e?.error?.message || 'Unable to submit information.'
    });
  }

  private runAction(request: ReturnType<ClaimApiService['assign']>, success = 'Claim updated.'): void {
    this.busy = true; this.error = ''; this.notice = '';
    request.subscribe({
      next: c => { this.busy = false; this.selected = c; this.notice = success; this.refresh(); },
      error: e => { this.busy = false; this.error = e?.error?.message || 'The requested action is not valid for the current claim status.'; }
    });
  }

  statusClass(status: string): string {
    if (status === 'APPROVED' || status === 'SETTLED') return 'success';
    if (status === 'REJECTED') return 'danger';
    if (status === 'MORE_INFO_REQUIRED') return 'warning';
    return 'info';
  }
  money(value: number, currency: string): string {
    return new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value || 0);
  }
}
