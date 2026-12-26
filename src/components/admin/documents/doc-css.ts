/**
 * Gaya kertas A4 Dokumen Klinik. Satu sumber untuk pratonton, cetakan dan PDF.
 * Semua kelas berawalan .fd- supaya tidak dipengaruhi gaya laman (termasuk mod gelap).
 */
export const DOC_CSS = `
.fd-page{position:relative;width:210mm;height:297mm;background:#fff;color:#111;overflow:hidden;box-sizing:border-box;
  font-family:Arial,Helvetica,"Liberation Sans","Nimbus Sans",Roboto,sans-serif;-webkit-font-smoothing:antialiased;--fs:1;text-align:left}
.fd-page *{box-sizing:border-box;margin:0;padding:0;color:inherit;font-family:inherit;letter-spacing:normal}
.fd-band{position:absolute;right:0;top:9mm;width:72mm;height:8mm;display:block}
.fd-foot{position:absolute;left:0;right:0;bottom:0;width:210mm;height:19mm;display:block}
.fd-inner{position:absolute;left:17mm;right:17mm;top:8mm;bottom:21mm;display:flex;flex-direction:column;
  font-size:calc(10.5pt * var(--fs));line-height:1.42}
.fd-lh{display:flex;align-items:center;gap:3.5mm;padding-bottom:2.6mm;margin-bottom:4mm;border-bottom:0.5mm solid #F29220;flex:none}
.fd-logo{height:17mm;width:auto;max-width:none;display:block;flex:none}
.fd-lhi{max-width:73mm;font-size:8pt;line-height:1.35;color:#333}
.fd-lhi b{display:block;font-size:9pt;color:#4d4d4f;letter-spacing:.01em;margin-bottom:.4mm;white-space:nowrap}
.fd-ttl{text-align:center;font-weight:700;font-size:calc(12.5pt * var(--fs));margin:.5mm 0 3.8mm;letter-spacing:.02em}
.fd-ttl span{border-bottom:0.35mm solid #111;padding-bottom:.4mm}
.fd-ttl.fd-navy{color:#1F3864}
.fd-ttl.fd-navy span{border-bottom:none}
.fd-p{margin:0 0 2.4mm}
.fd-v{font-weight:700;white-space:pre-wrap;word-break:break-word}
.fd-up{text-transform:uppercase}
.fd-b{display:inline-block;border-bottom:0.25mm dotted #666;height:1.05em;vertical-align:baseline}
.fd-kv{display:grid;grid-template-columns:var(--lw,44mm) 4mm 1fr;row-gap:1.5mm;align-items:baseline;margin-bottom:2.4mm}
.fd-kv > .fd-k{font-weight:700}
.fd-kv.fd-plain > .fd-k{font-weight:400}
.fd-two{display:grid;grid-template-columns:1fr 1fr;column-gap:6mm;row-gap:1.6mm}
.fd-sec{background:#1F3864;color:#fff;font-weight:700;font-size:calc(8.8pt * var(--fs));padding:.9mm 2.4mm;margin:3mm 0 2mm;letter-spacing:.03em}
.fd-h{font-weight:700;margin:2.8mm 0 1.4mm}
.fd-h.fd-u span{border-bottom:0.3mm solid #111}
.fd-roman{display:grid;grid-template-columns:10mm 1fr;font-weight:700;margin:3mm 0 1.6mm}
.fd-tbl{width:100%;border-collapse:collapse;margin:1mm 0 2.6mm}
.fd-tbl td,.fd-tbl th{border:0.3mm solid #222;padding:1.2mm 2mm;vertical-align:middle;text-align:left;font-weight:400}
.fd-tbl th{font-weight:700;background:#f1f3f7}
.fd-tbl .fd-c{text-align:center}
.fd-tbl .fd-num{width:9mm;text-align:center}
.fd-tbl .fd-tick{width:16mm;text-align:center}
.fd-rule{border-top:0.3mm solid #333;margin:2.6mm 0}
.fd-cb{display:inline-block;width:3.3mm;height:3.3mm;border:0.3mm solid #222;vertical-align:-0.45mm;margin-right:1mm;position:relative;background:#fff}
.fd-cb .fd-tk{position:absolute;left:-0.2mm;top:-0.9mm;width:3.9mm;height:3.9mm;display:block;max-width:none}
.fd-tk{display:inline-block;vertical-align:middle;max-width:none}
.fd-opt{display:inline-block;margin-right:3.5mm;white-space:nowrap}
.fd-pos{color:#b00020}
.fd-grow{flex:1 1 auto;min-height:2mm}
.fd-sign{flex:none;display:flex;justify-content:space-between;align-items:flex-end;gap:8mm;margin-top:3mm}
.fd-sigbox{flex:1 1 auto;min-width:0}
.fd-sigimg{height:15mm;width:auto;max-width:65mm;display:block;margin-bottom:.6mm}
.fd-sigline{border-top:0.3mm solid #111;display:inline-block;min-width:68mm;max-width:118mm;margin-top:15mm;padding-top:1mm}
.fd-sigimg + .fd-sigline{margin-top:0}
.fd-band,.fd-foot,.fd-logo{max-width:none}
.fd-stamp{width:46mm;height:26mm;border:0.3mm dashed #888;color:#777;font-size:7.5pt;display:flex;align-items:center;justify-content:center;text-align:center}
.fd-stamps{display:grid;grid-template-columns:1fr 1fr;border:0.3mm solid #1F3864;margin-top:2.5mm;flex:none}
.fd-stamps > div{height:27mm;padding:1mm;font-size:7.5pt;font-weight:700;color:#1F3864;text-align:center}
.fd-stamps > div + div{border-left:0.3mm solid #1F3864}
.fd-note{font-size:calc(7.4pt * var(--fs));color:#555;font-style:italic;margin-top:1.6mm;flex:none}
.fd-small{font-size:calc(9pt * var(--fs))}
.fd-right{text-align:right}
.fd-center{text-align:center}
.fd-mb0{margin-bottom:0}
.fd-en{font-style:italic;color:#555;font-size:.82em;font-weight:400}
.fd-sec .fd-en{color:#dbe3f1}
.fd-sec.fd-k{background:none;color:#111;border-bottom:0.35mm solid #111;padding:0 0 .7mm 0}
`;
