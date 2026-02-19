export interface YearlyValues {
  [year: number]: number;
}

export interface InvestmentCategory {
  id: string;
  name: string;
  depreciationYears: number;
  amounts: YearlyValues;
}

export interface BaseParameters {
  baseYear: number;
  subscribers: number;
  populationGrowth: number;
  connectionFee: number;
  priceGrowthCommon: number;
  priceGrowthPerYear: YearlyValues;
  usePriceGrowthPerYear: boolean;
  calcInterestCommon: number;
  calcInterestPerYear: YearlyValues;
  useCalcInterestPerYear: boolean;
  realValueIncrease: number;
  plannedNewSubscribers: YearlyValues;
}

export interface InvestmentPlan {
  categories: InvestmentCategory[];
  startingBalance: number;
  weightedDepreciationYears: number;
}

export interface SelvkostInputs {
  directOperatingCosts: number;
  indirectOperatingCosts: number;
  otherIncome: number;
}

export interface FundInputs {
  startingBalance: number;
  plannedUsage: YearlyValues;
}

export interface AppState {
  baseParams: BaseParameters;
  investmentPlan: InvestmentPlan;
  selvkostInputs: SelvkostInputs;
  fundInputs: FundInputs;
}

export interface CapitalCostResult {
  year: number;
  inBalance: number;
  newInvestments: number;
  depreciationPrevious: number;
  depreciationNew: number;
  outBalance: number;
}

export interface SelvkostResult {
  year: number;
  directCosts: number;
  indirectCosts: number;
  depreciationPrevious: number;
  depreciationNew: number;
  calcInterest: number;
  connectionFeeIncome: number;
  otherIncome: number;
  totalSelvkost: number;
  subscribers: number;
  feePerSubscriber: number;
  feeFixedKroner: number;
  feeChangePercent: number | null;
}

export interface LevelingResult {
  year: number;
  leveledIncome: number;
  feePerSubscriber: number;
  feeFixedKroner: number;
  feeChangePercent: number | null;
  fundResult: number;
  fundBalance: number;
}

export interface FundLevelingResult {
  year: number;
  fundInBalance: number;
  fundInterest: number;
  plannedUsage: number;
  adjustedSelvkost: number;
  fundOutBalance: number;
  leveledIncome: number;
  feePerSubscriber: number;
  feeFixedKroner: number;
  feeChangePercent: number | null;
}

export interface CalculationResults {
  years: number[];
  subscribers: number[];
  investmentSums: number[];
  capitalCosts: CapitalCostResult[];
  selvkost: SelvkostResult[];
  leveling1: LevelingResult[];
  leveling2: FundLevelingResult[];
  growthRate1: number;
  growthRate2: number;
}

export interface SavedScenario {
  name: string;
  timestamp: number;
  state: AppState;
}

export interface ValidationError {
  field: string;
  message: string;
}

export const DEFAULT_BASE_PARAMS: BaseParameters = {
  baseYear: 2025,
  subscribers: 12000,
  populationGrowth: 5.0,
  connectionFee: 5000,
  priceGrowthCommon: 2.2,
  priceGrowthPerYear: {},
  usePriceGrowthPerYear: false,
  calcInterestCommon: 2.0,
  calcInterestPerYear: {},
  useCalcInterestPerYear: false,
  realValueIncrease: 4.0,
  plannedNewSubscribers: {},
};

export const DEFAULT_INVESTMENT_PLAN: InvestmentPlan = {
  categories: [
    {
      id: 'cat-1',
      name: 'Avløpsanlegg: Renseanlegg/slam',
      depreciationYears: 40,
      amounts: {},
    },
    {
      id: 'cat-2',
      name: 'Avløpstransport: Separering fellessystem',
      depreciationYears: 40,
      amounts: {},
    },
    {
      id: 'cat-3',
      name: 'Avløpstransport: Ledningsfornyelse',
      depreciationYears: 40,
      amounts: {},
    },
    {
      id: 'cat-4',
      name: 'Avløpstransport: Pumpestasjoner mv.',
      depreciationYears: 20,
      amounts: {},
    },
  ],
  startingBalance: 13000000,
  weightedDepreciationYears: 40,
};

export const DEFAULT_SELVKOST_INPUTS: SelvkostInputs = {
  directOperatingCosts: 0,
  indirectOperatingCosts: 0,
  otherIncome: 0,
};

export const DEFAULT_FUND_INPUTS: FundInputs = {
  startingBalance: 10000000,
  plannedUsage: {},
};

export const DEFAULT_APP_STATE: AppState = {
  baseParams: DEFAULT_BASE_PARAMS,
  investmentPlan: DEFAULT_INVESTMENT_PLAN,
  selvkostInputs: DEFAULT_SELVKOST_INPUTS,
  fundInputs: DEFAULT_FUND_INPUTS,
};

export const DEPRECIATION_OPTIONS = [5, 10, 15, 20, 30, 40];

export const NUM_YEARS = 11;
