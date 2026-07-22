import { useEffect, useMemo, useReducer, useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EquationBoard } from '../src/components/game/EquationBoard';
import { GameHUD } from '../src/components/game/GameHUD';
import { NumberTray } from '../src/components/game/NumberTray';
import { ProgressPanel } from '../src/components/game/ProgressPanel';
import { generatePuzzle, type GeneratedPuzzle } from '../src/generator';
import { createGameState, formatTime, gameReducer, getGameSnapshot, getHint } from '../src/game';
import { gameTheme } from '../src/theme/gameTheme';

const SEED = 'phase4a-premium-play';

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
      Alert.alert('Puzzle solved!', `Time ${formatTime(state.elapsedSeconds)} · Moves ${state.history.length} · Hints ${state.hintsUsed}`);
    }
  }, [state.completed, state.elapsedSeconds, state.hintsUsed, state.history.length]);

  const showHint = () => {
    const hint = getHint(state);
    setHintText(hint?.explanation ?? 'No hint is available.');
    if (hint) dispatch({ type: 'HINT' });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <GameHUD
          time={formatTime(state.elapsedSeconds)}
          moves={state.history.length}
          hints={state.hintsUsed}
          onUndo={() => dispatch({ type: 'UNDO' })}
          onHint={showHint}
          onReset={() => dispatch({ type: 'RESET' })}
        />

        <ProgressPanel filled={snapshot.filledCount} total={snapshot.totalCount} />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Solve the grid</Text>
          <Text style={styles.sectionCopy}>Tap a number, then tap an open slot. Tap a filled slot to return its tile.</Text>
        </View>

        <EquationBoard
          state={state}
          snapshot={snapshot}
          onSlotPress={(variableId, filled) => dispatch({ type: filled ? 'REMOVE' : 'PLACE_SELECTED', variableId })}
        />

        <View style={styles.trayWrap}>
          <NumberTray state={state} onSelect={(tileId) => dispatch({ type: 'SELECT_TILE', tileId })} />
        </View>

        {hintText ? (
          <View style={styles.hintCard}>
            <Text style={styles.hintLabel}>LOGIC HINT</Text>
            <Text style={styles.hintText}>{hintText}</Text>
          </View>
        ) : null}

        <View style={styles.dna}>
          <Text style={styles.dnaTitle}>PUZZLE DNA</Text>
          <Text style={styles.dnaText}>{puzzle.generation.dna.seed}</Text>
          <Text style={styles.dnaMeta}>
            {puzzle.generation.dna.difficultyBand.toUpperCase()} · {puzzle.generation.dna.difficultyScore}/10 · QUALITY {puzzle.generation.dna.qualityScore}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const c = gameTheme.colors;
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.background },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 44 },
  sectionHeader: { marginTop: 24, marginBottom: 13 },
  sectionTitle: { color: c.text, fontSize: 21, fontWeight: '900' },
  sectionCopy: { color: c.textMuted, fontSize: 13, lineHeight: 19, marginTop: 4 },
  trayWrap: { marginTop: 14 },
  hintCard: { marginTop: 14, padding: 15, borderRadius: gameTheme.radius.lg, backgroundColor: '#15294A', borderWidth: 1, borderColor: '#355D8D' },
  hintLabel: { color: c.gold, fontSize: 10, fontWeight: '900', letterSpacing: 1.2, marginBottom: 5 },
  hintText: { color: c.text, fontSize: 14, lineHeight: 20 },
  dna: { marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: c.panelEdge },
  dnaTitle: { color: c.textMuted, fontSize: 9, fontWeight: '900', letterSpacing: 1.4 },
  dnaText: { color: c.text, fontSize: 12, fontWeight: '800', marginTop: 5 },
  dnaMeta: { color: c.textMuted, fontSize: 11, marginTop: 3 },
});
