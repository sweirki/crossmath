import { useEffect, useMemo, useReducer, useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { EquationToken } from '../src/engine';
import { generatePuzzle, type GeneratedPuzzle } from '../src/generator';
import { createGameState, formatTime, gameReducer, getGameSnapshot, getHint, tileForVariable, variableForTile } from '../src/game';

const SEED = 'phase3-first-playable';

function createPuzzle(): GeneratedPuzzle {
  const result = generatePuzzle({ seed: SEED, difficulty: 'beginner', minimumQuality: 0 });
  if (!result.accepted || !result.puzzle) throw new Error(result.reason ?? 'Unable to generate puzzle.');
  return result.puzzle;
}

export default function GameScreen() {
  const puzzle = useMemo(createPuzzle, []);
  const [state, dispatch] = useReducer(gameReducer, puzzle, createGameState);
  const [hintText, setHintText] = useState<string>();
  const snapshot = getGameSnapshot(state);

  useEffect(() => {
    const timer = setInterval(() => dispatch({ type: 'TICK', now: Date.now() }), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (state.completed) {
      Alert.alert('Puzzle solved!', `Time ${formatTime(state.elapsedSeconds)} · Hints ${state.hintsUsed}`);
    }
  }, [state.completed, state.elapsedSeconds, state.hintsUsed]);

  const showHint = () => {
    const hint = getHint(state);
    setHintText(hint?.explanation ?? 'No hint is available.');
    if (hint) dispatch({ type: 'HINT' });
  };

  const renderToken = (token: EquationToken, key: string) => {
    if (token.kind === 'operator') return <Text key={key} style={styles.operator}>{token.operator}</Text>;
    if (token.kind === 'value') return <View key={key} style={styles.fixed}><Text style={styles.fixedText}>{token.value}</Text></View>;
    const tile = tileForVariable(state, token.id);
    return (
      <Pressable
        key={key}
        onPress={() => tile ? dispatch({ type: 'REMOVE', variableId: token.id }) : dispatch({ type: 'PLACE_SELECTED', variableId: token.id })}
        style={[styles.slot, tile && styles.slotFilled]}
      >
        <Text style={[styles.slotText, !tile && styles.slotPlaceholder]}>{tile?.value ?? '?'}</Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>CROSSMATH</Text>
            <Text style={styles.title}>First Playable</Text>
          </View>
          <View style={styles.timerBox}><Text style={styles.timer}>{formatTime(state.elapsedSeconds)}</Text></View>
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.progressLabel}>PROGRESS</Text>
          <Text style={styles.progressValue}>{snapshot.filledCount}/{snapshot.totalCount}</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${(snapshot.filledCount / snapshot.totalCount) * 100}%` }]} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Solve every equation</Text>
        <Text style={styles.instructions}>Tap a number, then tap a ? slot. Tap a filled slot to return its number.</Text>

        <View style={styles.board}>
          {puzzle.equations.map((equation) => {
            const status = snapshot.equationStates[equation.id];
            return (
              <View key={equation.id} style={[styles.equation, status === 'correct' && styles.equationCorrect, status === 'incorrect' && styles.equationIncorrect]}>
                <View style={styles.expression}>
                  {equation.left.map((token, index) => renderToken(token, `${equation.id}-l-${index}`))}
                  <Text style={styles.equals}>=</Text>
                  {equation.right.map((token, index) => renderToken(token, `${equation.id}-r-${index}`))}
                </View>
                <Text style={styles.equationStatus}>{status === 'correct' ? 'CORRECT' : status === 'incorrect' ? 'CHECK' : 'INCOMPLETE'}</Text>
              </View>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Number tray</Text>
        <View style={styles.tray}>
          {state.tiles.map((tile) => {
            const used = Boolean(variableForTile(state, tile.id));
            const selected = state.selectedTileId === tile.id;
            return (
              <Pressable
                key={tile.id}
                disabled={used}
                onPress={() => dispatch({ type: 'SELECT_TILE', tileId: tile.id })}
                style={[styles.tile, selected && styles.tileSelected, used && styles.tileUsed]}
              >
                <Text style={[styles.tileText, used && styles.tileTextUsed]}>{tile.value}</Text>
              </Pressable>
            );
          })}
        </View>

        {hintText ? <Text style={styles.hintText}>{hintText}</Text> : null}

        <View style={styles.actions}>
          <Pressable style={styles.secondaryButton} onPress={() => dispatch({ type: 'UNDO' })}><Text style={styles.secondaryText}>Undo</Text></Pressable>
          <Pressable style={styles.primaryButton} onPress={showHint}><Text style={styles.primaryText}>Hint</Text></Pressable>
          <Pressable style={styles.secondaryButton} onPress={() => dispatch({ type: 'RESET' })}><Text style={styles.secondaryText}>Reset</Text></Pressable>
        </View>

        <View style={styles.dna}>
          <Text style={styles.dnaTitle}>PUZZLE DNA</Text>
          <Text style={styles.dnaText}>Seed: {puzzle.generation.dna.seed}</Text>
          <Text style={styles.dnaText}>Difficulty: {puzzle.generation.dna.difficultyBand} · {puzzle.generation.dna.difficultyScore}/10</Text>
          <Text style={styles.dnaText}>Quality: {puzzle.generation.dna.qualityScore}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0b1020' },
  content: { padding: 20, paddingBottom: 44 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  eyebrow: { color: '#8ea2ff', fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  title: { color: '#ffffff', fontSize: 30, fontWeight: '900', marginTop: 3 },
  timerBox: { backgroundColor: '#171f39', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 },
  timer: { color: '#ffffff', fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] },
  progressCard: { backgroundColor: '#151c33', padding: 15, borderRadius: 18, marginBottom: 20 },
  progressLabel: { color: '#8791aa', fontSize: 11, fontWeight: '800', letterSpacing: 1.4 },
  progressValue: { color: '#ffffff', fontSize: 20, fontWeight: '900', position: 'absolute', right: 15, top: 12 },
  progressTrack: { height: 8, backgroundColor: '#252f4e', borderRadius: 8, marginTop: 12, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: '#7289ff', borderRadius: 8 },
  sectionTitle: { color: '#ffffff', fontSize: 19, fontWeight: '900', marginBottom: 5 },
  instructions: { color: '#909bb4', lineHeight: 20, marginBottom: 15 },
  board: { gap: 10, marginBottom: 24 },
  equation: { backgroundColor: '#151c33', borderWidth: 1, borderColor: '#26304d', borderRadius: 18, padding: 14 },
  equationCorrect: { borderColor: '#46c98c', backgroundColor: '#102d29' },
  equationIncorrect: { borderColor: '#ff6d7a', backgroundColor: '#321a28' },
  expression: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 8 },
  operator: { color: '#bdc6da', fontSize: 24, fontWeight: '800' },
  equals: { color: '#8ea2ff', fontSize: 24, fontWeight: '900' },
  fixed: { width: 48, height: 48, borderRadius: 13, backgroundColor: '#252e4a', alignItems: 'center', justifyContent: 'center' },
  fixedText: { color: '#ffffff', fontSize: 20, fontWeight: '900' },
  slot: { width: 48, height: 48, borderRadius: 13, borderWidth: 2, borderStyle: 'dashed', borderColor: '#52618c', alignItems: 'center', justifyContent: 'center' },
  slotFilled: { borderStyle: 'solid', borderColor: '#91a3ff', backgroundColor: '#344486' },
  slotText: { color: '#ffffff', fontSize: 20, fontWeight: '900' },
  slotPlaceholder: { color: '#68769c' },
  equationStatus: { color: '#8791aa', fontSize: 10, fontWeight: '900', letterSpacing: 1.3, textAlign: 'right', marginTop: 10 },
  tray: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10, marginBottom: 18 },
  tile: { minWidth: 56, height: 56, paddingHorizontal: 10, borderRadius: 16, backgroundColor: '#252e4a', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  tileSelected: { borderColor: '#ffd66b', backgroundColor: '#4b402b', transform: [{ scale: 1.06 }] },
  tileUsed: { opacity: 0.18 },
  tileText: { color: '#ffffff', fontSize: 22, fontWeight: '900' },
  tileTextUsed: { color: '#7e879b' },
  hintText: { color: '#dbe1ff', backgroundColor: '#202949', padding: 13, borderRadius: 14, lineHeight: 20, marginBottom: 14 },
  actions: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  primaryButton: { flex: 1, backgroundColor: '#7289ff', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  primaryText: { color: '#ffffff', fontWeight: '900' },
  secondaryButton: { flex: 1, backgroundColor: '#1a223c', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  secondaryText: { color: '#d2d9ec', fontWeight: '800' },
  dna: { borderTopWidth: 1, borderTopColor: '#252d47', paddingTop: 16 },
  dnaTitle: { color: '#68769c', fontSize: 10, fontWeight: '900', letterSpacing: 1.4, marginBottom: 6 },
  dnaText: { color: '#77839f', fontSize: 12, marginBottom: 3 },
});
