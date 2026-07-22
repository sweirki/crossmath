import fs from 'node:fs';

const app = fs.readFileSync('app/index.tsx', 'utf8');
const board = fs.readFileSync('src/components/game/EquationBoard.tsx', 'utf8');
const tray = fs.readFileSync('src/components/game/NumberTray.tsx', 'utf8');

const checks: Array<[boolean, string]> = [
  [tray.includes('PanResponder.create'), 'Number tray must use PanResponder for dragging.'],
  [tray.includes('Animated.ValueXY'), 'Dragged tiles must animate their translation.'],
  [tray.includes('onDragEnd'), 'Number tray must report completed drags.'],
  [board.includes('measureInWindow'), 'Equation slots must expose screen-space drop zones.'],
  [board.includes('activeDropVariableId'), 'Equation board must support hover highlighting.'],
  [app.includes('scrollEnabled={!draggingTileId}'), 'Scrolling must pause during a drag.'],
  [app.includes("dispatch({ type: 'PLACE_SELECTED', variableId })"), 'Valid drops must place through the existing game reducer.'],
];

for (const [passed, message] of checks) {
  if (!passed) throw new Error(message);
}

console.log('Phase 4B drag-and-drop foundation tests passed.');
