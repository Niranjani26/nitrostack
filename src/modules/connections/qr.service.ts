import QRCode from 'qrcode';

export async function generateQRDataUrl(textOrId: string): Promise<string> {
  try {
    const dataUrl = await QRCode.toDataURL(textOrId, {
      margin: 2,
      width: 300,
      color: {
        dark: '#6366F1', // Indigo glow accent
        light: '#0F172A', // Dark Slate background
      },
    });
    return dataUrl;
  } catch (err) {
    console.error('[QRService] Failed to generate QR Code:', err);
    // Fallback placeholder SVG
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="%230F172A"/><text x="50%" y="50%" fill="%236366F1" font-size="14" text-anchor="middle">QR: ${encodeURIComponent(textOrId)}</text></svg>`;
  }
}

export function parseQRBadge(qrString: string): { qrCodeId: string; timestamp: number } {
  // Accepts raw QR string, JSON string, or badge ID
  try {
    if (qrString.startsWith('{')) {
      const parsed = JSON.parse(qrString);
      return {
        qrCodeId: parsed.qrCodeId || parsed.id,
        timestamp: parsed.timestamp || Date.now(),
      };
    }
  } catch (e) {
    // String badge ID
  }
  return {
    qrCodeId: qrString,
    timestamp: Date.now(),
  };
}
