import XCTest
@testable import ReWatchShareCore

final class ReWatchShareQueueTests: XCTestCase {
    private func makeQueue() -> (ReWatchShareQueue, UserDefaults) {
        let suite = "rewatch.test.\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defaults.removePersistentDomain(forName: suite)
        return (ReWatchShareQueue(defaults: defaults), defaults)
    }

    func testSharedLinkRemainsUntilExplicitAcknowledgement() {
        let (queue, _) = makeQueue()
        XCTAssertTrue(queue.enqueue(text: "https://www.instagram.com/reel/example", title: "Instagram reel"))
        let share = queue.peek()
        XCTAssertNotNil(share?["id"])
        XCTAssertEqual(share?["text"], "https://www.instagram.com/reel/example")
        XCTAssertEqual(share?["title"], "Instagram reel")
        XCTAssertEqual(queue.pendingCount(), 1)
        XCTAssertTrue(queue.acknowledge(id: share!["id"]!))
        XCTAssertNil(queue.peek())
    }

    func testAppAndExtensionReadTheSameAppGroupSuite() {
        let suite = "rewatch.test.\(UUID().uuidString)"
        let settings = UserDefaults(suiteName: suite)!
        settings.removePersistentDomain(forName: suite)
        let extensionQueue = ReWatchShareQueue(suiteName: suite)
        let mainAppQueue = ReWatchShareQueue(suiteName: suite)
        XCTAssertTrue(extensionQueue.enqueue(text: "https://youtu.be/shared", title: "Shared"))
        XCTAssertEqual(mainAppQueue.peek()?["text"], "https://youtu.be/shared")
        XCTAssertTrue(mainAppQueue.acknowledge(id: mainAppQueue.peek()!["id"]!))
        XCTAssertNil(extensionQueue.peek())
    }

    func testWrongOrOutOfOrderAcknowledgementDoesNotDropLinks() {
        let (queue, _) = makeQueue()
        XCTAssertTrue(queue.enqueue(text: "https://youtu.be/one", title: "First"))
        let first = queue.peek()!["id"]!
        XCTAssertTrue(queue.enqueue(text: "https://youtu.be/two", title: "Second"))
        XCTAssertFalse(queue.acknowledge(id: "not-pending"))
        XCTAssertEqual(queue.peek()?["id"], first)
        XCTAssertTrue(queue.acknowledge(id: first))
        XCTAssertEqual(queue.peek()?["text"], "https://youtu.be/two")
    }

    func testInboxIsCappedAtThirtyLinks() {
        let (queue, _) = makeQueue()
        for number in 0..<35 {
            XCTAssertTrue(queue.enqueue(text: "https://youtu.be/\(number)", title: "Test \(number)"))
        }
        XCTAssertEqual(queue.pendingCount(), 30)
        XCTAssertEqual(queue.peek()?["text"], "https://youtu.be/5")
    }

    func testTitleAndTextAreBounded() {
        let (queue, _) = makeQueue()
        XCTAssertTrue(queue.enqueue(text: String(repeating: "x", count: 9000), title: String(repeating: "z", count: 400)))
        XCTAssertEqual(queue.peek()?["text"]?.count, 4096)
        XCTAssertEqual(queue.peek()?["title"]?.count, 200)
    }

    func testUnavailableStorageAndEmptyContentDoNotSave() {
        let unavailable = ReWatchShareQueue(defaults: nil)
        XCTAssertFalse(unavailable.isAvailable)
        XCTAssertFalse(unavailable.enqueue(text: "https://youtu.be/example", title: ""))
        XCTAssertNil(unavailable.peek())
        let (queue, _) = makeQueue()
        XCTAssertFalse(queue.enqueue(text: "", title: "Empty"))
        XCTAssertEqual(queue.pendingCount(), 0)
    }
}


final class ReWatchShareLinkTests: XCTestCase {
    func testInstagramCaption() {
        XCTAssertEqual(ReWatchShareLink.extract(from: "Mira esto: https://www.instagram.com/reel/ABC123/?igsh=xyz"), "https://www.instagram.com/reel/ABC123/?igsh=xyz")
    }

    func testTikTokCaptionWithSurroundingPunctuation() {
        XCTAssertEqual(ReWatchShareLink.extract(from: "Mira (https://vm.tiktok.com/XYZ123/)."), "https://vm.tiktok.com/XYZ123/")
    }

    func testYouTubeDirectURL() {
        XCTAssertEqual(ReWatchShareLink.extract(from: "https://youtu.be/test123"), "https://youtu.be/test123")
    }

    func testUnsafeOrMissingURLIsRejected() {
        XCTAssertNil(ReWatchShareLink.extract(from: "javascript:alert(1)"))
        XCTAssertNil(ReWatchShareLink.extract(from: "Texto sin enlace"))
        XCTAssertNil(ReWatchShareLink.extract(from: "https://name:pass@youtube.com/video"))
    }

    func testLongCaptionDoesNotTruncateLink() {
        let caption = String(repeating: "m", count: 5000) + " https://youtu.be/last"
        XCTAssertEqual(ReWatchShareLink.extract(from: caption), "https://youtu.be/last")
    }
}
