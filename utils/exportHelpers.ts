import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import { Note } from '../types';

export async function shareAsText(note: Note): Promise<void> {
  const content = `${note.title}\n\n${note.transcript}\n\n---\nRecorded: ${new Date(note.created_at).toLocaleString()}`;
  const filePath = FileSystem.cacheDirectory + `${note.title.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
  await FileSystem.writeAsStringAsync(filePath, content);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(filePath, { mimeType: 'text/plain' });
  }
}

export async function shareAsAudio(audioPath: string): Promise<void> {
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(audioPath, { mimeType: 'audio/m4a' });
  }
}

export async function shareAsPDF(note: Note): Promise<void> {
  const html = `
    <html>
      <body style="font-family: sans-serif; padding: 20px;">
        <h1>${note.title}</h1>
        <p style="color: #666;">Recorded: ${new Date(note.created_at).toLocaleString()}</p>
        <hr/>
        <p>${note.transcript.replace(/\n/g, '<br/>')}</p>
      </body>
    </html>
  `;
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
  }
}

export async function exportAllNotesAsZip(notes: Note[]): Promise<void> {
  if (notes.length === 0) return;

  const lines: string[] = [
    'Noted Export',
    `Exported: ${new Date().toLocaleString()}`,
    `Total notes: ${notes.length}`,
    '='.repeat(60),
    '',
  ];

  for (const note of notes) {
    lines.push(`TITLE: ${note.title}`);
    lines.push(`DATE:  ${new Date(note.created_at).toLocaleString()}`);
    lines.push(`DURATION: ${note.duration_seconds}s`);
    lines.push('');
    lines.push(note.transcript || '(no transcript)');
    lines.push('');
    lines.push('-'.repeat(60));
    lines.push('');
  }

  const filePath = `${FileSystem.cacheDirectory}noted_export.txt`;
  await FileSystem.writeAsStringAsync(filePath, lines.join('\n'));

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(filePath, { mimeType: 'text/plain', UTI: 'public.plain-text' });
  }
}
