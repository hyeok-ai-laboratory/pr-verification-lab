import {test} from 'node:test';
import assert from 'node:assert/strict';
import {redeem} from '../lib/points.mjs';
test('allow entire balance', () => assert.equal(redeem(10,10),0));
test('reject invalid amounts', () => {
  for (const amount of [-1,0,0.5,11]) assert.throws(() => redeem(10,amount),RangeError);
});
