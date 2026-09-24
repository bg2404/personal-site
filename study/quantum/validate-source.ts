import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const expected = 'b32839a65dccd492213e9a71eff94459c606db442a5c105330c57f3a35e36731';
const marker = '/**\n * Quantum Tic-Tac-Toe';
const core = (text: string) => {
  assert(text.includes(marker), 'Cannot find rules body');
  return text.slice(text.indexOf(marker));
};
const pinned = core(readFileSync(new URL('../../src/components/blog/quantum-engine.ts', import.meta.url), 'utf8'));
assert.equal(createHash('sha256').update(pinned).digest('hex'), expected, 'Rules snapshot changed');
if (process.argv[2]) {
  assert.equal(core(readFileSync(process.argv[2], 'utf8')), pinned, 'Production transition code differs');
}
console.log(`Rules body verified: SHA-256 ${expected}`);
