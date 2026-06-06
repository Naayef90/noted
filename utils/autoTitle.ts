export function generateTitle(transcript: string): string {
  if (!transcript || transcript.trim().length === 0) {
    return 'Untitled Note';
  }
  const words = transcript.trim().split(/\s+/);
  const titleWords = words.slice(0, 6);
  let title = titleWords.join(' ');
  if (words.length > 6) {
    title += '...';
  }
  if (title.length > 60) {
    title = title.substring(0, 57) + '...';
  }
  return title;
}
