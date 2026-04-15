export function calcFV(principal, annualRate, years) {
  const p = Number(principal) || 0;
  const r = (Number(annualRate) || 0) / 100;
  const n = Number(years) || 0;

  return Math.round(p * Math.pow(1 + r, n));
}

export function calcSIPFutureValue(monthlyInvestment, annualRate, years) {
  const monthly = Number(monthlyInvestment) || 0;
  const monthlyRate = (Number(annualRate) || 0) / 100 / 12;
  const months = Math.max(0, Math.round((Number(years) || 0) * 12));

  if (monthlyRate === 0) {
    return Math.round(monthly * months);
  }

  return Math.round(monthly * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
}

export function projectGrowthSeries(monthlyInvestment, annualRate, years) {
  const duration = Math.max(1, Number(years) || 1);
  const points = [];

  for (let year = 1; year <= duration; year += 1) {
    points.push({
      label: `Y${year}`,
      value: calcSIPFutureValue(monthlyInvestment, annualRate, year)
    });
  }

  return points;
}

