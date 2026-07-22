import { useMemo, useRef } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import type { GameState, InventoryTile } from '../../game';
import { variableForTile } from '../../game';
import { gameTheme } from '../../theme/gameTheme';

interface NumberTrayProps {
  state: GameState;
  onSelect: (tileId: string) => void;
  onDragStart: (tile: InventoryTile) => void;
  onDragMove: (tile: InventoryTile, pageX: number, pageY: number) => void;
  onDragEnd: (tile: InventoryTile, pageX: number, pageY: number) => void;
  onDragCancel: () => void;
}

function DraggableTile({
  tile,
  selected,
  used,
  onSelect,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDragCancel,
}: {
  tile: InventoryTile;
  selected: boolean;
  used: boolean;
  onSelect: () => void;
  onDragStart: () => void;
  onDragMove: (pageX: number, pageY: number) => void;
  onDragEnd: (pageX: number, pageY: number) => void;
  onDragCancel: () => void;
}) {
  const translation = useRef(new Animated.ValueXY()).current;
  const scale = useRef(new Animated.Value(1)).current;
  const dragged = useRef(false);

  const reset = () => {
    Animated.parallel([
      Animated.spring(translation, { toValue: { x: 0, y: 0 }, useNativeDriver: true, speed: 24, bounciness: 7 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 24, bounciness: 7 }),
    ]).start();
  };

  const panResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) => !used && Math.hypot(gesture.dx, gesture.dy) > 5,
    onPanResponderGrant: () => {
      dragged.current = true;
      onDragStart();
      Animated.spring(scale, { toValue: 1.13, useNativeDriver: true, speed: 30, bounciness: 6 }).start();
    },
    onPanResponderMove: (_, gesture) => {
      translation.setValue({ x: gesture.dx, y: gesture.dy });
      onDragMove(gesture.moveX, gesture.moveY);
    },
    onPanResponderRelease: (_, gesture) => {
      onDragEnd(gesture.moveX, gesture.moveY);
      reset();
      requestAnimationFrame(() => { dragged.current = false; });
    },
    onPanResponderTerminate: () => {
      onDragCancel();
      reset();
      requestAnimationFrame(() => { dragged.current = false; });
    },
  }), [onDragCancel, onDragEnd, onDragMove, onDragStart, scale, translation, used]);

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.tile,
        selected && styles.selected,
        used && styles.used,
        { transform: [...translation.getTranslateTransform(), { scale }] },
      ]}
    >
      <Pressable disabled={used} onPress={() => { if (!dragged.current) onSelect(); }} style={styles.tilePressable}>
        <Text style={[styles.tileText, used && styles.usedText]}>{tile.value}</Text>
      </Pressable>
    </Animated.View>
  );
}

export function NumberTray({ state, onSelect, onDragStart, onDragMove, onDragEnd, onDragCancel }: NumberTrayProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headingRow}>
        <Text style={styles.title}>NUMBER TRAY</Text>
        <Text style={styles.helper}>Tap or drag to place</Text>
      </View>
      <View style={styles.tray}>
        {state.tiles.map((tile) => {
          const used = Boolean(variableForTile(state, tile.id));
          const selected = state.selectedTileId === tile.id;
          return (
            <DraggableTile
              key={tile.id}
              tile={tile}
              selected={selected}
              used={used}
              onSelect={() => onSelect(tile.id)}
              onDragStart={() => onDragStart(tile)}
              onDragMove={(pageX, pageY) => onDragMove(tile, pageX, pageY)}
              onDragEnd={(pageX, pageY) => onDragEnd(tile, pageX, pageY)}
              onDragCancel={onDragCancel}
            />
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
  tile: { minWidth: 55, height: 55, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: c.tile, borderWidth: 2, borderColor: '#315577', zIndex: 1, elevation: 1 },
  tilePressable: { minWidth: 51, height: 51, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: c.tileSelected, borderColor: c.gold },
  used: { opacity: 0.18 },
  tileText: { color: c.text, fontSize: 22, fontWeight: '900' },
  usedText: { color: c.textMuted },
});
