import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Claim, CreateClaimRequest, ManagerDashboard } from './claim.model';

@Injectable({ providedIn: 'root' })
export class ClaimApiService {
  private readonly http = inject(HttpClient);
  //
  private readonly baseUrl = 'http://localhost:8080/api';

  list(): Observable<Claim[]> {
    return this.http.get<Claim[]>(`${this.baseUrl}/claims`);
  }

  get(id: number): Observable<Claim> {
    return this.http.get<Claim>(`${this.baseUrl}/claims/${id}`);
  }

  track(claimNumber: string): Observable<Claim> {
    return this.http.get<Claim>(`${this.baseUrl}/claims/track/${encodeURIComponent(claimNumber)}`);
  }

  create(request: CreateClaimRequest): Observable<Claim> {
    return this.http.post<Claim>(`${this.baseUrl}/claims`, request);
  }

  assign(id: number, officerId: number, managerId: number): Observable<Claim> {
    return this.http.post<Claim>(`${this.baseUrl}/claims/${id}/assign`, { officerId, managerId });
  }

  startReview(id: number, actorId: number, comment: string): Observable<Claim> {
    return this.http.post<Claim>(`${this.baseUrl}/claims/${id}/start-review`, { actorId, comment });
  }

  requestInfo(id: number, actorId: number, comment: string): Observable<Claim> {
    return this.http.post<Claim>(`${this.baseUrl}/claims/${id}/request-info`, { actorId, comment });
  }

  provideInfo(id: number, claimantId: number, message: string): Observable<Claim> {
    return this.http.post<Claim>(`${this.baseUrl}/claims/${id}/provide-info`, { claimantId, message });
  }

  approve(id: number, officerId: number, reason: string, approvedAmount: number): Observable<Claim> {
    return this.http.post<Claim>(`${this.baseUrl}/claims/${id}/approve`, { officerId, reason, approvedAmount });
  }

  reject(id: number, officerId: number, reason: string): Observable<Claim> {
    return this.http.post<Claim>(`${this.baseUrl}/claims/${id}/reject`, { officerId, reason });
  }

  settle(id: number, actorId: number, comment: string): Observable<Claim> {
    return this.http.post<Claim>(`${this.baseUrl}/claims/${id}/settle`, { actorId, comment });
  }

  managerDashboard(): Observable<ManagerDashboard> {
    return this.http.get<ManagerDashboard>(`${this.baseUrl}/dashboard/manager`);
  }
}
