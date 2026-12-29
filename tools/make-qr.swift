// Generates assets/wtb/buyback-qr.png (black on white, sharp edges) and checks it reads back as the same URL.
// Run from the repo root:  swift tools/make-qr.swift  [url]
import CoreImage
import AppKit

let url = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "https://soonsoontcg.com/#/wtb"
let out = "assets/wtb/buyback-qr.png"

guard let filter = CIFilter(name: "CIQRCodeGenerator") else { fatalError("no QR filter") }
filter.setValue(url.data(using: .utf8), forKey: "inputMessage")
filter.setValue("Q", forKey: "inputCorrectionLevel")   // ~25% damage tolerance, good for print and screenshots
guard let small = filter.outputImage else { fatalError("no output") }

let scale: CGFloat = 40                                  // integer scale keeps modules crisp
let big = small.transformed(by: CGAffineTransform(scaleX: scale, y: scale))
let ctx = CIContext()
guard let cg = ctx.createCGImage(big, from: big.extent) else { fatalError("render failed") }
let rep = NSBitmapImageRep(cgImage: cg)
guard let png = rep.representation(using: .png, properties: [:]) else { fatalError("png failed") }
try png.write(to: URL(fileURLWithPath: out))

// verify: decode the file we just wrote
guard let img = CIImage(contentsOf: URL(fileURLWithPath: out)),
      let det = CIDetector(ofType: CIDetectorTypeQRCode, context: ctx, options: [CIDetectorAccuracy: CIDetectorAccuracyHigh]) else { fatalError("detector failed") }
let decoded = (det.features(in: img) as? [CIQRCodeFeature])?.first?.messageString ?? "(none)"
print("wrote \(out) \(cg.width)x\(cg.height); decodes to: \(decoded)")
if decoded != url { fatalError("QR does not decode to the expected URL") }
