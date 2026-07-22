import { StyleSheet, Text, View } from 'react-native';
import { gameTheme } from '../../theme/gameTheme';

export function ProgressPanel({ filled, total }: { filled: number; total: number }) {
  const ratio = total > 0 ? Math.min(1, filled / total) : 0;
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View>
          <Text style={styles.kicker}>PUZZLE PROGRESS</Text>
          <Text style={styles.subtitle}>Complete every linked equation</Text>
        </View>
        <Text style={styles.value}>{filled}/{total}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
      </View>
    </View>
  );
}

const c = gameTheme.colors;
const styles = StyleSheet.create({
  card: { marginTop: 14, padding: 16, borderRadius: gameTheme.radius.lg, backgroundColor: c.panel, borderWidth: 1, borderColor: c.panelEdge },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { color: c.gold, fontSize: 10, fontWeight: '900', letterSpacing: 1.3 },
  subtitle: { color: c.textMuted, fontSize: 13, marginTop: 4 },
  value: { color: c.text, fontSize: 22, fontWeight: '900' },
  track: { height: 9, marginTop: 14, overflow: 'hidden', borderRadius: 9, backgroundColor: c.track },
  fill: { height: '100%', borderRadius: 9, backgroundColor: c.accent },
});
