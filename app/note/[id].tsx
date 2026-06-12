import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNotesStore } from '../../store/notesStore';
import { useTheme } from '../../hooks/useTheme';
import { useSettingsStore } from '../../store/settingsStore';
import { AudioPlayer } from '../../components/AudioPlayer';
import { GlassCard } from '../../components/GlassCard';
import { colors, spacing, radius, fontSizes } from '../../constants/theme';
import { formatNoteDate } from '../../utils/formatDate';
import { shareAsText, shareAsAudio, shareAsPDF } from '../../utils/exportHelpers';
import { Note } from '../../types';
import { useT } from '../../utils/i18n';

// Deep-linked screens may have no history — fall back to the notes screen
function goBackOrHome() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
}

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const fontSize = useSettingsStore((s) => s.fontSize);
  const fs = fontSizes[fontSize];
  const { loadNote, editNote, removeNote } = useNotesStore();
  const t = useT();

  const [note, setNote] = useState<Note | null>(null);
  const [title, setTitle] = useState('');
  const [transcript, setTranscript] = useState('');
  const [showShareSheet, setShowShareSheet] = useState(false);

  useEffect(() => {
    if (id) {
      loadNote(id).then((n) => {
        if (n) { setNote(n); setTitle(n.title); setTranscript(n.transcript); }
      });
    }
  }, [id]);

  const handleSave = useCallback(async () => {
    if (!id) return;
    await editNote(id, { title, transcript });
    setNote((prev) => (prev ? { ...prev, title, transcript } : prev));
  }, [id, title, transcript, editNote]);

  const handleSaveWithFeedback = useCallback(async () => {
    await handleSave();
    Alert.alert(t('saved'), t('noteSaved'));
  }, [handleSave, t]);

  const handleDelete = useCallback(() => {
    Alert.alert(t('deleteNote'), t('cannotBeUndone'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'), style: 'destructive',
        onPress: async () => { if (id) { await removeNote(id); goBackOrHome(); } },
      },
    ], { cancelable: true });
  }, [id, removeNote, t]);

  const handleShare = useCallback(() => {
    if (!note) return;
    setShowShareSheet(true);
  }, [note]);

  const handleShareOption = useCallback((action: () => void) => {
    setShowShareSheet(false);
    action();
  }, []);

  const handleRemind = useCallback(() => {
    Alert.alert(t('setReminder'), t('chooseWhen'), [
      {
        text: t('inOneHour'),
        onPress: async () => {
          const at = Date.now() + 3600000;
          if (id) {
            await editNote(id, { reminder_at: at });
            try {
              const N = require('expo-notifications');
              await N.scheduleNotificationAsync({
                content: { title: t('notedReminder'), body: title || t('reviewYourNote'), data: { noteId: id } },
                trigger: { date: new Date(at) },
              });
            } catch {}
            Alert.alert(t('reminderSet'), t('notifiedInHour'));
          }
        },
      },
      {
        text: t('tomorrow9am'),
        onPress: async () => {
          const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0);
          if (id) {
            await editNote(id, { reminder_at: d.getTime() });
            try {
              const N = require('expo-notifications');
              await N.scheduleNotificationAsync({
                content: { title: t('notedReminder'), body: title || t('reviewYourNote'), data: { noteId: id } },
                trigger: { date: d },
              });
            } catch {}
            Alert.alert(t('reminderSet'), t('notifiedTomorrow'));
          }
        },
      },
      { text: t('cancel'), style: 'cancel' },
    ], { cancelable: true });
  }, [id, title, editNote, t]);

  if (!note) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.loadingText, { color: theme.textSecondary, fontFamily: 'Sora_400Regular' }]}>
          {t('loading')}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => { handleSave(); goBackOrHome(); }} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={theme.textPrimary} />
          <Text style={[styles.backText, { color: theme.textPrimary, fontFamily: 'Sora_400Regular' }]}>{t('notes')}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollInner}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Editable title */}
        <TextInput
          style={[styles.titleInput, { color: theme.textPrimary, fontSize: fs.heading, fontFamily: 'Sora_700Bold' }]}
          value={title}
          onChangeText={setTitle}
          onBlur={handleSave}
          placeholder={t('noteTitlePlaceholder')}
          placeholderTextColor={theme.textTertiary}
          multiline
        />

        <Text style={[styles.timestamp, { color: theme.textTertiary, fontSize: fs.caption, fontFamily: 'Sora_400Regular' }]}>
          {t('recorded')} {formatNoteDate(note.created_at)}
        </Text>

        {/* Audio player */}
        {note.audio_path ? (
          <View style={styles.section}>
            <AudioPlayer audioPath={note.audio_path} duration={note.duration_seconds} />
          </View>
        ) : null}

        {/* Transcript */}
        <GlassCard style={styles.section}>
          <View style={styles.transcriptInner}>
            <TextInput
              style={[styles.transcriptInput, { color: theme.textSecondary, fontSize: fs.base, fontFamily: 'Sora_400Regular' }]}
              value={transcript}
              onChangeText={setTranscript}
              onBlur={handleSave}
              multiline
              textAlignVertical="top"
              placeholder={t('transcriptPlaceholder')}
              placeholderTextColor={theme.textTertiary}
            />
            <View style={styles.editHint}>
              <Ionicons name="pencil-outline" size={12} color={theme.textTertiary} />
              <Text style={[styles.editHintText, { color: theme.textTertiary, fontFamily: 'Sora_400Regular' }]}>
                {t('tapToEdit')}
              </Text>
            </View>
          </View>
        </GlassCard>
      </ScrollView>

      {/* Toolbar */}
      <View style={[styles.toolbar, { borderTopColor: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(200,185,240,0.2)' }]}>
        {[
          { icon: 'checkmark-circle-outline', label: t('save'), color: theme.textPrimary, onPress: handleSaveWithFeedback },
          { icon: 'share-outline', label: t('share'), color: theme.textPrimary, onPress: handleShare },
          { icon: 'trash-outline', label: t('delete'), color: colors.error, onPress: handleDelete },
          { icon: 'alarm-outline', label: t('remind'), color: theme.textPrimary, onPress: handleRemind },
        ].map(({ icon, label, color, onPress }) => (
          <TouchableOpacity key={label} style={styles.toolbarBtn} onPress={onPress}>
            <Ionicons name={icon as any} size={22} color={color} />
            <Text style={[styles.toolbarLabel, { color, fontFamily: 'Sora_400Regular' }]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Share bottom sheet */}
      <Modal
        visible={showShareSheet}
        transparent
        animationType="slide"
        onRequestClose={() => setShowShareSheet(false)}
      >
        <TouchableOpacity
          style={styles.sheetBackdrop}
          activeOpacity={1}
          onPress={() => setShowShareSheet(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={[styles.sheet, { backgroundColor: theme.isDark ? '#1E1B2E' : '#FFFFFF' }]}
          >
            <Text style={[styles.sheetTitle, { color: theme.textPrimary, fontFamily: 'Sora_700Bold' }]}>
              {t('shareNote')}
            </Text>
            {[
              { icon: 'document-text-outline', label: t('shareAsText'), onPress: () => handleShareOption(() => shareAsText(note)) },
              ...(note.audio_path
                ? [{ icon: 'musical-notes-outline', label: t('shareAudio'), onPress: () => handleShareOption(() => shareAsAudio(note.audio_path!)) }]
                : []),
              { icon: 'document-outline', label: t('shareAsPDF'), onPress: () => handleShareOption(() => shareAsPDF(note)) },
            ].map(({ icon, label, onPress }) => (
              <TouchableOpacity key={label} style={styles.sheetOption} onPress={onPress}>
                <Ionicons name={icon as any} size={22} color={theme.textPrimary} />
                <Text style={[styles.sheetOptionText, { color: theme.textPrimary, fontFamily: 'Sora_400Regular' }]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.sheetCancel, { borderTopColor: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(200,185,240,0.25)' }]}
              onPress={() => setShowShareSheet(false)}
            >
              <Text style={[styles.sheetCancelText, { color: theme.textSecondary, fontFamily: 'Sora_700Bold' }]}>
                {t('cancel')}
              </Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingText: { textAlign: 'center', marginTop: 60, fontSize: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: spacing.sm },
  backText: { fontSize: 16 },
  scroll: { flex: 1 },
  scrollInner: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 120,
  },
  titleInput: {
    marginBottom: spacing.sm,
    lineHeight: 32,
    paddingVertical: spacing.sm,
  },
  timestamp: {
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.lg,
  },
  transcriptInner: {
    padding: spacing.lg,
  },
  transcriptInput: {
    minHeight: 180,
    lineHeight: 24,
  },
  editHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: spacing.sm,
  },
  editHintText: { fontSize: 11, opacity: 0.7 },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    borderTopWidth: 1,
  },
  toolbarBtn: { alignItems: 'center', gap: 4 },
  toolbarLabel: { fontSize: 11 },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radius.modal,
    borderTopRightRadius: radius.modal,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
    paddingHorizontal: spacing.lg,
  },
  sheetTitle: {
    fontSize: 17,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  sheetOptionText: { fontSize: 16 },
  sheetCancel: {
    marginTop: spacing.sm,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  sheetCancelText: { fontSize: 16 },
});
