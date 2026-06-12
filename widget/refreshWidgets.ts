import React from 'react';
import { Platform } from 'react-native';
import { getAllNotes } from '../db/database';
import { VoiceNoteWidget } from './VoiceNoteWidget';
import { VoiceNoteWidgetSmall } from './VoiceNoteWidgetSmall';

function countNotesToday(notes: { created_at: number }[]): number {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  return notes.filter((n) => n.created_at >= startOfDay.getTime()).length;
}

// Re-renders all home screen widgets immediately (instead of waiting for the
// 30-minute update period). Safe to call anywhere — no-ops on iOS or on error.
export async function refreshWidgets(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    const { requestWidgetUpdate } = require('react-native-android-widget');

    let notes: { created_at: number }[] = [];
    try {
      notes = await getAllNotes();
    } catch {
      // DB not ready — render with zero count
    }
    const notesToday = countNotesToday(notes);

    await requestWidgetUpdate({
      widgetName: 'VoiceNoteWidget',
      renderWidget: (info: { width: number; height: number }) =>
        React.createElement(VoiceNoteWidget, {
          width: info.width,
          height: info.height,
          notesToday,
        }),
    });
    await requestWidgetUpdate({
      widgetName: 'VoiceNoteWidgetSmall',
      renderWidget: () => React.createElement(VoiceNoteWidgetSmall),
    });
  } catch {
    // Widgets not available — ignore
  }
}
