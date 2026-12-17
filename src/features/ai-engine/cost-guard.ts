
import type { CostEstimate } from './types';

export type CostGuardInput = {
  providerName: string;
  providerCostCents: number;
  customerPriceCents: number;
  additionalExpensesCents: number;
  creditsAvailable: number;
  creditValueCents: number;
  minimumMarginCents: number;
};

export function estimateCost(
  input: CostGuardInput
): CostEstimate {
  const values = [
    input.providerCostCents,
    input.customerPriceCents,
    input.additionalExpensesCents,
    input.creditsAvailable,
    input.creditValueCents,
    input.minimumMarginCents,
  ];

  if (
    !values.every(Number.isSafeInteger) ||
    values.some(value => value < 0) ||
    input.creditValueCents <= 0
  ) {
    throw new Error('Invalid cost calculation values.');
  }

  const studioMarginCents =
    input.customerPriceCents -
    input.providerCostCents -
    input.additionalExpensesCents;

  const creditsNeeded = Math.ceil(
    input.customerPriceCents / input.creditValueCents
  );

  const marginApproved =
    studioMarginCents >= input.minimumMarginCents;

  const creditsApproved =
    input.creditsAvailable >= creditsNeeded;

  let reason: string | undefined;

  if (!marginApproved) {
    reason = 'Studio margin is below the required minimum.';
  } else if (!creditsApproved) {
    reason = 'Customer credits are insufficient.';
  }

  return {
    providerName: input.providerName,
    providerCostCents: input.providerCostCents,
    customerPriceCents: input.customerPriceCents,
    additionalExpensesCents: input.additionalExpensesCents,
    studioMarginCents,
    creditsNeeded,
    canProceed: marginApproved && creditsApproved,
    reason,
  };
}
