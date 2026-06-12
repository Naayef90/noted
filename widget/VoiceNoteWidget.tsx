import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';

interface Props {
  width: number;
  height: number;
  notesToday: number;
}

// Waveform motif — vertical bars of varying heights, echoing the app icon
const WAVE_HEIGHTS = [6, 10, 14, 10, 6, 12];

function WaveformMotif() {
  return (
    <FlexWidget
      style={{
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      {WAVE_HEIGHTS.map((h, i) => (
        <FlexWidget
          key={`bar-${i}`}
          style={{
            width: 3,
            height: h,
            borderRadius: 2,
            backgroundColor: '#B3FFFFFF',
            marginLeft: i === 0 ? 0 : 2,
          }}
        />
      ))}
    </FlexWidget>
  );
}

export function VoiceNoteWidget({ notesToday }: Props) {
  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height: 'match_parent',
        flexDirection: 'column',
        backgroundGradient: {
          from: '#FFB347',
          to: '#E8521A',
          orientation: 'TL_BR',
        },
        borderRadius: 20,
        padding: 10,
      }}
    >
      {/* Top zone — tap opens Main Notes Screen */}
      <FlexWidget
        clickAction="OPEN_HOME"
        style={{
          width: 'match_parent',
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#24000000',
          borderRadius: 16,
          borderWidth: 0.5,
          borderColor: '#26FFFFFF',
          padding: 10,
          marginBottom: 6,
        }}
      >
        <FlexWidget
          style={{
            width: 'match_parent',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <TextWidget
            text="NOTED"
            style={{
              fontSize: 11,
              color: '#FFFFFF',
              fontFamily: 'sans-serif-medium',
              letterSpacing: 0.15,
            }}
          />
          <WaveformMotif />
        </FlexWidget>

        <FlexWidget
          style={{
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <TextWidget
            text={`${notesToday}`}
            style={{
              fontSize: 18,
              color: '#FFFFFF',
              fontFamily: 'sans-serif-medium',
            }}
          />
          <TextWidget
            text="  notes today"
            style={{
              fontSize: 11,
              color: '#CCFFFFFF',
              fontFamily: 'sans-serif',
            }}
          />
        </FlexWidget>

        <TextWidget
          text="Tap to view →"
          style={{
            fontSize: 10,
            color: '#A6FFFFFF',
            fontFamily: 'sans-serif',
          }}
        />
      </FlexWidget>

      {/* Bottom zone — tap deep-links into the Recording Screen */}
      <FlexWidget
        clickAction="OPEN_RECORD"
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#40000000',
          borderRadius: 16,
          borderWidth: 0.5,
          borderColor: '#26FFFFFF',
          paddingVertical: 10,
          paddingHorizontal: 12,
        }}
      >
        <FlexWidget
          style={{
            width: 26,
            height: 26,
            borderRadius: 13,
            backgroundColor: '#2EFFFFFF',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 8,
          }}
        >
          <TextWidget text="🎙" style={{ fontSize: 13 }} />
        </FlexWidget>
        <TextWidget
          text="Tap to Record"
          style={{
            fontSize: 13,
            color: '#FFFFFF',
            fontFamily: 'sans-serif-medium',
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
