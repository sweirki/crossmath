import fs from 'node:fs';

const packagePath = new URL('../package.json', import.meta.url);
const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
pkg.scripts = {
  ...pkg.scripts,
  typecheck: 'tsc --noEmit',
  'phase1:test': 'tsx tools/phase1-tests.ts',
  'puzzle:validate': 'tsx tools/validate.ts',
  'puzzle:solve': 'tsx tools/solve.ts',
  'puzzle:difficulty': 'tsx tools/difficulty.ts',
  'phase1:check': 'npm run typecheck && npm run phase1:test && npm run puzzle:validate -- puzzles/sample.phase1.json'
};
pkg.devDependencies = { ...pkg.devDependencies, tsx: '^4.20.6', '@types/node': '^24.0.0' };
fs.writeFileSync(packagePath, `${JSON.stringify(pkg, null, 2)}\n`);
console.log('Phase 1 scripts and tsx dependency added to package.json.');
