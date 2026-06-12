import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNotes } from '../hooks/useNotes';
import { useTheme } from '../hooks/useTheme';
import { useAudio } from '../hooks/useAudio';
import { useSettingsStore } from '../store/settingsStore';
import { NoteCard } from '../components/NoteCard';
import { SearchBar } from '../components/SearchBar';
import { RecordButton } from '../components/RecordButton';
import { AdBanner } from '../components/AdBanner';
import { UpgradeModal } from '../components/UpgradeModal';
import { colors, spacing } from '../constants/theme';
import { FREE_NOTE_LIMIT } from '../constants/config';
import { Note } from '../types';
import { useT } from '../utils/i18n';

export default function NotesScreen() {
  const theme = useTheme();
  const { notes, isLoading, searchQuery, search, setSearchQuery, removeNote, togglePin, getCount } = useNotes();
  const { isPlaying, playAudio, pauseAudio } = useAudio();
  const isPremium = useSettingsStore((s) => s.isPremium);
  const t = useT();
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [currentNoteCount, setCurrentNoteCount] = useState(0);
  const [playingNoteId, setPlayingNoteId] = useState<string | null>(null);

  useEffect(() => {
    getCount().then(setCurrentNoteCount);
  }, [notes]);

  const handleRecord = useCallback(async () => {
    if (!isPremium && currentNoteCount >= FREE_NOTE_LIMIT) {
      setShowUpgrade(true);
      return;
    }
    router.push('/record');
  }, [isPremium, currentNoteCount]);

  const handlePlayPause = useCallback((note: Note) => {
    if (playingNoteId === note.id && isPlaying) {
      pauseAudio();
      setPlayingNoteId(null);
    } else if (note.audio_path) {
      playAudio(note.audio_path);
      setPlayingNoteId(note.id);
    }
  }, [playingNoteId, isPlaying, playAudio, pauseAudio]);

  const handleLongPress = useCallback((note: Note) => {
    Alert.alert(note.title || t('note'), t('chooseAction'), [
      {
        text: note.is_pinned ? t('unpin') : t('pin'),
        onPress: () => togglePin(note.id, note.is_pinned),
      },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: () =>
          Alert.alert(t('deleteNote'), t('areYouSure'), [
            { text: t('cancel'), style: 'cancel' },
            { text: t('delete'), style: 'destructive', onPress: () => removeNote(note.id) },
          ], { cancelable: true }),
      },
      { text: t('cancel'), style: 'cancel' },
    ], { cancelable: true });
  }, [togglePin, removeNote, t]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    search(query);
  }, [search, setSearchQuery]);

  const pinnedNotes = notes.filter((n) => n.is_pinned === 1);
  const recentNotes = notes.filter((n) => n.is_pinned === 0);

  const renderSection = (sectionNotes: Note[], label: string) => {
    if (sectionNotes.length === 0) return null;
    return (
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>{label}</Text>
        <FlatList
          data={sectionNotes}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <NoteCard
              note={item}
              index={index}
              onPress={() => router.push(`/note/${item.id}`)}
              onPlayPause={() => handlePlayPause(item)}
              isPlaying={playingNoteId === item.id && isPlaying}
              onLongPress={() => handleLongPress(item)}
            />
          )}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.appName, { color: theme.textPrimary, fontFamily: 'Sora_700Bold' }]}>
          Noted
        </Text>
        <TouchableOpacity onPress={() => router.push('/settings')} style={styles.settingsBtn}>
          <Ionicons name="settings-outline" size={22} color={theme.textPrimary} />
        </TouchableOpacity>
      </View>

      <SearchBar value={searchQuery} onChangeText={handleSearch} />

      {/* Notes list */}
      {notes.length === 0 && !isLoading ? (
        <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.isDark ? 'rgba(160,130,240,0.12)' : 'rgba(200,185,240,0.15)' }]}>
            <Ionicons name="mic-outline" size={40} color={colors.accentPurpleLight} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.textSecondary, fontFamily: 'Sora_700Bold' }]}>
            {t('noNotesYet')}
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.textTertiary, fontFamily: 'Sora_400Regular' }]}>
            {t('tapMicFirstNote')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={[]}
          renderItem={null}
          ListHeaderComponent={
            <View>
              {renderSection(pinnedNotes, `📌  ${t('pinned')}`)}
              {pinnedNotes.length > 0 && recentNotes.length > 0 && (
                <View style={[styles.divider, { backgroundColor: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(200,185,240,0.25)' }]} />
              )}
              {renderSection(recentNotes, `🕒  ${t('recent')}`)}
            </View>
          }
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Bottom: FAB + Ad */}
      <View style={[styles.bottom, { backgroundColor: theme.background }]}>
        <View style={styles.fabRow}>
          <RecordButton onPress={handleRecord} />
          <Text style={[styles.fabLabel, { color: theme.textTertiary, fontFamily: 'Sora_400Regular' }]}>
            {t('tapToRecord')}
          </Text>
        </View>
        <AdBanner />
      </View>

      <UpgradeModal visible={showUpgrade} onClose={() => setShowUpgrade(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  appName: { fontSize: 26 },
  settingsBtn: { padding: spacing.sm },
  section: { marginBottom: spacing.lg },
  sectionLabel: {
    fontSize: 11,
    letterSpacing: 1.2,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  horizontalList: { paddingHorizontal: spacing.lg },
  divider: {
    height: 1,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  scrollContent: { paddingBottom: 200 },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxxl,
    gap: spacing.md,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  emptyTitle: { fontSize: 18, textAlign: 'center' },
  emptySubtitle: { fontSize: 14, textAlign: 'center', lineHeight: 22, opacity: 0.8 },
  bottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: spacing.xl,
  },
  fabRow: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  fabLabel: { fontSize: 12, opacity: 0.7 },
});
