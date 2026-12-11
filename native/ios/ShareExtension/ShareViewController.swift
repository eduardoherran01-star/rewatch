import UIKit
import UniformTypeIdentifiers

/**
 * Share Extension that queues web links, without trying to launch the host
 * app through unsupported responder-chain or UIApplication workarounds.
 * After "Guardar", the user opens ReWatch to select priority/category.
 */
final class ShareViewController: UIViewController {
    private let group = "group.com.rewatch.app"
    private let key = "rewatch.pendingShares"
    private var sharedText: String?
    private var sharedTitle = ""
    private let status = UILabel()
    private let button = UIButton(type: .system)

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
        let heading = UILabel()
        heading.text = "Guardar en ReWatch"
        heading.font = .boldSystemFont(ofSize: 22)
        heading.textAlignment = .center
        heading.translatesAutoresizingMaskIntoConstraints = false

        status.text = "Leyendo enlace..."
        status.textColor = .secondaryLabel
        status.numberOfLines = 3
        status.textAlignment = .center
        status.translatesAutoresizingMaskIntoConstraints = false

        button.setTitle("Guardar enlace", for: .normal)
        button.titleLabel?.font = .boldSystemFont(ofSize: 17)
        button.isEnabled = false
        button.addTarget(self, action: #selector(saveShare), for: .touchUpInside)
        button.translatesAutoresizingMaskIntoConstraints = false

        let stack = UIStackView(arrangedSubviews: [heading, status, button])
        stack.axis = .vertical
        stack.spacing = 20
        stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)
        NSLayoutConstraint.activate([
            stack.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor, constant: 24),
            stack.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor, constant: -24),
            stack.centerYAnchor.constraint(equalTo: view.safeAreaLayoutGuide.centerYAnchor)
        ])
        loadSharedLink()
    }

    private func loadSharedLink() {
        let items = extensionContext?.inputItems as? [NSExtensionItem] ?? []
        sharedTitle = items.compactMap { $0.attributedTitle?.string }.first ?? ""
        for item in items {
            if let provider = item.attachments?.first(where: { $0.hasItemConformingToTypeIdentifier(UTType.url.identifier) }) {
                provider.loadItem(forTypeIdentifier: UTType.url.identifier, options: nil) { [weak self] result, _ in
                    let text = (result as? URL)?.absoluteString ?? result as? String
                    DispatchQueue.main.async { self?.accept(text) }
                }
                return
            }
            if let provider = item.attachments?.first(where: { $0.hasItemConformingToTypeIdentifier(UTType.plainText.identifier) }) {
                provider.loadItem(forTypeIdentifier: UTType.plainText.identifier, options: nil) { [weak self] result, _ in
                    let text = result as? String ?? (result as? URL)?.absoluteString
                    DispatchQueue.main.async { self?.accept(text) }
                }
                return
            }
        }
        status.text = "Esta publicación no ofrece un enlace que se pueda compartir."
    }

    private func accept(_ text: String?) {
        guard let text = text, !text.isEmpty,
              text.range(of: #"https?://[^\s<>"']+"#, options: .regularExpression) != nil else {
            status.text = "No se encontró una URL web en el contenido compartido."
            return
        }
        sharedText = String(text.prefix(4096))
        status.text = "Enlace detectado. Confirma para guardarlo en ReWatch."
        button.isEnabled = true
    }

    @objc private func saveShare() {
        guard let text = sharedText, let shared = UserDefaults(suiteName: group) else {
            status.text = "Error de configuración App Groups."
            button.isEnabled = false
            return
        }
        var pending = shared.array(forKey: key) as? [[String: String]] ?? []
        if pending.count >= 30 { pending.removeFirst(pending.count - 29) }
        pending.append([
            "id": UUID().uuidString,
            "text": text,
            "title": String(sharedTitle.prefix(200))
        ])
        shared.set(pending, forKey: key)
        status.text = "Enlace enviado. Abre ReWatch para terminar de guardarlo."
        button.isEnabled = false
        extensionContext?.completeRequest(returningItems: [], completionHandler: nil)
    }
}
