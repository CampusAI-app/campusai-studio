// Words with times from Apple's own speech model, on this Mac, nothing uploaded. macOS 26 or newer.
// Run by sentences.mjs, which compiles it once. Exit 3: the English model isn't here yet.
//   hear <clip.wav> [--get]     --get lets macOS fetch its English model
import AVFoundation
import Foundation
import Speech

@main struct Hear {
  static func main() async throws {
    let args = CommandLine.arguments
    let locale = Locale(identifier: "en_US")
    let hear = SpeechTranscriber(locale: locale, transcriptionOptions: [], reportingOptions: [], attributeOptions: [.audioTimeRange])
    _ = try? await AssetInventory.reserve(locale: locale)
    if await AssetInventory.status(forModules: [hear]) != .installed {
      guard args.contains("--get"), let get = try await AssetInventory.assetInstallationRequest(supporting: [hear]) else { exit(3) }
      try await get.downloadAndInstall()
    }
    let analyzer = SpeechAnalyzer(modules: [hear])
    let reader = Task { () -> [[String: Any]] in
      var words: [[String: Any]] = []
      for try await result in hear.results {
        for run in result.text.runs {
          guard let time = run.audioTimeRange else { continue }
          let word = String(result.text[run.range].characters).trimmingCharacters(in: .whitespacesAndNewlines)
          if !word.isEmpty { words.append(["w": word, "start": time.start.seconds, "end": time.end.seconds]) }
        }
      }
      return words
    }
    let file = try AVAudioFile(forReading: URL(fileURLWithPath: args[1]))
    if let last = try await analyzer.analyzeSequence(from: file) { try await analyzer.finalizeAndFinish(through: last) } else { await analyzer.cancelAndFinishNow() }
    print(String(data: try JSONSerialization.data(withJSONObject: try await reader.value), encoding: .utf8)!)
  }
}
