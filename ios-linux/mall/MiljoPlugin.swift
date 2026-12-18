import Foundation
import Capacitor

// Miljöljudet: slingorna med Sonniss-licens (kok_kyl, vind_fonster_vissel) får inte ligga i webbpaketet, som publiceras på
// GitHub Pages och byts vid varje självuppdatering. forbered.sh lägger dem i app-skalet som res/miljo → <App>.app/miljo/ och
// det här tillägget talar om var. JS: Capacitor.Plugins.Miljo.sokvag() → { sokvag: "/…/App.app/miljo/" } eller {} om mappen
// saknas; js/sound.js (envPath) laddar då Capacitor.convertFileSrc("file://" + sokvag + "kok_kyl.m4a").
@objc(MiljoPlugin)
public class MiljoPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MiljoPlugin"
    public let jsName = "Miljo"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "sokvag", returnType: CAPPluginReturnPromise),
    ]

    @objc func sokvag(_ call: CAPPluginCall) {
        guard let url = Bundle.main.resourceURL?.appendingPathComponent("miljo", isDirectory: true),
              FileManager.default.fileExists(atPath: url.path) else { call.resolve([:]); return }
        call.resolve(["sokvag": url.path.hasSuffix("/") ? url.path : url.path + "/"])
    }
}
