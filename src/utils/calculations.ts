import {
  AppState,
  CapitalCostResult,
  SelvkostResult,
  LevelingResult,
  FundLevelingResult,
  CalculationResults,
  NUM_YEARS,
} from '../types';
import { findGrowthRate } from './solver';

function getYears(baseYear: number): number[] {
  return Array.from({ length: NUM_YEARS }, (_, i) => baseYear + i);
}

function getPriceGrowth(state: AppState, year: number): number {
  const { baseParams } = state;
  if (baseParams.usePriceGrowthPerYear && baseParams.priceGrowthPerYear[year] !== undefined) {
    return baseParams.priceGrowthPerYear[year] / 100;
  }
  return baseParams.priceGrowthCommon / 100;
}

function getCalcInterest(state: AppState, year: number): number {
  const { baseParams } = state;
  if (baseParams.useCalcInterestPerYear && baseParams.calcInterestPerYear[year] !== undefined) {
    return baseParams.calcInterestPerYear[year] / 100;
  }
  return baseParams.calcInterestCommon / 100;
}

function computeSubscribers(state: AppState): number[] {
  const years = getYears(state.baseParams.baseYear);
  const result: number[] = [];
  const growthRate = state.baseParams.populationGrowth / 100;

  for (let i = 0; i < years.length; i++) {
    if (i === 0) {
      result.push(state.baseParams.subscribers);
    } else {
      const planned = state.baseParams.plannedNewSubscribers[years[i]] || 0;
      result.push(Math.round((result[i - 1] + planned) * (1 + growthRate)));
    }
  }
  return result;
}

function computeCumulativePriceGrowthFactor(state: AppState, years: number[]): number[] {
  const factors: number[] = [1];
  for (let i = 1; i < years.length; i++) {
    const kpi = getPriceGrowth(state, years[i]);
    factors.push(factors[i - 1] * (1 + kpi));
  }
  return factors;
}

function computeInvestmentSums(state: AppState): number[] {
  const years = getYears(state.baseParams.baseYear);
  const priceFactors = computeCumulativePriceGrowthFactor(state, years);

  return years.map((year, i) => {
    let sum = 0;
    for (const cat of state.investmentPlan.categories) {
      sum += cat.amounts[year] || 0;
    }
    return Math.round(sum * priceFactors[i]);
  });
}

function computeCapitalCosts(state: AppState): CapitalCostResult[] {
  const years = getYears(state.baseParams.baseYear);
  const investmentSums = computeInvestmentSums(state);
  const priceFactors = computeCumulativePriceGrowthFactor(state, years);
  const results: CapitalCostResult[] = [];

  let prevOutBalance = state.investmentPlan.startingBalance;

  for (let i = 0; i < years.length; i++) {
    const inBalance = prevOutBalance;
    const newInvestments = investmentSums[i];

    const depPrevious = inBalance / state.investmentPlan.weightedDepreciationYears;

    let depNew = 0;
    for (const cat of state.investmentPlan.categories) {
      for (let s = 0; s < i; s++) {
        const rawAmount = cat.amounts[years[s]] || 0;
        const adjustedAmount = rawAmount * priceFactors[s];
        depNew += adjustedAmount / cat.depreciationYears;
      }
    }

    const outBalance = inBalance + newInvestments - depPrevious - depNew;

    results.push({
      year: years[i],
      inBalance: Math.round(inBalance),
      newInvestments: Math.round(newInvestments),
      depreciationPrevious: Math.round(depPrevious),
      depreciationNew: Math.round(depNew),
      outBalance: Math.round(outBalance),
    });

    prevOutBalance = outBalance;
  }

  return results;
}

function computeSelvkost(state: AppState): SelvkostResult[] {
  const years = getYears(state.baseParams.baseYear);
  const subscribers = computeSubscribers(state);
  const capitalCosts = computeCapitalCosts(state);
  const priceFactors = computeCumulativePriceGrowthFactor(state, years);
  const realValueIncrease = state.baseParams.realValueIncrease / 100;

  const results: SelvkostResult[] = [];

  for (let i = 0; i < years.length; i++) {
    const directCosts = state.selvkostInputs.directOperatingCosts * priceFactors[i];
    const indirectCosts = state.selvkostInputs.indirectOperatingCosts * priceFactors[i];
    const otherIncome = state.selvkostInputs.otherIncome * priceFactors[i];

    const cc = capitalCosts[i];
    const calcInterest =
      ((cc.inBalance + cc.outBalance) / 2) * getCalcInterest(state, years[i]);

    const plannedNew = state.baseParams.plannedNewSubscribers[years[i]] || 0;
    const connectionFeeIncome = plannedNew * state.baseParams.connectionFee;

    const totalSelvkost =
      directCosts +
      indirectCosts +
      cc.depreciationPrevious +
      cc.depreciationNew +
      calcInterest -
      connectionFeeIncome -
      otherIncome;

    const feePerSubscriber = subscribers[i] > 0 ? totalSelvkost / subscribers[i] : 0;

    const inflationFactor = 1 / Math.pow(1 + realValueIncrease, i);
    const feeFixedKroner = feePerSubscriber * inflationFactor;

    let feeChangePercent: number | null = null;
    if (i > 0 && results[i - 1].feeFixedKroner > 0) {
      feeChangePercent =
        ((feeFixedKroner - results[i - 1].feeFixedKroner) / results[i - 1].feeFixedKroner) * 100;
    }

    results.push({
      year: years[i],
      directCosts: Math.round(directCosts),
      indirectCosts: Math.round(indirectCosts),
      depreciationPrevious: cc.depreciationPrevious,
      depreciationNew: cc.depreciationNew,
      calcInterest: Math.round(calcInterest),
      connectionFeeIncome: Math.round(connectionFeeIncome),
      otherIncome: Math.round(otherIncome),
      totalSelvkost: Math.round(totalSelvkost),
      subscribers: subscribers[i],
      feePerSubscriber: Math.round(feePerSubscriber),
      feeFixedKroner: Math.round(feeFixedKroner),
      feeChangePercent,
    });
  }

  return results;
}

function computeLeveling1(state: AppState): { results: LevelingResult[]; growthRate: number } {
  const selvkost = computeSelvkost(state);
  const totalSelvkostSum = selvkost.reduce((sum, s) => sum + s.totalSelvkost, 0);
  const baseSelvkost = selvkost[0].totalSelvkost;
  const n = selvkost.length;
  const realValueIncrease = state.baseParams.realValueIncrease / 100;

  const growthRate = findGrowthRate(baseSelvkost, totalSelvkostSum, n);

  let fundBalance = 0;
  const results: LevelingResult[] = [];

  for (let i = 0; i < n; i++) {
    const leveledIncome = baseSelvkost * Math.pow(1 + growthRate, i);
    const feePerSubscriber =
      selvkost[i].subscribers > 0 ? leveledIncome / selvkost[i].subscribers : 0;
    const inflationFactor = 1 / Math.pow(1 + realValueIncrease, i);
    const feeFixedKroner = feePerSubscriber * inflationFactor;

    let feeChangePercent: number | null = null;
    if (i > 0 && results[i - 1].feeFixedKroner > 0) {
      feeChangePercent =
        ((feeFixedKroner - results[i - 1].feeFixedKroner) / results[i - 1].feeFixedKroner) * 100;
    }

    const fundResult = leveledIncome - selvkost[i].totalSelvkost;
    fundBalance += fundResult;

    results.push({
      year: selvkost[i].year,
      leveledIncome: Math.round(leveledIncome),
      feePerSubscriber: Math.round(feePerSubscriber),
      feeFixedKroner: Math.round(feeFixedKroner),
      feeChangePercent,
      fundResult: Math.round(fundResult),
      fundBalance: Math.round(fundBalance),
    });
  }

  return { results, growthRate };
}

function computeLeveling2(
  state: AppState
): { results: FundLevelingResult[]; growthRate: number } {
  const selvkost = computeSelvkost(state);
  const years = getYears(state.baseParams.baseYear);
  const realValueIncrease = state.baseParams.realValueIncrease / 100;

  const adjustedSelvkostValues: number[] = [];
  const fundResults: {
    inBalance: number;
    interest: number;
    usage: number;
    outBalance: number;
    adjustedSelvkost: number;
  }[] = [];

  let prevFundBalance = state.fundInputs.startingBalance;

  for (let i = 0; i < years.length; i++) {
    const usage = state.fundInputs.plannedUsage[years[i]] || 0;
    const inBalance = prevFundBalance;

    const adjustedSelvkost = selvkost[i].totalSelvkost - usage;

    const interest =
      ((adjustedSelvkost + 2 * inBalance) / 2) * getCalcInterest(state, years[i]);

    const outBalance = inBalance + interest - usage;

    fundResults.push({
      inBalance,
      interest: Math.round(interest),
      usage,
      outBalance: Math.round(outBalance),
      adjustedSelvkost: Math.round(adjustedSelvkost),
    });

    adjustedSelvkostValues.push(adjustedSelvkost);
    prevFundBalance = outBalance;
  }

  const totalAdjustedSum = adjustedSelvkostValues.reduce((sum, v) => sum + v, 0);
  const baseAdjusted = adjustedSelvkostValues[0];
  const n = years.length;

  const growthRate = findGrowthRate(baseAdjusted, totalAdjustedSum, n);

  const results: FundLevelingResult[] = [];

  for (let i = 0; i < n; i++) {
    const leveledIncome = baseAdjusted * Math.pow(1 + growthRate, i);
    const feePerSubscriber =
      selvkost[i].subscribers > 0 ? leveledIncome / selvkost[i].subscribers : 0;
    const inflationFactor = 1 / Math.pow(1 + realValueIncrease, i);
    const feeFixedKroner = feePerSubscriber * inflationFactor;

    let feeChangePercent: number | null = null;
    if (i > 0 && results[i - 1].feeFixedKroner > 0) {
      feeChangePercent =
        ((feeFixedKroner - results[i - 1].feeFixedKroner) / results[i - 1].feeFixedKroner) * 100;
    }

    results.push({
      year: selvkost[i].year,
      fundInBalance: Math.round(fundResults[i].inBalance),
      fundInterest: fundResults[i].interest,
      plannedUsage: fundResults[i].usage,
      adjustedSelvkost: fundResults[i].adjustedSelvkost,
      fundOutBalance: fundResults[i].outBalance,
      leveledIncome: Math.round(leveledIncome),
      feePerSubscriber: Math.round(feePerSubscriber),
      feeFixedKroner: Math.round(feeFixedKroner),
      feeChangePercent,
    });
  }

  return { results, growthRate };
}

export function computeAll(state: AppState): CalculationResults {
  const years = getYears(state.baseParams.baseYear);
  const subscribers = computeSubscribers(state);
  const investmentSums = computeInvestmentSums(state);
  const capitalCosts = computeCapitalCosts(state);
  const selvkost = computeSelvkost(state);
  const { results: leveling1, growthRate: growthRate1 } = computeLeveling1(state);
  const { results: leveling2, growthRate: growthRate2 } = computeLeveling2(state);

  return {
    years,
    subscribers,
    investmentSums,
    capitalCosts,
    selvkost,
    leveling1,
    leveling2,
    growthRate1,
    growthRate2,
  };
}
