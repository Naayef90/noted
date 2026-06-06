import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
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

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function NotesScreen() {
  const theme = useTheme();
  const {
    notes,
    isLoading,
    searchQuery,
    search,
    setSearchQuery,
    removeNote,
    togglePin,
    getCount,
  } = useNotes();
  const { isRecording, isPlaying, playAudio, pauseAudio } = useAudio();
  const isPremium = useSettingsStore((s) => s.isPremium);
  const fontSize = useSettingsStore((s) => s.fontSize);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [currentNoteCount, setCurrentNoteCount] = useState(0);
  const [playingNoteId, setPlayingNoteId] = useState<string | null>(null);

  useEffect(() => {
    loadNoteCount();
  }, [notes]);

  async function loadNoteCount() {
    const count = await getCount();
    setCurrentNoteCount(count);
  }

  const handleRecord = useCallback(async () => {
    if (!isPremium && currentNoteCount >= FREE_NOTE_LIMIT) {
      setShowUpgrade(true);
      return;
    }
    router.push('/record');
  }, [isPremium, currentNoteCount]);

  const handleNotePress = useCallback((note: Note) => {
    router.push(`/note/${note.id}`);
  }, []);

  const handlePlayPause = useCallback((note: Note) => {
    if (playingNoteId === note.id && isPlaying) {
      pauseAudio();
      setPlayingNoteId(null);
    } else {
      if (note.audio_path) {
        playAudio(note.audio_path);
        setPlayingNoteId(note.id);
      }
    }
  }, [playingNoteId, isPlaying, playAudio, pauseAudio]);

  const handleLongPress = useCallback((note: Note) => {
    Alert.alert(
      note.title || 'Note',
      'Choose an action',
      [
        {
          text: note.is_pinned ? 'Unpin' : 'Pin',
          onPress: () => togglePin(note.id, note.is_pinned),
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Delete Note', 'Are you sure?', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: () => removeNote(note.id),
              },
            ]);
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  }, [togglePin, removeNote]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    search(query);
  }, [search, setSearchQuery]);

  const pinnedNotes = notes.filter((n) => n.is_pinned === 1);
  const recentNotes = notes.filter((n) => n.is_pinned === 0);

  const renderNoteItem = useCallback(
    ({ item }: { item: Note }) => (
      <NoteCard
        note={item}
        onPress={() => handleNotePress(item)}
        onPlayPause={() => handlePlayPause(item)}
        isPlaying={playingNoteId === item.id}
        onLongPress={() => handleLongPress(item)}
      />
    ),
    [handleNotePress, handlePlayPause, handleLongPress, playingNoteId]
  );

  const renderSection = (sectionNotes: Note[], title: string) => {
    if (sectionNotes.length === 0) return null;
    return (
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.textTertiary }]}>
          {title}
        </Text>
        <FlatList
          data={sectionNotes}
          renderItem={renderNoteItem}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.appName, { color: theme.textPrimary }]}>
            VoiceNotes
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/settings')}
          style={styles.settingsButton}
        >
          <Ionicons name="settings-outline" size={24} color={theme.textPrimary} />
        </TouchableOpacity>
      </View>

      <SearchBar value={searchQuery} onChangeText={handleSearch} />

      {notes.length === 0 && !isLoading ? (
        <View style={styles.emptyState}>
          <Ionicons name="mic-outline" size={64} color={theme.textTertiary} />
          <Text style={[styles.emptyTitle, { color: theme.textSecondary }]}>
            No notes yet
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.textTertiary }]}>
            Tap the mic to record your first note
          </Text>
        </View>
      ) : (
        <FlatList
          data={[]}
          renderItem={null}
          ListHeaderComponent={() => (
            <View>
              {renderSection(pinnedNotes, 'Pinned')}
              {renderSection(recentNotes, 'Recent')}
            </View>
          )}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <View style={styles.bottomArea}>
        <AdBanner />
        <View style={styles.fabContainer}>
          <RecordButton onPress={handleRecord} />
        </View>
      </View>

      <UpgradeModal visible={showUpgrade} onClose={() => setShowUpgrade(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appName: {
    fontSize: 24,
    fontWeight: '700',
  },
  settingsButton: {
    padding: spacing.sm,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  bottomArea: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  fabContainer: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingBottom: spacing.xxl,
  },
});
