const { test } = require('node:test');
const assert = require('node:assert');
const { responseText } = require('../scripts/check-pr-standards.js');

test('takes the text of a plain response', () => {
  assert.strictEqual(responseText({ content: [{ type: 'text', text: 'High Priority Issues: 0' }] }), 'High Priority Issues: 0');
});

test('skips non-text blocks such as thinking', () => {
  const body = { content: [{ type: 'thinking', thinking: '…' }, { type: 'text', text: 'Summary' }] };
  assert.strictEqual(responseText(body), 'Summary');
});

test('joins several text blocks in order', () => {
  const body = { content: [{ type: 'text', text: 'one' }, { type: 'text', text: 'two' }] };
  assert.strictEqual(responseText(body), 'one\ntwo');
});

test('fails with the stop reason and block types when there is no text', () => {
  assert.throws(
    () => responseText({ stop_reason: 'max_tokens', content: [{ type: 'thinking', thinking: '…' }] }),
    /no text \(stop_reason: max_tokens; content blocks: thinking\)/,
  );
  assert.throws(() => responseText({ stop_reason: 'refusal', content: [] }), /stop_reason: refusal; content blocks: none/);
});
