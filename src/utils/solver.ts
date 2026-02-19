/**
 * Finds a constant growth rate r such that the sum of
 * baseValue * (1+r)^t for t=0..n-1 equals targetSum.
 * Uses bisection method for robustness.
 */
export function findGrowthRate(
  baseValue: number,
  targetSum: number,
  n: number,
  tolerance = 1e-10,
  maxIterations = 1000
): number {
  if (baseValue <= 0 || n <= 0) return 0;

  function computeSum(r: number): number {
    let sum = 0;
    for (let t = 0; t < n; t++) {
      sum += baseValue * Math.pow(1 + r, t);
    }
    return sum;
  }

  let lo = -0.5;
  let hi = 2.0;

  while (computeSum(hi) < targetSum && hi < 100) {
    hi *= 2;
  }
  while (computeSum(lo) > targetSum && lo > -0.99) {
    lo = lo * 2;
    if (lo < -0.99) lo = -0.99;
  }

  for (let i = 0; i < maxIterations; i++) {
    const mid = (lo + hi) / 2;
    const sum = computeSum(mid);
    if (Math.abs(sum - targetSum) < tolerance) {
      return mid;
    }
    if (sum < targetSum) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  return (lo + hi) / 2;
}
