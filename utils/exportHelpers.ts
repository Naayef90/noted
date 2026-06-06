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
  const exportDir = FileSystem.cacheDirectory + 'export/';
  const dirInfo = await FileSystem.getInfoAsync(exportDir);
  if (dirInfo.exists) {
    await FileSystem.deleteAsync(exportDir, { idempotent: true });
  }
  await FileSystem.makeDirectoryAsync(exportDir, { intermediates: true });

  for (const note of notes) {
    const sanitizedTitle = note.title.replace(/[^a-zA-Z0-9]/g, '_');
    const textContent = `${note.title}\n\n${note.transcript}`;
    await FileSystem.writeAsStringAsync(
      exportDir + sanitizedTitle + '.txt',
      textContent
    );

    if (note.audio_path) {
      try {
        await FileSystem.copyAsync({
          from: note.audio_path,
          to: exportDir + sanitizedTitle + '.m4a',
        });
      } catch (e) {
        console.error('Failed to copy audio for', note.title);
      }
    }
  }

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(exportDir, { mimeType: 'application/zip' });
  }
}
