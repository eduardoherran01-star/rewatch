// swift-tools-version: 5.9
import PackageDescription

// Native queue tests run on macOS GitHub Actions, without an Apple signing team.
let package = Package(
    name: "ReWatchShareCore",
    platforms: [.macOS(.v12), .iOS(.v16)],
    products: [
        .library(name: "ReWatchShareCore", targets: ["ReWatchShareCore"])
    ],
    targets: [
        .target(name: "ReWatchShareCore", path: "native/ios/Shared"),
        .testTarget(name: "ReWatchShareCoreTests", dependencies: ["ReWatchShareCore"], path: "tests/ios-native")
    ]
)
