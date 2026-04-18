/* ──────────────────────────────────────────────────────
 *  CareNav — Centralised Data Type Definitions
 *  All types used by the JSON data pipeline
 * ────────────────────────────────────────────────────── */

// ─── Hospital ───────────────────────────────────────

export interface Hospital {
  id: string;
  name: string;
  shortName: string;
  location: string;
  city: string;
  rating: number;
  reviews: string;
  distance: string;
  beds: string;
  emergency: string;
  accreditation: string[];
  cashless: boolean;
  nabh: boolean;
  images: HospitalImage[];
  insurersAccepted: string[];
  doctors: Doctor[];
  patientReviews: PatientReview[];
  mapLabel: string;
  costRange: CostRange;
  confidence: string;
}

export interface HospitalImage {
  color: string; // gradient/solid for placeholder
  overlay?: string;
}

export interface Doctor {
  name: string;
  specialty: string;
  rating: number;
}

export interface PatientReview {
  text: string;
}

// ─── Procedure ──────────────────────────────────────

export interface Procedure {
  id: string;
  name: string;
  icdCode: string;
  lineItems: CostLineItem[];
  totalRange: CostRange;
  confidence: string;
  confidenceScore: number;
}

export interface CostLineItem {
  label: string;
  range: string;
}

export interface CostRange {
  min: string;
  max: string;
  minRaw: number;
  maxRaw: number;
}

// ─── Cost Estimate Customisation ────────────────────

export interface CostEstimateConfig {
  baseCost: number;
  roomTypes: RoomOption[];
  implantTypes: ImplantOption[];
  mealPlans: MealOption[];
  stayRange: { min: number; max: number; default: number; perDayExcess: number };
  typicalStayNote: string;
}

export interface RoomOption {
  name: string;
  extraCost: number;
}

export interface ImplantOption {
  name: string;
  extraCost: number;
  priceRange: string;
  description: string;
}

export interface MealOption {
  name: string;
  extraCost: number;
}

// ─── Insurance ──────────────────────────────────────

export interface InsurancePolicy {
  provider: string;
  planName: string;
  planType: string;
  policyNumber: string;
  memberId: string;
  sumInsured: string;
  sumInsuredRaw: number;
  available: string;
  availableRaw: number;
  coPay: string;
  active: boolean;
}

export interface InsuranceCoverage {
  estimateRaw: number;
  estimate: string;
  outOfPocket: string;
  outOfPocketRaw: number;
  loanNeeded: string;
  loanNeededRaw: number;
}

// ─── Pre-Authorization ─────────────────────────────

export interface PreAuthRequest {
  procedure: string;
  icdCode: string;
  insurer: string;
  hospital: string;
  hospitalCashless: boolean;
  policyLastFour: string;
  coverageChecks: CoverageCheck[];
}

export interface CoverageCheck {
  type: "green" | "amber" | "red";
  icon: string;
  message: string;
}

// ─── User / Patient ────────────────────────────────

export interface UserProfile {
  fullName: string;
  shortName: string;
  initials: string;
  phone: string;
  email: string;
  verified: boolean;
  medicalHistory: MedicalCondition[];
}

export interface MedicalCondition {
  icon: string;
  label: string;
}

// ─── Claim ─────────────────────────────────────────

export interface Claim {
  id: string;
  displayId: string;
  hospital: string;
  status: ClaimStep[];
  updates: ClaimUpdate[];
  prediction: ClaimPrediction;
}

export interface ClaimStep {
  label: string;
  date?: string;
  sub?: string;
  status: "done" | "active" | "wait";
  action?: ClaimAction;
}

export interface ClaimAction {
  message: string;
  buttonLabel: string;
}

export interface ClaimUpdate {
  message: string;
}

export interface ClaimPrediction {
  label: string;
  date: string;
  progress: number; // 0..100
}

// ─── Bill Review ───────────────────────────────────

export interface BillReview {
  overallScore: number;
  scoreLabel: string;
  items: BillItem[];
}

export interface BillItem {
  label: string;
  benchmark: string;
  amount: string;
  status: "within" | "above" | "below";
  explanation?: string;
}

// ─── Claim Package ─────────────────────────────────

export interface ClaimPackage {
  totalAmount: string;
  documentCount: number;
  checks: string[];
  claimConfidence: number;
  preAuthRef: string;
}

// ─── Document Upload ───────────────────────────────

export interface DocumentUploadConfig {
  tabs: string[];
  extractedFields: ExtractedField[];
}

export interface ExtractedField {
  label: string;
  value: string;
  isMono?: boolean;
  highlight?: boolean;
}

// ─── Loan ──────────────────────────────────────────

export interface LoanConfig {
  defaultAmount: number;
  minAmount: number;
  maxAmount: number;
  step: number;
  defaultTenure: number;
  tenureOptions: number[];
  monthlyRate: number;
}

// ─── Compare Estimates ─────────────────────────────

export interface CompareRow {
  hospitalId: string;
  name: string;
  estimate: string;
  nabh: string;
  cashless: string;
  rating: string;
  distance: string;
}

export interface CompareConfig {
  chips: string[];
  rows: CompareRow[];
  recommendedHospitalId: string;
}

// ─── Home Dashboard ────────────────────────────────

export interface Specialty {
  icon: string;
  label: string;
}

export interface RecentHospitalCard {
  hospitalId: string;
  name: string;
  location: string;
  rating: number;
  cashless: boolean;
  nabh: boolean;
  imageBg: string;
}

export interface ActiveClaimBanner {
  claimId: string;
  title: string;
  subtitle: string;
}

// ─── Root Data Shape ───────────────────────────────

export interface CareNavData {
  hospitals: Hospital[];
  procedure: Procedure;
  costEstimateConfig: CostEstimateConfig;
  insurance: InsurancePolicy;
  insuranceCoverage: InsuranceCoverage;
  preAuth: PreAuthRequest;
  user: UserProfile;
  claim: Claim;
  billReview: BillReview;
  claimPackage: ClaimPackage;
  documentUpload: DocumentUploadConfig;
  loanConfig: LoanConfig;
  compareConfig: CompareConfig;
  home: {
    specialties: Specialty[];
    recentHospitals: RecentHospitalCard[];
    activeClaimBanner: ActiveClaimBanner;
  };
}
