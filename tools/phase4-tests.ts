import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const required = [
  'app/index.tsx',
  'src/theme/gameTheme.ts',
  'src/components/game/GameHUD.tsx',
  'src/components/game/ProgressPanel.tsx',
  'src/components/game/EquationBoard.tsx',
  'src/components/game/NumberTray.tsx',
];

for (const file of required) {
  const source = readFileSync(resolve(file), 'utf8');
  if (source.length < 100) throw new Error(`${file} is unexpectedly empty.`);
}

const screen = readFileSync(resolve('app/index.tsx'), 'utf8');
for (const marker of ['GameHUD', 'ProgressPanel', 'EquationBoard', 'NumberTray', 'phase4a-premium-play']) {
  if (!screen.includes(marker)) throw new Error(`Phase 4 screen is missing ${marker}.`);
}

console.log('Phase 4A premium play-screen tests passed.');
