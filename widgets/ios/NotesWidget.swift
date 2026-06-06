import WidgetKit
import SwiftUI

struct NotesWidget: Widget {
    let kind: String = "com.voicenotes.notes"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: NotesProvider()) { entry in
            NotesWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("VoiceNotes")
        .description("Quick access to your notes and recording.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct NotesEntry: TimelineEntry {
    let date: Date
}

struct NotesProvider: TimelineProvider {
    func placeholder(in context: Context) -> NotesEntry {
        NotesEntry(date: Date())
    }

    func getSnapshot(in context: Context, completion: @escaping (NotesEntry) -> Void) {
        completion(NotesEntry(date: Date()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<NotesEntry>) -> Void) {
        let entry = NotesEntry(date: Date())
        let timeline = Timeline(entries: [entry], policy: .never)
        completion(timeline)
    }
}

struct NotesWidgetEntryView: View {
    var entry: NotesEntry
    @Environment(\.widgetFamily) var family

    var body: some View {
        switch family {
        case .systemMedium:
            TwoByTwoWidget()
        default:
            OneByOneWidget()
        }
    }
}

struct TwoByTwoWidget: View {
    var body: some View {
        VStack(spacing: 4) {
            // Top zone - opens Main Notes Screen
            Link(destination: URL(string: "voicenotes://home")!) {
                ZStack {
                    Color.black.opacity(0.14)
                    VStack {
                        Text("VOICENOTES")
                            .font(.system(size: 11, weight: .bold))
                            .foregroundColor(.white)
                        Text("0 notes today")
                            .font(.system(size: 10))
                            .foregroundColor(.white.opacity(0.7))
                        Text("Tap to view →")
                            .font(.system(size: 9))
                            .foregroundColor(.white.opacity(0.8))
                    }
                }
                .cornerRadius(16)
                .overlay(
                    RoundedRectangle(cornerRadius: 16)
                        .stroke(Color.white.opacity(0.15), lineWidth: 0.5)
                )
            }

            // Bottom zone - opens Recording Screen
            Link(destination: URL(string: "voicenotes://record")!) {
                ZStack {
                    Color.black.opacity(0.25)
                    HStack(spacing: 6) {
                        Image(systemName: "mic.fill")
                            .font(.system(size: 14))
                            .foregroundColor(.white)
                        Text("Tap to Record")
                            .font(.system(size: 11, weight: .bold))
                            .foregroundColor(.white)
                    }
                }
                .cornerRadius(16)
                .overlay(
                    RoundedRectangle(cornerRadius: 16)
                        .stroke(Color.white.opacity(0.15), lineWidth: 0.5)
                )
            }
        }
        .containerBackground(
            LinearGradient(
                colors: [Color(red: 1, green: 0.702, blue: 0.278),
                         Color(red: 0.910, green: 0.322, blue: 0.102)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            ),
            for: .widget
        )
    }
}

struct OneByOneWidget: View {
    var body: some View {
        Link(destination: URL(string: "voicenotes://record")!) {
            VStack(spacing: 4) {
                Text("VN")
                    .font(.system(size: 8, weight: .bold))
                    .foregroundColor(.white.opacity(0.65))
                ZStack {
                    Circle()
                        .fill(Color.white.opacity(0.18))
                        .frame(width: 32, height: 32)
                    Image(systemName: "mic.fill")
                        .font(.system(size: 14))
                        .foregroundColor(.white)
                }
                Text("record")
                    .font(.system(size: 8, weight: .bold))
                    .foregroundColor(.white.opacity(0.8))
            }
        }
        .containerBackground(
            LinearGradient(
                colors: [Color(red: 1, green: 0.702, blue: 0.278),
                         Color(red: 0.910, green: 0.322, blue: 0.102)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            ),
            for: .widget
        )
    }
}
