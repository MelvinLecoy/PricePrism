import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, runAudit } from './audit-data.mjs';

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1] && !process.argv[idx + 1].startsWith('--')) {
    return process.argv[idx + 1];
  }
  return fallback;
}

const label = getArg('--label', 'snapshot');
const notes = getArg('--notes', 'Verified PricePrism dataset snapshot.');
const runType = getArg('--type', 'periodic_refresh');
const force = process.argv.includes('--force');
const allowDrift = process.argv.includes('--allow-drift');

const slug = label
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, '-')
  .replace(/^-+|-+$/g, '');

const report = await runAudit({ allowDrift });

if (report.errors.length > 0) {
  console.error('\n✗ Cannot record run: Data Consistency & Validity Audit failed with errors:');
  for (const e of report.errors) console.error(`  - ${e}`);
  process.exit(1);
}

const runId = `${report.vintageDate}_${slug}`;
const runsDir = path.join(ROOT_DIR, 'data', 'runs');
const auditDir = path.join(ROOT_DIR, 'data', 'audit');
fs.mkdirSync(runsDir, { recursive: true });
fs.mkdirSync(auditDir, { recursive: true });

const runPath = path.join(runsDir, `${runId}.json`);
if (fs.existsSync(runPath) && !force) {
  console.error(`✗ Run record already exists: ${path.relative(ROOT_DIR, runPath)} (immutable history; pick a new --label or pass --force).`);
  process.exit(1);
}

const runRecord = {
  runId,
  recordedAt: report.auditedAt,
  vintageDate: report.vintageDate,
  protocolVersion: report.protocolVersion,
  runType,
  previousRunFile: report.previousRunFile,
  citiesTouched: Object.keys(report.samePersonMatrix),
  notes,
  auditSummary: report.summary,
  warnings: report.warnings,
  diffsVsPreviousRun: report.diffsVsPreviousRun,
  categoryStats: report.categoryStats,
  samePersonMatrix: report.samePersonMatrix,
  snapshot: report.snapshot,
};

fs.writeFileSync(runPath, JSON.stringify(runRecord, null, 2) + '\n', 'utf8');

const { snapshot: _omit, ...publicReport } = report;
fs.writeFileSync(
  path.join(auditDir, 'latest-audit-report.json'),
  JSON.stringify(publicReport, null, 2) + '\n',
  'utf8'
);

console.log(`✓ Recorded immutable PricePrism run manifest: ${path.relative(ROOT_DIR, runPath)}`);
console.log(`✓ Updated latest audit scorecard: data/audit/latest-audit-report.json`);
console.log(
  `  Summary: ${report.summary.citiesAudited} cities, ${report.summary.anchorsAudited} anchors, ` +
  `${report.summary.diffsDetected} diffs vs prior run, ${report.summary.warnings} warnings, 0 errors.`
);
