import Foundation

/// Shared on-device inbox used by both the iOS Share Extension and ReWatch.
/// No network calls, login, or automatic link collection.
struct ReWatchShareQueue {
    static let appGroup = "group.com.rewatch.app"
    static let storageKey = "rewatch.pendingShares"
    static let maximumPending = 30

    private let defaults: UserDefaults?

    init(suiteName: String = ReWatchShareQueue.appGroup) {
        defaults = UserDefaults(suiteName: suiteName)
    }

    init(defaults: UserDefaults?) {
        self.defaults = defaults
    }

    var isAvailable: Bool { defaults != nil }

    func peek() -> [String: String]? {
        read().first
    }

    func pendingCount() -> Int {
        read().count
    }

    @discardableResult
    func enqueue(text: String, title: String) -> Bool {
        guard let defaults, !text.isEmpty else { return false }
        var pending = read()
        if pending.count >= Self.maximumPending {
            pending.removeFirst(pending.count - Self.maximumPending + 1)
        }
        pending.append([
            "id": UUID().uuidString,
            "text": String(text.prefix(4096)),
            "title": String(title.prefix(200))
        ])
        defaults.set(pending, forKey: Self.storageKey)
        return true
    }

    @discardableResult
    func acknowledge(id: String) -> Bool {
        guard let defaults, !id.isEmpty else { return false }
        var pending = read()
        guard pending.first?["id"] == id else { return false }
        pending.removeFirst()
        defaults.set(pending, forKey: Self.storageKey)
        return true
    }

    private func read() -> [[String: String]] {
        defaults?.array(forKey: Self.storageKey) as? [[String: String]] ?? []
    }
}
