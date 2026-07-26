import { connectViaQR, addNote, getConnections, deleteConnection } from './connections.tools';
import { generateQRDataUrl, parseQRBadge } from './qr.service';

export class ConnectionsModule {
  public static tools = {
    connectViaQR,
    addNote,
    getConnections,
    deleteConnection,
  };
  public static qrService = {
    generateQRDataUrl,
    parseQRBadge,
  };
}
