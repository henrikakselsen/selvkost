import React, { useCallback, useState } from 'react';
import { BaseParameters, NUM_YEARS } from '../../types';
import { NumberInput } from '../UI/NumberInput';
import { YearGrid } from '../UI/YearGrid';
import { fetchSSBKpiForecasts, SSBKpiData } from '../../utils/ssbApi';
import './Steps.css';

interface Step1Props {
  params: BaseParameters;
  onChange: (params: BaseParameters) => void;
  getError: (field: string) => string | undefined;
}

export const Step1Params: React.FC<Step1Props> = ({ params, onChange, getError }) => {
  const years = Array.from({ length: NUM_YEARS }, (_, i) => params.baseYear + i);

  const [ssbLoading, setSSBLoading] = useState(false);
  const [ssbError, setSSBError] = useState<string | null>(null);
  const [ssbData, setSSBData] = useState<SSBKpiData | null>(null);

  const update = useCallback(
    (key: keyof BaseParameters, value: number | boolean) => {
      onChange({ ...params, [key]: value });
    },
    [params, onChange]
  );

  const updateYearlyValue = useCallback(
    (key: 'plannedNewSubscribers' | 'priceGrowthPerYear' | 'calcInterestPerYear', year: number, value: number) => {
      onChange({
        ...params,
        [key]: { ...params[key], [year]: value },
      });
    },
    [params, onChange]
  );

  const handleFetchSSB = useCallback(async () => {
    setSSBLoading(true);
    setSSBError(null);
    try {
      const lastYear = params.baseYear + NUM_YEARS - 1;
      const maxSSBYear = new Date().getFullYear() + 3;
      const fetchTo = Math.min(lastYear, maxSSBYear);
      const fetchFrom = Math.max(params.baseYear, 1991);

      if (fetchFrom > fetchTo) {
        setSSBError('SSB har ikke prognoser for valgt periode.');
        setSSBLoading(false);
        return;
      }

      const data = await fetchSSBKpiForecasts(fetchFrom, fetchTo);
      setSSBData(data);

      const allYears = Array.from({ length: NUM_YEARS }, (_, i) => params.baseYear + i);
      const ssbMap = new Map(data.years.map((y, i) => [y, data.values[i]]));

      const newPerYear: Record<number, number> = {};
      for (const y of allYears) {
        newPerYear[y] = ssbMap.get(y) ?? params.priceGrowthCommon;
      }

      onChange({
        ...params,
        priceGrowthPerYear: newPerYear,
        usePriceGrowthPerYear: true,
      });
    } catch (err) {
      setSSBError(
        err instanceof Error ? err.message : 'Kunne ikke hente data fra SSB.'
      );
    } finally {
      setSSBLoading(false);
    }
  }, [params, onChange]);

  return (
    <div className="step-content">
      <div className="intro-banner">
        <h2 className="intro-title">Selvkostkalkulator for avløpstjenester</h2>
        <p className="intro-text">
          Denne kalkulatoren hjelper økonomiansvarlige i norske kommuner med å beregne selvkost
          for avløpstjenester i henhold til selvkostforskriften. Verktøyet erstatter kompliserte
          regneark og gir deg en komplett oversikt over driftskostnader, kapitalkostnader,
          investeringsplaner og gebyrberegning — med mulighet for utjevning over tid.
        </p>
        <p className="intro-text">
          Fyll inn parametrene steg for steg. Alle beregninger oppdateres automatisk. Når du er
          ferdig, kan du sammenligne ulike utjevningsmetoder, eksportere resultatene til PDF eller
          Excel, og lagre scenarioer for senere bruk.
        </p>
      </div>

      <h2 className="step-title">Steg 1: Grunnleggende parametre</h2>
      <p className="step-description">
        Fyll inn grunnleggende data for beregningen. Disse verdiene brukes gjennom hele kalkylen.
      </p>

      <div className="card">
        <h3 className="card-title">Tidshorisont</h3>
        <div className="form-row">
          <NumberInput
            label="Basisår"
            value={params.baseYear}
            onChange={(v) => update('baseYear', v)}
            integer
            noFormat
            placeholder="2025"
          />
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Abonnenter og vekst</h3>
        <div className="form-row">
          <NumberInput
            label="Antall abonnenter (bolig + fritid)"
            value={params.subscribers}
            onChange={(v) => update('subscribers', v)}
            integer
            min={1}
            error={getError('subscribers')}
          />
          <NumberInput
            label="Antatt befolkningsvekst"
            value={params.populationGrowth}
            onChange={(v) => update('populationGrowth', v)}
            suffix="%"
            decimals={2}
            min={0}
            max={100}
            error={getError('populationGrowth')}
          />
          <NumberInput
            label="Tilknytningsgebyr per ny abonnent"
            value={params.connectionFee}
            onChange={(v) => update('connectionFee', v)}
            suffix="kr"
            integer
            min={0}
            error={getError('connectionFee')}
          />
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Prisvekst / KPI</h3>
        <p className="card-description">
          Angi forventet årlig prisvekst (KPI). Du kan bruke en felles sats for alle år, eller hente
          SSBs offisielle prognoser fra Konjunkturtendensene (tabell 12880) og sette individuelle verdier per år.
        </p>
        <div className="form-row">
          <NumberInput
            label="Felles prisvekst (KPI)"
            value={params.priceGrowthCommon}
            onChange={(v) => update('priceGrowthCommon', v)}
            suffix="%"
            decimals={2}
            min={0}
            max={100}
            error={getError('priceGrowthCommon')}
          />
        </div>

        <div className="ssb-section">
          <button
            className="btn btn-ssb"
            onClick={handleFetchSSB}
            disabled={ssbLoading}
          >
            {ssbLoading ? 'Henter fra SSB...' : 'Hent KPI-prognoser fra SSB'}
          </button>
          {ssbError && <span className="ssb-error">{ssbError}</span>}
          {ssbData && !ssbError && (
            <span className="ssb-success">
              Hentet SSB-prognoser for {ssbData.years[0]}–{ssbData.years[ssbData.years.length - 1]}.
              {' '}År uten SSB-data bruker felles KPI ({params.priceGrowthCommon.toFixed(1).replace('.', ',')} %).
              {' '}Sist oppdatert: {new Date(ssbData.updated).toLocaleDateString('nb-NO')}.
            </span>
          )}
        </div>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={params.usePriceGrowthPerYear}
            onChange={(e) => update('usePriceGrowthPerYear', e.target.checked)}
          />
          Sett prisvekst per år
        </label>
        {params.usePriceGrowthPerYear && (
          <YearGrid
            years={years}
            label="Prisvekst per år (%)"
            values={params.priceGrowthPerYear}
            onChange={(year, value) => updateYearlyValue('priceGrowthPerYear', year, value)}
            suffix="%"
            decimals={2}
            integer={false}
          />
        )}
      </div>

      <div className="card">
        <h3 className="card-title">Kalkylerente</h3>
        <p className="card-description">
          Kalkylerenten er den renten kommunen bruker for å beregne kapitalkostnaden av bundne midler
          i selvkostkalkylen. Den representerer alternativkostnaden ved at kommunens kapital er bundet
          i anleggsmidler fremfor å gi avkastning andre steder. Kommunal- og distriktsdepartementet
          anbefaler å bruke 5-årig swaprente med et risikotillegg.
        </p>
        <div className="form-row">
          <NumberInput
            label="Felles kalkylerente"
            value={params.calcInterestCommon}
            onChange={(v) => update('calcInterestCommon', v)}
            suffix="%"
            decimals={2}
            min={0}
            max={100}
            error={getError('calcInterestCommon')}
          />
        </div>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={params.useCalcInterestPerYear}
            onChange={(e) => update('useCalcInterestPerYear', e.target.checked)}
          />
          Sett kalkylerente per år
        </label>
        {params.useCalcInterestPerYear && (
          <YearGrid
            years={years}
            label="Kalkylerente per år (%)"
            values={params.calcInterestPerYear}
            onChange={(year, value) => updateYearlyValue('calcInterestPerYear', year, value)}
            suffix="%"
            decimals={2}
            integer={false}
          />
        )}
      </div>

      <div className="card">
        <h3 className="card-title">Inflasjonsjustering</h3>
        <p className="card-description">
          Denne satsen brukes til å omregne fremtidige nominelle gebyrer til faste kroner
          (basisår-kroner), slik at du kan sammenligne gebyrnivået over tid uten effekten av
          generell prisstigning. En sats på f.eks. 4 % betyr at en krone neste år er verdt
          ca. 96 øre i dag. Jo høyere sats, desto større nedjustering av fremtidige beløp.
        </p>
        <div className="form-row">
          <NumberInput
            label="Prosentøkning ved dagens kroneverdi"
            value={params.realValueIncrease}
            onChange={(v) => update('realValueIncrease', v)}
            suffix="%"
            decimals={2}
            min={0}
            max={100}
            error={getError('realValueIncrease')}
          />
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Planlagte bolker nye abonnenter</h3>
        <p className="card-description">
          Legg inn ekstra abonnenter per år (f.eks. nytt hytteområde). Standard: 0.
        </p>
        <YearGrid
          years={years}
          label="Nye abonnenter per år"
          values={params.plannedNewSubscribers}
          onChange={(year, value) => updateYearlyValue('plannedNewSubscribers', year, value)}
          integer
        />
      </div>
    </div>
  );
};
