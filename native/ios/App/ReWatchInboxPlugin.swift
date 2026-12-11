import Foundation
import Capacitor

/// Reads links queued by the iOS Share Extension in an App Group.
@objc(ReWatchInboxPlugin)
public class ReWatchInboxPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ReWatchInboxPlugin"
    public let jsName = "ReWatchInbox"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getPending", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "ack", returnType: CAPPluginReturnPromise)
    ]

    private let suite = "group.com.rewatch.app"
    private let key = "rewatch.pendingShares"

    @objc public func getPending(_ call: CAPPluginCall) {
        guard let shared = UserDefaults(suiteName: suite) else {
            call.reject("Falta habilitar App Groups en el target principal")
            return
        }
        let pending = shared.array(forKey: key) as? [[String: String]] ?? []
        if let first = pending.first {
            call.resolve(["share": first])
        } else {
            call.resolve(["share": NSNull()])
        }
    }

    @objc public func ack(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), !id.isEmpty else {
            call.reject("id requerido")
            return
        }
        guard let shared = UserDefaults(suiteName: suite) else {
            call.reject("Falta habilitar App Groups en el target principal")
            return
        }
        var pending = shared.array(forKey: key) as? [[String: String]] ?? []
        guard pending.first?["id"] == id else {
            call.reject("No coincide el primer elemento pendiente")
            return
        }
        pending.removeFirst()
        shared.set(pending, forKey: key)
        call.resolve()
    }
}
