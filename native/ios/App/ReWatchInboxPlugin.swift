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

    private let inbox = ReWatchShareQueue()

    @objc public func getPending(_ call: CAPPluginCall) {
        guard inbox.isAvailable else {
            call.reject("Falta habilitar App Groups en el target principal")
            return
        }
        if let first = inbox.peek() {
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
        guard inbox.isAvailable else {
            call.reject("Falta habilitar App Groups en el target principal")
            return
        }
        guard inbox.acknowledge(id: id) else {
            call.reject("No coincide el primer elemento pendiente")
            return
        }
        call.resolve()
    }
}
