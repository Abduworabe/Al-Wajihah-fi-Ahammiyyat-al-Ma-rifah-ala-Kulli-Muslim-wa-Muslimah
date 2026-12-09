import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { openPdfExternally, sharePdfFile } from '../utils/pdfBridge';
import { useResponsive } from '../utils/responsive';

const VIEWABILITY_CONFIG = { itemVisiblePercentThreshold: 45 };
const PAGE_MARGIN_BOTTOM = 12;

const PdfPageView = React.memo(function PdfPageView({ item, zoom, readingMode, pageWidth, palette }) {
  const targetWidth = Math.round(pageWidth * zoom);
  const aspectRatio = item.width && item.height ? item.width / item.height : 0.707;
  const targetHeight = Math.round(targetWidth / aspectRatio);

  const frameStyle = [
    styles.pageFrame,
    { width: targetWidth, height: targetHeight },
    readingMode === 'night' && { backgroundColor: '#1E293B', borderColor: '#334155' },
  ];

  const content = (
    <View style={frameStyle}>
      <Image
        source={item.imageAsset}
        style={{ width: targetWidth, height: targetHeight, opacity: readingMode === 'night' ? 0.86 : 1 }}
        resizeMode="contain"
      />
      {readingMode === 'sepia' && <View pointerEvents="none" style={styles.sepiaOverlay} />}
      {readingMode === 'night' && <View pointerEvents="none" style={styles.nightOverlay} />}
      <View style={[styles.pageBadge, { backgroundColor: palette.primaryDark }]}>
        <Text style={styles.pageBadgeText}>{item.page}</Text>
      </View>
    </View>
  );

  if (zoom > 1.05) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} nestedScrollEnabled style={{ marginBottom: PAGE_MARGIN_BOTTOM }}>
        {content}
      </ScrollView>
    );
  }

  return <View style={{ marginBottom: PAGE_MARGIN_BOTTOM, alignItems: 'center' }}>{content}</View>;
});

export const KitabReaderScreen = () => {
  const {
    course,
    kitabPages,
    palette,
    language,
    theme,
    t,
    isRTL,
    lastPdfPage,
    setLastPdfPage,
    pdfReadingMode,
    setPdfReadingMode,
  } = useApp();

  const { width, isSmallPhone, isTablet } = useResponsive(760);
  const [zoom, setZoom] = useState(1.0);
  const [showPagePicker, setShowPagePicker] = useState(false);
  const [pageInput, setPageInput] = useState('');

  const listRef = useRef(null);
  const initialJumpDoneRef = useRef(false);
  const isDark = theme === 'dark';
  const pageCount = kitabPages.length || course.pdfPages || 1;
  const basePageWidth = Math.max(260, Math.min(width - (isTablet ? 48 : 20), 720));
  const kitabTitle = language === 'ar' ? course.title_ar : language === 'en' ? course.title_en : course.title_am;

  const firstPage = kitabPages[0];
  const aspectRatio = firstPage && firstPage.width && firstPage.height ? firstPage.width / firstPage.height : 0.707;
  const rowItemHeight = useMemo(() => {
    const targetWidth = Math.round(basePageWidth * zoom);
    const targetHeight = Math.round(targetWidth / aspectRatio);
    return targetHeight + PAGE_MARGIN_BOTTOM;
  }, [aspectRatio, basePageWidth, zoom]);

  const getItemLayout = useCallback(
    (_data, index) => ({
      length: rowItemHeight,
      offset: rowItemHeight * index,
      index,
    }),
    [rowItemHeight]
  );

  const jumpToPage = useCallback(
    (pageOneBased, animated = true) => {
      const clamped = Math.max(1, Math.min(pageCount || 1, Math.round(pageOneBased)));
      setLastPdfPage(clamped);
      setShowPagePicker(false);
      setPageInput('');
      if (listRef.current && clamped - 1 < kitabPages.length) {
        try {
          listRef.current.scrollToIndex({ index: clamped - 1, animated });
        } catch {
          // ignore if not measured yet
        }
      }
    },
    [kitabPages.length, pageCount, setLastPdfPage]
  );

  useEffect(() => {
    if (initialJumpDoneRef.current) return;
    initialJumpDoneRef.current = true;
    if (lastPdfPage > 1 && lastPdfPage <= pageCount) {
      const timer = setTimeout(() => {
        jumpToPage(lastPdfPage, false);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [jumpToPage, lastPdfPage, pageCount]);

  const cycleZoom = () => {
    setZoom((prev) => (prev < 1.2 ? 1.4 : prev < 1.6 ? 1.8 : 1.0));
  };

  const cycleMode = () => {
    if (pdfReadingMode === 'paper') setPdfReadingMode('sepia');
    else if (pdfReadingMode === 'sepia') setPdfReadingMode('night');
    else setPdfReadingMode('paper');
  };

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }) => {
      if (viewableItems && viewableItems.length > 0 && viewableItems[0].index !== null) {
        setLastPdfPage(viewableItems[0].index + 1);
      }
    },
    [setLastPdfPage]
  );

  const handleJumpInputSubmit = () => {
    const parsed = parseInt(pageInput.trim(), 10);
    if (!Number.isNaN(parsed) && parsed >= 1) {
      jumpToPage(parsed);
    }
  };

  const bgByMode =
    pdfReadingMode === 'night'
      ? '#0B1120'
      : pdfReadingMode === 'sepia'
        ? '#EDE0C8'
        : isDark
          ? palette.surfaceDark
          : '#E2E8F0';

  const progressPct = pageCount > 0 ? Math.min(100, Math.round((lastPdfPage / pageCount) * 100)) : 0;

  return (
    <View style={[styles.root, { backgroundColor: bgByMode }]}>
      {/* Reader Toolbar */}
      <View
        style={[
          styles.toolbarOuter,
          isDark && { backgroundColor: palette.cardDark, borderBottomColor: '#334155' },
        ]}
      >
        <View style={[styles.toolbar, isRTL && styles.rtlRow]}>
          <TouchableOpacity
            style={[
              styles.pagePill,
              {
                backgroundColor: isDark ? palette.primarySoftDark : palette.primarySoft,
                borderColor: palette.primaryBright,
              },
            ]}
            onPress={() => setShowPagePicker(true)}
          >
            <Ionicons name="documents-outline" size={15} color={isDark ? '#E0E7FF' : palette.primary} />
            <Text style={[styles.pagePillText, isDark && styles.textLight]}>
              {t.page} {lastPdfPage} {t.of} {pageCount}
            </Text>
          </TouchableOpacity>

          <View style={[styles.toolActions, isRTL && styles.rtlRow]}>
            <TouchableOpacity
              style={[styles.toolBtn, isDark && { backgroundColor: palette.surfaceDark }]}
              onPress={cycleZoom}
            >
              <Ionicons name="search-outline" size={15} color={palette.primaryBright} />
              <Text style={[styles.toolBtnText, isDark && styles.textLight]}>{zoom.toFixed(1)}x</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toolBtn, isDark && { backgroundColor: palette.surfaceDark }]}
              onPress={cycleMode}
            >
              <Ionicons name="color-palette-outline" size={15} color={palette.secondary} />
              {!isSmallPhone && (
                <Text style={[styles.toolBtnText, isDark && styles.textLight]}>
                  {pdfReadingMode === 'sepia' ? t.sepiaMode : pdfReadingMode === 'night' ? t.nightMode : t.paperMode}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => openPdfExternally(kitabTitle)} activeOpacity={0.85}>
              <LinearGradient colors={palette.buttonGradient} style={styles.extBtn}>
                <Ionicons name="open-outline" size={15} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toolBtn, isDark && { backgroundColor: palette.surfaceDark }]}
              onPress={() => sharePdfFile(kitabTitle)}
            >
              <Ionicons name="share-outline" size={15} color={palette.primaryBright} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={kitabPages}
        keyExtractor={(item) => `pdf_page_${item.page}`}
        contentContainerStyle={styles.listPad}
        getItemLayout={getItemLayout}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={5}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={VIEWABILITY_CONFIG}
        onScrollToIndexFailed={() => {}}
        renderItem={({ item }) => (
          <PdfPageView
            item={item}
            zoom={zoom}
            readingMode={pdfReadingMode}
            pageWidth={basePageWidth}
            palette={palette}
          />
        )}
      />

      {/* Floating Page Stepper Pill */}
      <View style={styles.stepperWrap} pointerEvents="box-none">
        <View
          style={[
            styles.stepperPill,
            isDark && { backgroundColor: palette.cardDark, borderColor: '#334155' },
          ]}
        >
          <View style={[styles.stepperRow, isRTL && styles.rtlRow]}>
            <TouchableOpacity
              style={styles.stepperBtn}
              onPress={() => jumpToPage(lastPdfPage - 1)}
              disabled={lastPdfPage <= 1}
            >
              <Ionicons
                name={isRTL ? 'chevron-forward' : 'chevron-back'}
                size={18}
                color={lastPdfPage <= 1 ? '#94A3B8' : palette.primaryBright}
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowPagePicker(true)} style={styles.stepperCenter}>
              <Text style={[styles.stepperText, isDark && styles.textLight]}>
                {lastPdfPage} / {pageCount}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.stepperBtn}
              onPress={() => jumpToPage(lastPdfPage + 1)}
              disabled={lastPdfPage >= pageCount}
            >
              <Ionicons
                name={isRTL ? 'chevron-back' : 'chevron-forward'}
                size={18}
                color={lastPdfPage >= pageCount ? '#94A3B8' : palette.primaryBright}
              />
            </TouchableOpacity>
          </View>
          <View style={[styles.stepperProgressBg, isDark && { backgroundColor: '#334155' }]}>
            <LinearGradient
              colors={palette.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.stepperProgressFill, { width: `${progressPct}%` }]}
            />
          </View>
        </View>
      </View>

      <Modal
        visible={showPagePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPagePicker(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              isDark && { backgroundColor: palette.cardDark },
            ]}
          >
            <View style={[styles.modalHeader, isRTL && styles.rtlRow]}>
              <Text style={[styles.modalTitle, isDark && styles.textLight]}>
                {t.jumpToPage} (1–{pageCount})
              </Text>
              <TouchableOpacity onPress={() => setShowPagePicker(false)}>
                <Ionicons name="close" size={22} color={isDark ? '#F8FAFC' : '#0F172A'} />
              </TouchableOpacity>
            </View>

            <View style={[styles.jumpInputRow, isRTL && styles.rtlRow]}>
              <TextInput
                style={[
                  styles.jumpInput,
                  isDark && { backgroundColor: palette.surfaceDark, borderColor: '#334155', color: '#F8FAFC' },
                  isRTL && { textAlign: 'right' },
                ]}
                value={pageInput}
                onChangeText={setPageInput}
                placeholder={t.pageInputPlaceholder}
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                returnKeyType="go"
                onSubmitEditing={handleJumpInputSubmit}
              />
              <TouchableOpacity activeOpacity={0.85} onPress={handleJumpInputSubmit}>
                <LinearGradient colors={palette.buttonGradient} style={styles.goBtn}>
                  <Text style={styles.goBtnText}>{t.go}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.pageGrid}>
              {kitabPages.map((p) => {
                const active = p.page === lastPdfPage;
                return (
                  <TouchableOpacity
                    key={p.page}
                    style={[
                      styles.pageGridBtn,
                      isDark && { backgroundColor: palette.surfaceDark, borderColor: '#334155' },
                      active && { backgroundColor: palette.primary, borderColor: palette.primary },
                    ]}
                    onPress={() => jumpToPage(p.page)}
                  >
                    <Text style={[styles.pageGridText, isDark && styles.textLight, active && { color: '#FFFFFF' }]}>
                      {p.page}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  toolbarOuter: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
  },
  toolbar: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  rtlRow: { flexDirection: 'row-reverse' },
  pagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6.5,
    borderRadius: 11,
    borderWidth: 1.2,
  },
  pagePillText: { fontSize: 12, fontWeight: '800', color: '#0F172A' },
  toolActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  toolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6.5,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  toolBtnText: { fontSize: 11.5, fontWeight: '700', color: '#0F172A' },
  extBtn: { paddingHorizontal: 11, paddingVertical: 6.5, borderRadius: 10 },
  listPad: { paddingTop: 12, paddingBottom: 74, paddingHorizontal: 10 },
  pageFrame: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    elevation: 2,
  },
  sepiaOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(232, 207, 160, 0.28)',
  },
  nightOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.16)',
  },
  pageBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    opacity: 0.85,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 8,
  },
  pageBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  stepperWrap: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  stepperPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  stepperBtn: { paddingHorizontal: 10, paddingVertical: 4 },
  stepperCenter: { paddingHorizontal: 12, paddingVertical: 4 },
  stepperText: { fontSize: 12.5, fontWeight: '800', color: '#0F172A' },
  stepperProgressBg: { height: 3, width: '100%', backgroundColor: '#E2E8F0' },
  stepperProgressFill: { height: '100%' },
  textLight: { color: '#F8FAFC' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    maxHeight: '78%',
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: { fontSize: 16, fontWeight: '900', color: '#0F172A' },
  jumpInputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  jumpInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  goBtn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 11 },
  goBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
  pageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', paddingBottom: 6 },
  pageGridBtn: {
    width: 48,
    height: 44,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  pageGridText: { fontSize: 14, fontWeight: '800', color: '#0F172A' },
});
