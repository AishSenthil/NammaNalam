import fs from 'fs';
import path from 'path';
import libCoverage from 'istanbul-lib-coverage';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const libReport = require('istanbul-lib-report') as {
  createContext: (opts: { dir: string; coverageMap: unknown; defaultSummarizer?: string }) => unknown;
};
const reports = require('istanbul-reports') as {
  create: (name: string, opts?: Record<string, unknown>) => { execute: (ctx: unknown) => void };
};

export default async function globalTeardown() {
  const nycDir = path.resolve(process.cwd(), '.nyc_output');
  if (!fs.existsSync(nycDir)) return;

  const files = fs.readdirSync(nycDir).filter((f) => f.endsWith('.json'));
  if (files.length === 0) return;

  const coverageMap = libCoverage.createCoverageMap({});
  for (const file of files) {
    const content = fs.readFileSync(path.join(nycDir, file), 'utf-8');
    const json = JSON.parse(content) as libCoverage.CoverageMapData;
    coverageMap.merge(json);
  }

  const coverageDir = path.resolve(process.cwd(), 'coverage');
  fs.mkdirSync(coverageDir, { recursive: true });

  const context = libReport.createContext({
    dir: coverageDir,
    defaultSummarizer: 'nested',
    coverageMap,
  });

  reports.create('text').execute(context);
  reports.create('json-summary').execute(context);
  reports.create('html').execute(context);
}
