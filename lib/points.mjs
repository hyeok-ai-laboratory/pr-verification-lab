export function redeem(balance, amount) {
  if (balance < 0 || !Number.isSafeInteger(balance) || !Number.isSafeInteger(amount)
    || amount <= 0 || amount > balance) throw new RangeError('Invalid redemption');
  return balance - amount;
}
