import { useCallback, useRef } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutRectangle } from 'react-native';
import type { EquationToken } from '../../engine';
import type { GameSnapshot, GameState } from '../../game';
import { tileForVariable } from '../../game';
import { gameTheme } from '../../theme/gameTheme';

export interface DropZone extends LayoutRectangle {
  variableId: string;
}

interface EquationBoardProps {
  state: GameState;
  snapshot: GameSnapshot;
  activeDropVariableId?: string;
  onSlotPress: (variableId: string, filled: boolean) => void;
  onDropZoneChange: (zone: DropZone) => void;
}

function VariableSlot({
  variableId,
  value,
  active,
  onPress,
  onDropZoneChange,
}: {
  variableId: string;
  value?: number;
  active: boolean;
  onPress: () => void;
  onDropZoneChange: (zone: DropZone) => void;
}) {
  const ref = useRef<View>(null);

  const measure = useCallback(() => {
    requestAnimationFrame(() => {
      ref.current?.measureInWindow((x, y, width, height) => {
        onDropZoneChange({ variableId, x, y, width, height });
      });
    });
  }, [onDropZoneChange, variableId]);

  return (
    <Pressable
      ref={ref}
      onLayout={measure}
      onPress={onPress}
      style={({ pressed }) => [
        styles.slot,
        value !== undefined && styles.slotFilled,
        active && styles.slotActive,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.slotText, value === undefined && styles.placeholder]}>{value ?? '?'}</Text>
    </Pressable>
  );
}

export function EquationBoard({
  state,
  snapshot,
  activeDropVariableId,
  onSlotPress,
  onDropZoneChange,
}: EquationBoardProps) {
  const renderToken = (token: EquationToken, key: string) => {
    if (token.kind === 'operator') return <Text key={key} style={styles.operator}>{token.operator}</Text>;
    if (token.kind === 'value') return <View key={key} style={styles.fixed}><Text style={styles.fixedText}>{token.value}</Text></View>;
    const tile = tileForVariable(state, token.id);
    return (
      <VariableSlot
        key={key}
        variableId={token.id}
        value={tile?.value}
        active={activeDropVariableId === token.id}
        onPress={() => onSlotPress(token.id, Boolean(tile))}
        onDropZoneChange={onDropZoneChange}
      />
    );
  };

  return (
    <View style={styles.board}>
      {state.puzzle.equations.map((equation, rowIndex) => {
        const status = snapshot.equationStates[equation.id];
        return (
          <View key={equation.id} style={[styles.card, status === 'correct' && styles.correct, status === 'incorrect' && styles.incorrect]}>
            <View style={styles.rowHeader}>
              <Text style={styles.rowNumber}>EQUATION {rowIndex + 1}</Text>
              <Text style={[styles.status, status === 'correct' && styles.statusCorrect, status === 'incorrect' && styles.statusIncorrect]}>
                {status === 'correct' ? 'SOLVED' : status === 'incorrect' ? 'CHECK' : 'OPEN'}
              </Text>
            </View>
            <View style={styles.expression}>
              {equation.left.map((token, index) => renderToken(token, `${equation.id}-left-${index}`))}
              <Text style={styles.equals}>=</Text>
              {equation.right.map((token, index) => renderToken(token, `${equation.id}-right-${index}`))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const c = gameTheme.colors;
const styles = StyleSheet.create({
  board: { gap: 11 },
  card: { padding: 14, borderRadius: gameTheme.radius.lg, backgroundColor: c.panel, borderWidth: 1, borderColor: c.panelEdge },
  correct: { backgroundColor: c.successSoft, borderColor: c.success },
  incorrect: { backgroundColor: c.dangerSoft, borderColor: c.danger },
  rowHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 11 },
  rowNumber: { color: c.textMuted, fontSize: 9, fontWeight: '900', letterSpacing: 1.2 },
  status: { color: c.textMuted, fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
  statusCorrect: { color: c.success },
  statusIncorrect: { color: c.danger },
  expression: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 7 },
  operator: { color: c.textMuted, fontSize: 23, fontWeight: '900' },
  equals: { color: c.accent, fontSize: 24, fontWeight: '900' },
  fixed: { minWidth: 48, height: 48, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: c.backgroundSoft, borderWidth: 1, borderColor: c.panelEdge },
  fixedText: { color: c.text, fontSize: 20, fontWeight: '900' },
  slot: { minWidth: 48, height: 48, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: '#476889', backgroundColor: '#0C1A2C' },
  slotFilled: { borderStyle: 'solid', borderColor: c.accent, backgroundColor: c.tile },
  slotActive: { borderStyle: 'solid', borderColor: c.gold, backgroundColor: '#3E351F', transform: [{ scale: 1.08 }] },
  pressed: { opacity: 0.72, transform: [{ scale: 0.96 }] },
  slotText: { color: c.text, fontSize: 20, fontWeight: '900' },
  placeholder: { color: '#5D7897' },
});
