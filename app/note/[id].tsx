import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNotesStore } from '../../store/notesStore';
import { useTheme } from '../../hooks/useTheme';
import { useAudio } from '../../hooks/useAudio';
import { useSettingsStore } from '../../store/settingsStore';
import { AudioPlayer } from '../../components/AudioPlayer';
import { colors, spacing, borderRadius } from '../../constants/theme';
import { fontSizes } from '../../constants/theme';
import { formatNoteDate } from '../../utils/formatDate';
import { shareAsText, shareAsAudio, shareAsPDF } from '../../utils/exportHelpers';
import { Note } from '../../types';

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const fontSize = useSettingsStore((s) => s.fontSize);
  const fs = fontSizes[fontSize];
  const { loadNote, editNote, removeNote } = useNotesStore();

  const [note, setNote] = useState<Note | null>(null);
  const [title, setTitle] = useState('');
  const [transcript, setTranscript] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (id) {
      loadNote(id).then((n) => {
        if (n) {
          setNote(n);
          setTitle(n.title);
          setTranscript(n.transcript);
        }
      });
    }
  }, [id]);

  const handleSave = useCallback(async () => {
    if (!id) return;
    await editNote(id, { title, transcript });
    setIsEditing(false);
    setNote((prev) => (prev ? { ...prev, title, transcript } : prev));
  }, [id, title, transcript, editNote]);

  const handleDelete = useCallback(() => {
    Alert.alert('Delete Note', 'Are you sure you want to delete this note?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (id) {
            await removeNote(id);
            router.back();
          }
        },
      },
    ]);
  }, [id, removeNote]);

  const handleShare = useCallback(() => {
    if (!note) return;
    Alert.alert('Share Note', 'Choose format', [
      { text: 'Share as Text', onPress: () => shareAsText(note) },
      { text: 'Share Audio', onPress: () => note.audio_path && shareAsAudio(note.audio_path) },
      { text: 'Share as PDF', onPress: () => shareAsPDF(note) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }, [note]);

  const handleSetReminder = useCallback(() => {
    Alert.alert('Set Reminder', 'Choose when to be reminded:', [
      {
        text: 'In 1 hour',
        onPress: async () => {
          const reminderAt = Date.now() + 60 * 60 * 1000;
          if (id) {
            await editNote(id, { reminder_at: reminderAt });
            try {
              const Notifications = require('expo-notifications');
              await Notifications.scheduleNotificationAsync({
                content: {
                  title: 'VoiceNotes Reminder',
                  body: title || 'Review your note',
                  data: { noteId: id },
                },
                trigger: { date: new Date(reminderAt) },
              });
            } catch (e) {
              console.error('Failed to schedule notification:', e);
            }
            Alert.alert('Reminder Set', 'You will be notified in 1 hour.');
          }
        },
      },
      {
        text: 'Tomorrow morning',
        onPress: async () => {
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          tomorrow.setHours(9, 0, 0, 0);
          const reminderAt = tomorrow.getTime();
          if (id) {
            await editNote(id, { reminder_at: reminderAt });
            try {
              const Notifications = require('expo-notifications');
              await Notifications.scheduleNotificationAsync({
                content: {
                  title: 'VoiceNotes Reminder',
                  body: title || 'Review your note',
                  data: { noteId: id },
                },
                trigger: { date: tomorrow },
              });
            } catch (e) {
              console.error('Failed to schedule notification:', e);
            }
            Alert.alert('Reminder Set', 'You will be notified tomorrow at 9:00 AM.');
          }
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }, [id, title, editNote]);

  if (!note) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
          Loading...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
          <Text style={[styles.saveText, { color: colors.primary }]}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={styles.scrollInner}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          style={[styles.titleInput, { color: theme.textPrimary, fontSize: fs.title + 4 }]}
          value={title}
          onChangeText={setTitle}
          onFocus={() => setIsEditing(true)}
          placeholder="Note title"
          placeholderTextColor={theme.textTertiary}
        />

        <Text style={[styles.timestamp, { color: theme.textTertiary, fontSize: fs.caption }]}>
          Recorded {formatNoteDate(note.created_at)}
        </Text>

        {note.audio_path && (
          <View style={styles.audioPlayerContainer}>
            <AudioPlayer audioPath={note.audio_path} duration={note.duration_seconds} />
          </View>
        )}

        <TextInput
          style={[
            styles.transcriptInput,
            {
              color: theme.textSecondary,
              backgroundColor: theme.backgroundSecondary,
              fontSize: fs.body,
            },
          ]}
          value={transcript}
          onChangeText={setTranscript}
          onFocus={() => setIsEditing(true)}
          multiline
          textAlignVertical="top"
          placeholder="Transcription will appear here..."
          placeholderTextColor={theme.textTertiary}
        />
      </ScrollView>

      <View style={styles.toolbar}>
        <TouchableOpacity style={styles.toolbarButton} onPress={handleShare}>
          <Ionicons name="share-outline" size={22} color={theme.textPrimary} />
          <Text style={[styles.toolbarLabel, { color: theme.textSecondary }]}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.toolbarButton} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={22} color={colors.error} />
          <Text style={[styles.toolbarLabel, { color: colors.error }]}>Delete</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.toolbarButton} onPress={handleSetReminder}>
          <Ionicons name="alarm-outline" size={22} color={theme.textPrimary} />
          <Text style={[styles.toolbarLabel, { color: theme.textSecondary }]}>Remind</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backButton: {
    padding: spacing.sm,
  },
  saveButton: {
    padding: spacing.sm,
  },
  saveText: {
    fontSize: 16,
    fontWeight: '600',
  },
  scrollContent: {
    flex: 1,
  },
  scrollInner: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  titleInput: {
    fontWeight: '700',
    marginBottom: spacing.xs,
    paddingVertical: spacing.sm,
  },
  timestamp: {
    marginBottom: spacing.lg,
  },
  audioPlayerContainer: {
    marginBottom: spacing.lg,
  },
  transcriptInput: {
    minHeight: 200,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    lineHeight: 24,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.md,
    paddingBottom: spacing.xxl,
    borderTopWidth: 1,
    borderTopColor: 'rgba(200,185,240,0.2)',
  },
  toolbarButton: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  toolbarLabel: {
    fontSize: 11,
  },
});
