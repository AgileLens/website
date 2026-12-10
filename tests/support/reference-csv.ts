// The spreadsheet is an editorial reference. Only the audit reads it.
export function readCsv(source: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  let closed = false;
  const input = source.replace(/^\uFEFF/, '');

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (input[i + 1] === '"') { field += '"'; i++; }
      else { quoted = false; closed = true; }
      continue;
    }
    if (ch === ',' || ch === '\n' || ch === '\r') {
      row.push(field);
      field = '';
      closed = false;
      if (ch !== ',') {
        if (ch === '\r' && input[i + 1] === '\n') i++;
        rows.push(row);
        row = [];
      }
    } else if (ch === '"' && !field && !closed) {
      quoted = true;
    } else {
      if (closed || ch === '"') throw new Error(`Invalid quote in record ${rows.length + 1}`);
      field += ch;
    }
  }
  if (quoted) throw new Error(`Unclosed quote in record ${rows.length + 1}`);
  if (field || closed || row.length) rows.push([...row, field]);
  return rows;
}

export function readColumns(source: string, columns: string[]) {
  const [header = [], ...rows] = readCsv(source);
  const indices = columns.map(name => {
    const index = header.indexOf(name);
    if (index < 0 || header.lastIndexOf(name) !== index) throw new Error(`Missing or duplicate column: ${name}`);
    return index;
  });
  return rows.map((row, i) => {
    if (row.length !== header.length) throw new Error(`Wrong column count in record ${i + 2}`);
    return Object.fromEntries(columns.map((name, j) => [name, row[indices[j]]]));
  });
}
