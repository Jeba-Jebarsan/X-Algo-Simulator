
export type ActionGroup = 'pos' | 'neg';

export interface ActionDef {
  key: string;
  label: string;
  group: ActionGroup;
  description: string;
}

export interface SimulationState {
  probabilities: Record<string, number>;
  postsToday: number;
  nicheConsistency: number;
}

export interface Contribution {
  key: string;
  label: string;
  prob: number;
  weight: number;
  contribution: number;
}

export interface SimulationResult {
  rawScore: number;
  finalScore: number;
  decayFactor: number;
  distributionState: 'Suppressed' | 'Neutral' | 'Boosted' | 'Virality Potential';
  oonEligible: boolean;
  contributions: Contribution[];
}
