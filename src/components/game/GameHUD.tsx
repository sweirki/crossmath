import { Pressable, StyleSheet, Text, View } from 'react-native';
import { gameTheme } from '../../theme/gameTheme';

interface GameHUDProps {
  time: string;
  moves: number;
  hints: number;
  onUndo: () => void;
  onHint: () => void;
  onReset: () => void;
}

export function GameHUD({ time, moves, hints, onUndo, onHint, onReset }: GameHUDProps) {
  return (
    <View style={styles.shell}>
      <View style={styles.brandBlock}>
        <Text style={styles.eyebrow}>CROSSMATH</Text>
        <Text style={styles.title}>Logic Run</Text>
      </View>

      <View style={styles.stats}>
        <Stat label="TIME" value={time} />
        <Stat label="MOVES" value={String(moves)} />
        <Stat label="HINTS" value={String(hints)} />
      </View>

      <View style={styles.actions}>
        <HudButton label="UNDO" onPress={onUndo} />
        <HudButton label="HINT" onPress={onHint} primary />
        <HudButton label="RESET" onPress={onReset} />
      </View>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function HudButton({ label, onPress, primary = false }: { label: string; onPress: () => void; primary?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.button, primary && styles.buttonPrimary, pressed && styles.buttonPressed]}>
      <Text style={[styles.buttonText, primary && styles.buttonTextPrimary]}>{label}</Text>
    </Pressable>
  );
}

const c = gameTheme.colors;
const styles = StyleSheet.create({
  shell: { backgroundColor: c.panel, borderRadius: gameTheme.radius.xl, padding: 18, borderWidth: 1, borderColor: c.panelEdge },
  brandBlock: { marginBottom: 15 },
  eyebrow: { color: c.accent, fontSize: 11, fontWeight: '900', letterSpacing: 2.2 },
  title: { color: c.text, fontSize: 28, fontWeight: '900', marginTop: 2 },
  stats: { flexDirection: 'row', gap: 8, marginBottom: 13 },
  stat: { flex: 1, backgroundColor: c.backgroundSoft, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 8, alignItems: 'center' },
  statLabel: { color: c.textMuted, fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
  statValue: { color: c.text, fontSize: 17, fontWeight: '900', marginTop: 3, fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', gap: 8 },
  button: { flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: c.panelRaised, borderWidth: 1, borderColor: c.panelEdge },
  buttonPrimary: { backgroundColor: c.accentStrong, borderColor: c.accent },
  buttonPressed: { opacity: 0.72, transform: [{ scale: 0.98 }] },
  buttonText: { color: c.textMuted, fontSize: 11, fontWeight: '900', letterSpacing: 0.8 },
  buttonTextPrimary: { color: c.text },
});
