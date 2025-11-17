export interface AssessmentData {
  // Section 1: Family Data
  familySize: number;
  childrenCount: number;
  elderlyCount: number;
  disabledCount: number;
  breadwinners: 'one' | 'two';
  educationLevel: 'none' | 'primary' | 'middle' | 'secondary' | 'university';
  
  // Section 2: Income and Work
  monthlyIncome: number;
  incomeSource: 'salary' | 'government_support' | 'temporary_work' | 'unspecified';
  incomeStability: 'stable' | 'unstable';
  workersCount: number;
  unemploymentMonths: number;
  
  // Section 3: Housing
  housingType: 'owned' | 'rented' | 'shared' | 'no_fixed_housing';
  housingCondition: 'good' | 'average' | 'poor';
  rentValue: number;
  evictionRisk: boolean;
  
  // Section 4: Health Status
  hasChronicDiseases: boolean;
  chronicDiseaseDetails?: string;
  hasDisabilities: boolean;
  monthlyTreatmentCost: number;
  needsContinuousTreatment: boolean;
  
  // Section 5: Financial Obligations
  monthlyDebts: number;
  overdueBills: number;
  overdueRent: number;
  emergencyFinancialObligations: boolean;
  
  // Section 6: Access to Services
  distanceToHospital: number;
  distanceToSchool: number;
  distanceToSupermarket: number;
  distanceToTransport: number;
  hasCar: boolean;
  
  // Section 7: Emergency Crises
  jobLoss: boolean;
  breadwinnerDeath: boolean;
  healthCrisis: boolean;
  majorAccident: boolean;
}

export interface AssessmentResult {
  id: string;
  data: AssessmentData;
  score: number;
  category: 'low' | 'medium' | 'high';
  categoryArabic: string;
  breakdown: {
    health: number;
    income: number;
    housing: number;
    familyStructure: number;
    debts: number;
    services: number;
  };
  recommendations: string[];
  createdAt: string;
}

