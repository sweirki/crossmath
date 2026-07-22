import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { GameState } from '../../game';
import { variableForTile } from '../../game';
import { gameTheme } from '../../theme/gameTheme';

export function NumberTray({ state, onSelect }: { state: GameState; onSelect: (tileId: string) => void }) {
  return (
    <View style={styles.card}>
      <View style={styles.headingRow}>
        <Text style={styles.title}>NUMBER TRAY</Text>
        <Text style={styles.helper}>Select, then place</Text>
      </View>
      <View style={styles.tray}>
        {state.tiles.map((tile) => {
          const used = Boolean(variableForTile(state, tile.id));
          const selected = state.selectedTileId === tile.id;
          return (
            <Pressable
              key={tile.id}
              disabled={used}
              onPress={() => onSelect(tile.id)}
              style={({ pressed }) => [styles.tile, selected && styles.selected, used && styles.used, pressed && !used && styles.pressed]}
            >
              <Text style={[styles.tileText, used && styles.usedText]}>{tile.value}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const c = gameTheme.colors;
const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: gameTheme.radius.lg, backgroundColor: c.panel, borderWidth: 1, borderColor: c.panelEdge },
  headingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { color: c.text, fontSize: 13, fontWeight: '900', letterSpacing: 1.2 },
  helper: { color: c.textMuted, fontSize: 11 },
  tray: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 },
  tile: { minWidth: 55, height: 55, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: c.tile, borderWidth: 2, borderColor: '#315577' },
  selected: { backgroundColor: c.tileSelected, borderColor: c.gold, transform: [{ scale: 1.06 }] },
  used: { opacity: 0.18 },
  pressed: { opacity: 0.74, transform: [{ scale: 0.96 }] },
  tileText: { color: c.text, fontSize: 22, fontWeight: '900' },
  usedText: { color: c.textMuted },
});
