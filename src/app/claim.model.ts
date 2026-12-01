export type ClaimStatus =
  | 'SUBMITTED' | 'ASSIGNED' | 'UNDER_REVIEW'
  | 'MORE_INFO_REQUIRED' | 'APPROVED' | 'REJECTED' | 'SETTLED';

export interface Claim {
  id: number;
  claimNumber: string;
  claimantId: number;
  claimType: 'MOTOR' | 'PROPERTY';
  market: string;
  currency: string;
  incidentDate: string;
  description: string;
  estimatedLoss: number;
  approvedAmount?: number | null;
  status: ClaimStatus;
  assignedOfficerId?: number | null;
  decisionReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClaimRequest {
  claimantId: number;
  claimType: 'MOTOR' | 'PROPERTY';
  market: string;
  currency: string;
  incidentDate: string;
  description: string;
  estimatedLoss: number;
}

export interface ManagerDashboard {
  totalClaims: number;
  openClaims: number;
  approvedClaims: number;
  rejectedClaims: number;
  estimatedExposure: number;
  workloadByOfficer: Record<string, number>;
  claimsByMarket: Record<string, number>;
}
