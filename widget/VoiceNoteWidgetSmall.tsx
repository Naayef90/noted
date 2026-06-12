import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';

// 1×1 widget — full surface is a single tap target that opens the Recording Screen
export function VoiceNoteWidgetSmall() {
  return (
    <FlexWidget
      clickAction="OPEN_RECORD"
      style={{
        width: 'match_parent',
        height: 'match_parent',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundGradient: {
          from: '#FFB347',
          to: '#E8521A',
          orientation: 'TL_BR',
        },
        borderRadius: 20,
        paddingVertical: 8,
        paddingHorizontal: 6,
      }}
    >
      <TextWidget
        text="N"
        style={{
          fontSize: 8,
          color: '#A6FFFFFF',
          fontFamily: 'sans-serif-medium',
        }}
      />

      <FlexWidget
        style={{
          width: 34,
          height: 34,
          borderRadius: 17,
          backgroundColor: '#2EFFFFFF',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <TextWidget text="🎙" style={{ fontSize: 16 }} />
      </FlexWidget>

      <TextWidget
        text="record"
        style={{
          fontSize: 8,
          color: '#CCFFFFFF',
          fontFamily: 'sans-serif-medium',
        }}
      />
    </FlexWidget>
  );
}
