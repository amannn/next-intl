// Prints Markdown tables that compare the `size` results of two checkouts:
// node scripts/reportSizes.mts <base-dir> <head-dir>

import {execFileSync} from 'node:child_process';
import {readdirSync, readFileSync} from 'node:fs';
import path from 'node:path';

// Package name → size-limit entry name → size in bytes
type Sizes = Map<string, Map<string, number>>;

function measure(root: string): Sizes {
  const sizes: Sizes = new Map();
  const packagesDir = path.join(root, 'packages');
  for (const dir of readdirSync(packagesDir)) {
    const cwd = path.join(packagesDir, dir);
    const manifest = JSON.parse(readFileSync(path.join(cwd, 'package.json'), 'utf8')) as {
      name: string;
      scripts?: Record<string, string>;
    };
    if (!manifest.scripts?.size) continue;
    const output = execFileSync('pnpm', ['run', '--silent', 'size', '--json'], {
      cwd,
      encoding: 'utf8'
    });
    const entries = new Map<string, number>();
    for (const entry of JSON.parse(output) as Array<{name: string; size: number}>) {
      if (entries.has(entry.name)) throw new Error(`Duplicate size-limit entry: ${entry.name}`);
      entries.set(entry.name, entry.size);
    }
    sizes.set(manifest.name, entries);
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
  const percent = ((diff / base) * 100).toFixed(1);
  return `${diff > 0 ? '🔺 +' : '🔽 '}${diff} B (${diff > 0 ? '+' : ''}${percent}%)`;
}

const [baseDir, headDir] = process.argv.slice(2);
const base = measure(baseDir);
const head = measure(headDir);
let changed = 0;

// Only changed entries are listed, grouped by package
const sections = [...new Set([...head.keys(), ...base.keys()])].flatMap((packageName) => {
  const baseEntries = base.get(packageName);
  const headEntries = head.get(packageName);
  const names = [...new Set([...(headEntries?.keys() ?? []), ...(baseEntries?.keys() ?? [])])];
  const rows = names.flatMap((name) => {
    const before = baseEntries?.get(name);
    const after = headEntries?.get(name);
    if (before === after) return [];
    changed++;
    const cells = [
      `\`${name}\``,
      before === undefined ? '–' : formatSize(before),
      after === undefined ? '–' : formatSize(after),
      formatChange(before, after)
    ];
    return [`| ${cells.join(' | ')} |`];
  });
  if (rows.length === 0) return [];
  return [
    `#### \`${packageName}\``,
    '',
    '| Entry | Base | PR | Change |',
    '| --- | --: | --: | --: |',
    ...rows,
    ''
  ];
});

process.stdout.write(
  [
    '### Bundle size',
    '',
    ...(changed === 0
      ? ['No changes compared to the base commit.']
      : [
          `${changed} ${changed === 1 ? 'entry' : 'entries'} changed compared to the base commit.`,
          '',
          ...sections,
          'Minified and brotlied, with all dependencies ([size-limit](https://github.com/ai/size-limit)).'
        ])
  ].join('\n') + '\n'
);
