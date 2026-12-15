// Prints a Markdown table that compares the `size` results of two checkouts:
// node scripts/reportSizes.mts <base-dir> <head-dir>

import {execFileSync} from 'node:child_process';
import {readdirSync, readFileSync} from 'node:fs';
import path from 'node:path';

type Sizes = Map<string, number>;

function measure(root: string): Sizes {
  const sizes: Sizes = new Map();
  const packagesDir = path.join(root, 'packages');
  for (const name of readdirSync(packagesDir)) {
    const cwd = path.join(packagesDir, name);
    const manifest = JSON.parse(readFileSync(path.join(cwd, 'package.json'), 'utf8')) as {
      scripts?: Record<string, string>;
    };
    if (!manifest.scripts?.size) continue;
    const output = execFileSync('pnpm', ['run', '--silent', 'size', '--json'], {
      cwd,
      encoding: 'utf8'
    });
    for (const entry of JSON.parse(output) as Array<{name: string; size: number}>) {
      if (sizes.has(entry.name)) throw new Error(`Duplicate size-limit entry: ${entry.name}`);
      sizes.set(entry.name, entry.size);
    }
  }
  return sizes;
}

function formatSize(bytes: number) {
  return bytes < 1000 ? `${bytes} B` : `${(bytes / 1000).toFixed(2)} kB`;
}

function formatChange(base: number | undefined, head: number | undefined) {
  if (base === undefined) return 'new';
  if (head === undefined) return 'removed';
  const diff = head - base;
  if (diff === 0) return '±0';
  const percent = ((diff / base) * 100).toFixed(1);
  return `${diff > 0 ? '🔺 +' : '🔽 '}${diff} B (${diff > 0 ? '+' : ''}${percent}%)`;
}

const [baseDir, headDir] = process.argv.slice(2);
const base = measure(baseDir);
const head = measure(headDir);
const names = [...new Set([...head.keys(), ...base.keys()])];
const changed = names.filter((name) => base.get(name) !== head.get(name)).length;

const rows = names.map((name) => {
  const before = base.get(name);
  const after = head.get(name);
  const cells = [
    `\`${name}\``,
    before === undefined ? '–' : formatSize(before),
    after === undefined ? '–' : formatSize(after),
    formatChange(before, after)
  ];
  return `| ${cells.join(' | ')} |`;
});

process.stdout.write(
  [
    '### Bundle size',
    '',
    changed === 0
      ? 'No changes compared to the base commit.'
      : `${changed} of ${names.length} entries changed compared to the base commit.`,
    '',
    '| Entry | Base | PR | Change |',
    '| --- | --: | --: | --: |',
    ...rows,
    '',
    'Minified and brotlied, with all dependencies ([size-limit](https://github.com/ai/size-limit)).'
  ].join('\n') + '\n'
);
