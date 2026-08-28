export interface MissingPerson {
  id: string;
  name: string;
  birthDate: string; // DD/MM/YYYY
  disappearanceDate: string; // DD/MM/YYYY
  location: string;
  imageUrl: string;
  hasRealPhoto: boolean;
  gender: 'Masculino' | 'Feminino' | 'Não informado';
  ageAtDisappearance?: number;
  currentAge?: number;
  notes?: string;
}

export interface BiometricPointMatch {
  feature: string;
  similarity: number; // 0 - 100
  observation: string;
  status: 'high_match' | 'partial_match' | 'divergence';
}

export interface FaceComparisonResult {
  personId: string;
  personName: string;
  personPhotoUrl: string;
  location: string;
  disappearanceDate: string;
  similarityScore: number; // 0 - 100
  confidenceLevel: 'Alta Probabilidade' | 'Média Probabilidade' | 'Baixa Probabilidade' | 'Inconclusivo / Não Compatível';
  summary: string;
  detailedAnalysis: string;
  featuresAnalysis?: {
    eyeStructure?: string;
    noseBridge?: string;
    mouthAndLips?: string;
    jawAndChin?: string;
    earsAndHairline?: string;
    estimatedAgeProgression?: string;
    distinctiveMarks?: string;
  };
  keyMatches: BiometricPointMatch[];
  facialLandmarksDetected: {
    queryFaceDetected: boolean;
    referenceFaceDetected: boolean;
  };
  recommendation: string;
}

export interface ScanProgress {
  current: number;
  total: number;
  currentCandidateName?: string;
}
