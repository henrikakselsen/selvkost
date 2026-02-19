export function formatNumber(value: number, decimals = 0): string {
  const parts = value.toFixed(decimals).split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return decimals > 0 ? parts.join(',') : parts[0];
}

export function formatCurrency(value: number, decimals = 0): string {
  return `${formatNumber(value, decimals)} kr`;
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals).replace('.', ',')} %`;
}

export function parseNorwegianNumber(input: string): number {
  const cleaned = input
    .replace(/\s/g, '')
    .replace(/\u00A0/g, '')
    .replace(',', '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

export function formatInputValue(value: number): string {
  if (value === 0) return '';
  return formatNumber(value);
}

export function formatPercentInput(value: number): string {
  if (value === 0) return '';
  return value.toString().replace('.', ',');
}
