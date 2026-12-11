import Capacitor

// Assign this class to the CAPBridgeViewController in Main.storyboard.
class ReWatchViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(ReWatchInboxPlugin())
    }
}
