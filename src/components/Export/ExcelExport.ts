import * as XLSX from 'xlsx';
import { AppState, CalculationResults } from '../../types';

export function exportToExcel(state: AppState, results: CalculationResults) {
  const wb = XLSX.utils.book_new();

  // Input sheet
  const inputData = [
    ['Selvkostkalkulator — Input-parametre'],
    [],
    ['Basisår', state.baseParams.baseYear],
    ['Antall abonnenter', state.baseParams.subscribers],
    ['Befolkningsvekst (%)', state.baseParams.populationGrowth],
    ['Tilknytningsgebyr (kr)', state.baseParams.connectionFee],
    ['Prisvekst / KPI (%)', state.baseParams.priceGrowthCommon],
    ['Kalkylerente (%)', state.baseParams.calcInterestCommon],
    ['Prosentøkning kroneverdi (%)', state.baseParams.realValueIncrease],
    [],
    ['Direkte driftskostnader', state.selvkostInputs.directOperatingCosts],
    ['Indirekte driftskostnader', state.selvkostInputs.indirectOperatingCosts],
    ['Andre inntekter', state.selvkostInputs.otherIncome],
    [],
    ['Inn-balanse kapital', state.investmentPlan.startingBalance],
    ['Vektet avskrivningstid', state.investmentPlan.weightedDepreciationYears],
    [],
    ['Fond inn-balanse', state.fundInputs.startingBalance],
  ];
  const wsInput = XLSX.utils.aoa_to_sheet(inputData);
  XLSX.utils.book_append_sheet(wb, wsInput, 'Input');

  // Selvkost sheet
  const selvkostHeader = ['Post', ...results.years];
  const selvkostData = [
    selvkostHeader,
    ['Direkte driftskostnader', ...results.selvkost.map((s) => s.directCosts)],
    ['Indirekte driftskostnader', ...results.selvkost.map((s) => s.indirectCosts)],
    ['Avskrivninger tidligere', ...results.selvkost.map((s) => s.depreciationPrevious)],
    ['Avskrivninger nye inv.', ...results.selvkost.map((s) => s.depreciationNew)],
    ['Kalkulatoriske renter', ...results.selvkost.map((s) => s.calcInterest)],
    ['Tilknytningsgebyr', ...results.selvkost.map((s) => s.connectionFeeIncome)],
    ['Andre inntekter', ...results.selvkost.map((s) => s.otherIncome)],
    ['Total selvkost', ...results.selvkost.map((s) => s.totalSelvkost)],
    [],
    ['Antall abonnenter', ...results.selvkost.map((s) => s.subscribers)],
    ['Gebyr per abonnent (nominelt)', ...results.selvkost.map((s) => s.feePerSubscriber)],
    ['Gebyr faste kroner', ...results.selvkost.map((s) => s.feeFixedKroner)],
  ];
  const wsSelvkost = XLSX.utils.aoa_to_sheet(selvkostData);
  XLSX.utils.book_append_sheet(wb, wsSelvkost, 'Selvkost');

  // Capital costs sheet
  const capHeader = ['Post', ...results.years];
  const capData = [
    capHeader,
    ['Inn-balanse', ...results.capitalCosts.map((c) => c.inBalance)],
    ['Nye investeringer', ...results.capitalCosts.map((c) => c.newInvestments)],
    ['Avskr. tidligere', ...results.capitalCosts.map((c) => c.depreciationPrevious)],
    ['Avskr. nye inv.', ...results.capitalCosts.map((c) => c.depreciationNew)],
    ['Ut-balanse', ...results.capitalCosts.map((c) => c.outBalance)],
  ];
  const wsCap = XLSX.utils.aoa_to_sheet(capData);
  XLSX.utils.book_append_sheet(wb, wsCap, 'Kapitalkostnader');

  // Leveling 1
  const lev1Data = [
    ['Post', ...results.years],
    ['Utjevnede inntekter', ...results.leveling1.map((l) => l.leveledIncome)],
    ['Gebyr per abonnent', ...results.leveling1.map((l) => l.feePerSubscriber)],
    ['Gebyr faste kroner', ...results.leveling1.map((l) => l.feeFixedKroner)],
    ['Fond resultat', ...results.leveling1.map((l) => l.fundResult)],
    ['Fond balanse', ...results.leveling1.map((l) => l.fundBalance)],
    [],
    ['Vekstrate', results.growthRate1],
  ];
  const wsLev1 = XLSX.utils.aoa_to_sheet(lev1Data);
  XLSX.utils.book_append_sheet(wb, wsLev1, 'Utjevning metode 1');

  // Leveling 2
  const lev2Data = [
    ['Post', ...results.years],
    ['Fond inn-balanse', ...results.leveling2.map((l) => l.fundInBalance)],
    ['Renter fond', ...results.leveling2.map((l) => l.fundInterest)],
    ['Bruk av fond', ...results.leveling2.map((l) => l.plannedUsage)],
    ['Fond ut-balanse', ...results.leveling2.map((l) => l.fundOutBalance)],
    ['Justert selvkost', ...results.leveling2.map((l) => l.adjustedSelvkost)],
    ['Utjevnede inntekter', ...results.leveling2.map((l) => l.leveledIncome)],
    ['Gebyr per abonnent', ...results.leveling2.map((l) => l.feePerSubscriber)],
    ['Gebyr faste kroner', ...results.leveling2.map((l) => l.feeFixedKroner)],
    [],
    ['Vekstrate', results.growthRate2],
  ];
  const wsLev2 = XLSX.utils.aoa_to_sheet(lev2Data);
  XLSX.utils.book_append_sheet(wb, wsLev2, 'Utjevning metode 2');

  XLSX.writeFile(wb, 'selvkostkalkulator.xlsx');
}
