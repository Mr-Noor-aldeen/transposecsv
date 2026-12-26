/* Run with: node test.js */
const assert = require('assert');
const T = require('./core.js');

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok   ' + name); }
  catch (err) { console.error('FAIL ' + name); console.error('     ' + err.message); process.exitCode = 1; }
}

const SQUARE = T.parseCsv('name,city\nAna,Lisbon\nBen,Berlin');

test('a table flips', () => {
  assert.deepStrictEqual(T.transpose(SQUARE).rows, [
    ['name', 'Ana', 'Ben'],
    ['city', 'Lisbon', 'Berlin']
  ]);
});

test('the old header becomes the first column', () => {
  assert.strictEqual(T.transpose(SQUARE).rows[0][0], 'name');
});

test('the new width is the old number of rows', () => {
  assert.strictEqual(T.transpose(SQUARE).width, 3);
});

test('the new height is the old number of columns', () => {
  assert.strictEqual(T.transpose(SQUARE).height, 2);
});

test('flipping twice gives the original back', () => {
  const once = T.transpose(SQUARE).rows;
  assert.deepStrictEqual(T.transpose(once).rows, SQUARE);
});

test('a ragged table is padded before flipping, and the padding is counted', () => {
  const rows = T.parseCsv('a,b,c\n1,2\n3,4,5');
  const out = T.transpose(rows);
  assert.strictEqual(out.padded, 1);
  assert.strictEqual(out.rows.length, 3);
});

test('the padded cell is empty, not undefined', () => {
  const rows = T.parseCsv('a,b,c\n1,2\n3,4,5');
  const out = T.transpose(rows);
  assert.strictEqual(out.rows[2][1], '');
});

test('a single row becomes a single column', () => {
  const out = T.transpose(T.parseCsv('a,b,c'));
  assert.deepStrictEqual(out.rows, [['a'], ['b'], ['c']]);
});

test('a single column becomes a single row', () => {
  const out = T.transpose(T.parseCsv('a\n1\n2'));
  assert.deepStrictEqual(out.rows, [['a', '1', '2']]);
});

test('one cell stays one cell', () => {
  assert.deepStrictEqual(T.transpose([['x']]).rows, [['x']]);
});

test('an empty file is refused with a reason', () => {
  assert.match(T.transpose([]).reason, /empty/);
});

test('a quoted comma stays one cell through a flip', () => {
  const rows = T.parseCsv('name,note\n"Silva, Ana",fine');
  const out = T.transpose(rows);
  assert.deepStrictEqual(out.rows[0], ['name', 'Silva, Ana']);
});

test('a value holding a comma is quoted on the way out', () => {
  const rows = T.parseCsv('name,note\n"Silva, Ana",fine');
  assert.ok(T.toCsv(T.transpose(rows).rows).indexOf('"Silva, Ana"') > -1);
});

test('a trailing blank line is not a row', () => {
  assert.strictEqual(T.parseCsv('a,b\n1,2\n\n').length, 2);
});

test('a semicolon file is read as columns', () => {
  assert.deepStrictEqual(T.parseCsv('a;b\n1;2')[1], ['1', '2']);
});

test('the input is not modified', () => {
  const before = JSON.stringify(SQUARE);
  T.transpose(SQUARE);
  assert.strictEqual(JSON.stringify(SQUARE), before);
});

test('accents and other scripts survive the flip', () => {
  const rows = T.parseCsv('name,city\nمحمد,عمّان');
  const out = T.transpose(rows);
  assert.strictEqual(out.rows[0][1], 'محمد');
  assert.strictEqual(out.rows[1][1], 'عمّان');
});

test('reads a UTF-16 file the way Excel writes one for Arabic', () => {
  const text = '\u0627\u0644\u0627\u0633\u0645';
  const bytes = new Uint8Array(2 + text.length * 2);
  bytes[0] = 0xFF; bytes[1] = 0xFE;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    bytes[2 + i * 2] = code & 0xFF;
    bytes[3 + i * 2] = code >> 8;
  }
  const out = T.decodeBytes(bytes);
  assert.strictEqual(out.encoding, 'utf-16le');
  assert.strictEqual(out.text, text);
});

test('still guesses Windows-1256 for a page of Arabic bytes', () => {
  const out = T.decodeBytes(new Uint8Array([0xE3, 0xCD, 0xE3, 0xCF]));
  assert.strictEqual(out.encoding, 'windows-1256');
  assert.strictEqual(out.text, '\u0645\u062D\u0645\u062F');
});

console.log('\n' + passed + ' checks passed');
if (passed !== 19) { console.error('expected 19 checks, ran ' + passed); process.exitCode = 1; }
