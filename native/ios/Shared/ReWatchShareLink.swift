import Foundation

/// Extracts an HTTP(S) link from a share sheet item without trusting its caption.
enum ReWatchShareLink {
    static func extract(from text: String) -> String? {
        guard !text.isEmpty else { return nil }
        let expression = try! NSRegularExpression(pattern: #"https?://[^\s<>"\u0027]+"#, options: [.caseInsensitive])
        let ns = text as NSString
        for match in expression.matches(in: text, range: NSRange(location: 0, length: ns.length)) {
            var candidate = ns.substring(with: match.range)
            // Messaging applications often include the link inside parentheses or add punctuation.
            candidate = candidate.trimmingCharacters(in: CharacterSet(charactersIn: ".,;!?)\u{201D}\u{2019}"))
            guard let components = URLComponents(string: candidate),
                  let scheme = components.scheme?.lowercased(),
                  ["http", "https"].contains(scheme),
                  let host = components.host, !host.isEmpty,
                  components.user == nil, components.password == nil else { continue }
            return candidate
        }
        return nil
    }
}
