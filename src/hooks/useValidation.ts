import { useMemo } from 'react';
import { AppState, ValidationError, NUM_YEARS } from '../types';

export function useValidation(state: AppState) {
  const errors = useMemo(() => {
    const errs: ValidationError[] = [];
    const { baseParams, investmentPlan, fundInputs } = state;

    if (!Number.isInteger(baseParams.subscribers) || baseParams.subscribers < 1) {
      errs.push({
        field: 'subscribers',
        message: 'Antall abonnenter må være et heltall større eller lik 1',
      });
    }

    if (baseParams.populationGrowth < 0 || baseParams.populationGrowth > 100) {
      errs.push({
        field: 'populationGrowth',
        message: 'Befolkningsvekst må være mellom 0 og 100 %',
      });
    }

    if (baseParams.connectionFee < 0) {
      errs.push({
        field: 'connectionFee',
        message: 'Tilknytningsgebyr må være 0 eller høyere',
      });
    }

    if (baseParams.priceGrowthCommon < 0 || baseParams.priceGrowthCommon > 100) {
      errs.push({
        field: 'priceGrowthCommon',
        message: 'Prisvekst / KPI må være mellom 0 og 100 %',
      });
    }

    if (baseParams.calcInterestCommon < 0 || baseParams.calcInterestCommon > 100) {
      errs.push({
        field: 'calcInterestCommon',
        message: 'Kalkylerente må være mellom 0 og 100 %',
      });
    }

    if (baseParams.realValueIncrease < 0 || baseParams.realValueIncrease > 100) {
      errs.push({
        field: 'realValueIncrease',
        message: 'Prosentøkning kroneverdi må være mellom 0 og 100 %',
      });
    }

    if (investmentPlan.startingBalance < 0) {
      errs.push({
        field: 'startingBalance',
        message: 'Inn-balanse kan ikke være negativ',
      });
    }

    if (investmentPlan.weightedDepreciationYears <= 0) {
      errs.push({
        field: 'weightedDepreciationYears',
        message: 'Vektet avskrivningstid må være et positivt tall',
      });
    }

    for (const cat of investmentPlan.categories) {
      if (cat.depreciationYears <= 0) {
        errs.push({
          field: `cat-${cat.id}-depreciation`,
          message: `Avskrivningstid for "${cat.name}" må være positiv`,
        });
      }
      const years = Array.from({ length: NUM_YEARS }, (_, i) => baseParams.baseYear + i);
      for (const year of years) {
        const amt = cat.amounts[year];
        if (amt !== undefined && amt < 0) {
          errs.push({
            field: `cat-${cat.id}-${year}`,
            message: `Investeringsbeløp for "${cat.name}" i ${year} kan ikke være negativt`,
          });
        }
      }
    }

    if (fundInputs.startingBalance < 0) {
      errs.push({
        field: 'fundStartingBalance',
        message: 'Fondets inn-balanse kan ikke være negativ',
      });
    }

    const years = Array.from({ length: NUM_YEARS }, (_, i) => baseParams.baseYear + i);
    for (const year of years) {
      const usage = fundInputs.plannedUsage[year];
      if (usage !== undefined && usage < 0) {
        errs.push({
          field: `fundUsage-${year}`,
          message: `Bruk av fond i ${year} kan ikke være negativt`,
        });
      }
    }

    return errs;
  }, [state]);

  const hasErrors = errors.length > 0;

  const getError = (field: string): string | undefined => {
    return errors.find((e) => e.field === field)?.message;
  };

  const stepsValid = useMemo(() => {
    const step1Fields = [
      'subscribers',
      'populationGrowth',
      'connectionFee',
      'priceGrowthCommon',
      'calcInterestCommon',
      'realValueIncrease',
    ];
    const step1Valid = !errors.some((e) => step1Fields.includes(e.field));

    const step2Valid =
      step1Valid &&
      !errors.some(
        (e) =>
          e.field === 'startingBalance' ||
          e.field === 'weightedDepreciationYears' ||
          e.field.startsWith('cat-')
      );

    const step3Valid = step2Valid;

    return {
      1: true,
      2: step1Valid,
      3: step2Valid,
      4: step3Valid,
      5: step3Valid,
      6: step3Valid,
    };
  }, [errors]);

  return { errors, hasErrors, getError, stepsValid };
}
