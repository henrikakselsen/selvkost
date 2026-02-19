export interface SSBKpiData {
  years: number[];
  values: number[];
  updated: string;
}

const TABLE_URL = 'https://data.ssb.no/api/pxwebapi/v2/tables/12880';

async function fetchAvailableYears(): Promise<number[]> {
  const res = await fetch(`${TABLE_URL}/metadata?lang=no`);
  if (!res.ok) throw new Error(`SSB metadata feil: ${res.status}`);
  const meta = await res.json();
  const yearKeys = Object.keys(meta.dimension?.Tid?.category?.index ?? {});
  return yearKeys.map(Number).filter((y) => !isNaN(y));
}

/**
 * Fetches KPI (Consumer Price Index) forecasts from SSB table 12880
 * "Makroøkonomiske hovedstørrelser. Regnskap og prognoser"
 * via the PxWebApi v2.
 */
export async function fetchSSBKpiForecasts(
  fromYear: number,
  toYear: number
): Promise<SSBKpiData> {
  const availableYears = await fetchAvailableYears();
  const requestedYears = availableYears.filter(
    (y) => y >= fromYear && y <= toYear
  );

  if (requestedYears.length === 0) {
    throw new Error(
      `SSB har ikke KPI-data for perioden ${fromYear}–${toYear}. ` +
      `Tilgjengelige år: ${availableYears[0]}–${availableYears[availableYears.length - 1]}.`
    );
  }

  const yearParam = requestedYears.join(',');

  // Build URL manually — SSB requires literal brackets, not percent-encoded
  const url =
    `${TABLE_URL}/data?lang=no` +
    `&valueCodes[ContentsCode]=KPI` +
    `&valueCodes[Tid]=${yearParam}` +
    `&outputFormat=json-stat2`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`SSB API feil: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();

  const timeDim = data.dimension?.Tid?.category;
  if (!timeDim || !data.value) {
    throw new Error('Ugyldig respons fra SSB API');
  }

  const years: number[] = [];
  const values: number[] = [];

  const yearKeys = Object.keys(timeDim.index).sort(
    (a, b) => timeDim.index[a] - timeDim.index[b]
  );

  for (const yearKey of yearKeys) {
    const idx = timeDim.index[yearKey];
    const val = data.value[idx];
    if (val !== null && val !== undefined) {
      years.push(parseInt(yearKey));
      values.push(val);
    }
  }

  return {
    years,
    values,
    updated: data.updated || '',
  };
}
