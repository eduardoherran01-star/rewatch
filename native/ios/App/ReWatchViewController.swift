import Capacitor

// Assign this class to the CAPBridgeViewController in Main.storyboard.
class ReWatchViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(ReWatchInboxPlugin())
    }
}
