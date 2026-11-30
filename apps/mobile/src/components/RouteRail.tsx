import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MotoText } from './MotoText';
import { colors, glow, radius, spacing } from '@/theme';

export type RailNode = {
  role: 'pickup' | 'stop' | 'dropoff';
  label: string;
  subtitle?: string;
  status?: 'done' | 'current' | 'upcoming';
};

function Node({ role, number, status }: { role: RailNode['role']; number: string; status: NonNullable<RailNode['status']> }) {
  const done = status === 'done';
  const current = status === 'current';
  const drop = role === 'dropoff';
  const fg = current ? colors.onBrandPrimary : colors.onSurface;
  return (
    <View style={[styles.node, done && styles.nodeFilled, current && [styles.nodeFilled, glow(colors.brandPrimary, 12)]]}>
      {done ? (
        <MaterialCommunityIcons name="check-bold" size={15} color={colors.onBrandPrimary} style={styles.unrotate} />
      ) : drop ? (
        <MaterialCommunityIcons name="flag-checkered" size={14} color={fg} style={styles.unrotate} />
      ) : (
        <MotoText variant="h3" color={fg} style={styles.nodeLabel}>
          {number}
        </MotoText>
      )}
    </View>
  );
}

/** Vertical A → 1 → 2 → flag rail used on booking, trip and request screens. */
export function RouteRail({ nodes, legLabels }: { nodes: RailNode[]; legLabels?: string[] }) {
  let stopNo = 0;
  return (
    <View>
      {nodes.map((n, i) => {
        const last = i === nodes.length - 1;
        const status = n.status ?? 'upcoming';
        const number = n.role === 'pickup' ? 'A' : n.role === 'dropoff' ? '' : String(++stopNo);
        const heading = n.role === 'pickup' ? 'PICKUP' : n.role === 'dropoff' ? 'FINAL DROP' : `STOP ${number}`;
        return (
          <View key={i} style={styles.row}>
            <View style={styles.railCol}>
              <Node role={n.role} number={number} status={status} />
              {!last ? <View style={[styles.connector, status === 'done' && styles.connectorDone]} /> : null}
            </View>
            <View style={[styles.content, !last && styles.contentPad]}>
              <MotoText variant="label" color={colors.info}>
                {heading}
              </MotoText>
              <MotoText variant="h3" numberOfLines={1} style={styles.title}>
                {n.label}
              </MotoText>
              {n.subtitle ? (
                <MotoText variant="caption" numberOfLines={1}>
                  {n.subtitle}
                </MotoText>
              ) : null}
              {!last && legLabels?.[i] ? (
                <View style={styles.legTag}>
                  <MaterialCommunityIcons name="arrow-down" size={11} color={colors.brandPrimary} />
                  <MotoText variant="label" color={colors.brandPrimary}>
                    {legLabels[i]}
                  </MotoText>
                </View>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  railCol: { alignItems: 'center', width: 32 },
  node: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceTertiary,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
  nodeFilled: { backgroundColor: colors.brandPrimary, borderColor: colors.brandHighlight },
  nodeLabel: { transform: [{ rotate: '-45deg' }], fontSize: 14, lineHeight: 16 },
  unrotate: { transform: [{ rotate: '-45deg' }] },
  connector: { width: 3, flex: 1, minHeight: 26, backgroundColor: colors.border, marginTop: 2 },
  connectorDone: { backgroundColor: colors.brandPrimary },
  content: { flex: 1, paddingTop: 2 },
  contentPad: { paddingBottom: spacing.lg },
  title: { fontSize: 17, marginTop: 1 },
  legTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
  },
});
