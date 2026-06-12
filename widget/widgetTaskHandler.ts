import React from 'react';
import { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { Linking } from 'react-native';
import { getAllNotes } from '../db/database';
import { VoiceNoteWidget } from './VoiceNoteWidget';
import { VoiceNoteWidgetSmall } from './VoiceNoteWidgetSmall';

function countNotesToday(notes: { created_at: number }[]): number {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  return notes.filter((n) => n.created_at >= startOfDay.getTime()).length;
}

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const { widgetAction, widgetInfo, clickAction } = props;

  switch (widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED': {
      if (widgetInfo.widgetName === 'VoiceNoteWidgetSmall') {
        props.renderWidget(React.createElement(VoiceNoteWidgetSmall));
        break;
      }

      let notes: { created_at: number }[] = [];
      try {
        notes = await getAllNotes();
      } catch (e) {
        // DB might not be ready on first boot — render with empty state
      }
      props.renderWidget(
        React.createElement(VoiceNoteWidget, {
          width: widgetInfo.width,
          height: widgetInfo.height,
          notesToday: countNotesToday(notes),
        })
      );
      break;
    }

    case 'WIDGET_CLICK': {
      if (clickAction === 'OPEN_RECORD') {
        Linking.openURL('voicenotes://record');
      } else {
        // OPEN_HOME — open the Main Notes Screen
        Linking.openURL('voicenotes://home');
      }
      break;
    }

    case 'WIDGET_DELETED':
      break;

    default:
      break;
  }
}
