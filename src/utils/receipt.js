// The user's own spend on a receipt. A share of 0 is a real value (someone else
// paid), so only fall back to the full total when no share was recorded.
export const getUserSpend = (receipt) =>
  Number(receipt?.user_share ?? receipt?.total_amount ?? 0) || 0;
