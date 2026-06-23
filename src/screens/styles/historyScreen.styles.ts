// src/screens/styles/historyScreen.styles.ts
// Estilos separados para HistoryScreen — Responsive

import { StyleSheet } from 'react-native';
import colors from '../../theme/colors';
import { wp, hp, fp, TAB_BAR_BOTTOM_PADDING } from '../../theme/responsive';

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { marginHorizontal: 0, borderRadius: 0 },
  headerInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(16),
    paddingVertical: hp(12),
  },
  headerSubtitle: { color: colors.textSecondary, fontSize: fp(13) },
  clearBtn: { flexDirection: 'row', alignItems: 'center', gap: wp(4), padding: wp(4) },
  clearBtnText: { color: colors.error, fontSize: fp(12), fontWeight: '600' },
  listContent: { padding: wp(16), paddingBottom: TAB_BAR_BOTTOM_PADDING + 10 },
  sessionCard: { gap: hp(10) },
  sessionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sessionLeft: { flexDirection: 'row', alignItems: 'center', gap: wp(10) },
  statusDot: { width: wp(10), height: wp(10), borderRadius: wp(5) },
  sessionLabel: { color: colors.textPrimary, fontSize: fp(14), fontWeight: '600' },
  sessionDate: { color: colors.textMuted, fontSize: fp(11), marginTop: hp(1) },
  deleteBtn: { padding: wp(6), backgroundColor: colors.errorGlow, borderRadius: wp(10) },
  chipsRow: { flexDirection: 'row', gap: wp(8), flexWrap: 'wrap' },
  chipText: { color: colors.textSecondary, fontSize: fp(11) },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: wp(30) },
  centeredText: { color: colors.textSecondary, fontSize: fp(14), marginTop: hp(8) },
  errorCard: { alignItems: 'center', gap: hp(12), paddingVertical: hp(30) },
  errorText: { color: colors.error, fontSize: fp(14), textAlign: 'center' },
  retryBtn: { backgroundColor: colors.primary, paddingHorizontal: wp(24), paddingVertical: hp(10), borderRadius: wp(14) },
  retryText: { color: colors.textPrimary, fontWeight: '600' },
  emptyCard: { alignItems: 'center', gap: hp(12), paddingVertical: hp(40) },
  emptyTitle: { color: colors.textPrimary, fontSize: fp(18), fontWeight: 'bold' },
  emptySubtitle: { color: colors.textSecondary, fontSize: fp(13), textAlign: 'center', lineHeight: fp(20) },
});

export default styles;
