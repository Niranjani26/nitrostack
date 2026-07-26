import { dbService, ConnectionRecord, UserProfile } from '../db/db.service';
import { parseQRBadge } from './qr.service';

export interface ConnectViaQRParams {
  scannerUserId: string;
  scannedQrCodeId: string;
  note?: string;
}

/**
 * Tool: connectViaQR
 * Description: Confirms a real-world in-person connection when two attendees scan each other's QR badge.
 */
export async function connectViaQR(params: ConnectViaQRParams): Promise<{
  connection: ConnectionRecord;
  scanner: UserProfile;
  scannedUser: UserProfile;
  message: string;
}> {
  const { scannerUserId, scannedQrCodeId, note = '' } = params;

  const scanner = await dbService.getUserById(scannerUserId);
  if (!scanner) throw new Error(`Scanner user with ID ${scannerUserId} not found.`);

  const { qrCodeId } = parseQRBadge(scannedQrCodeId);
  const scannedUser = await dbService.getUserByQR(qrCodeId);

  if (!scannedUser) {
    throw new Error(`No attendee found with QR Code Badge ID: ${scannedQrCodeId}`);
  }

  if (scanner.id === scannedUser.id) {
    throw new Error(`You cannot scan your own QR badge to connect.`);
  }

  const connection = await dbService.createConnection(scanner.id, scannedUser.id, note);

  return {
    connection,
    scanner,
    scannedUser,
    message: `🎉 Real-world connection logged between ${scanner.name} and ${scannedUser.name}!`,
  };
}

export interface AddNoteParams {
  connectionId: string;
  note: string;
}

/**
 * Tool: addNote
 * Description: Appends or updates conversation notes for a logged attendee connection.
 */
export async function addNote(params: AddNoteParams): Promise<{ connection: ConnectionRecord; message: string }> {
  const { connectionId, note } = params;

  const updatedConn = await dbService.updateConnectionNote(connectionId, note);
  if (!updatedConn) {
    throw new Error(`Connection with ID ${connectionId} not found.`);
  }

  return {
    connection: updatedConn,
    message: `📝 Note updated successfully for connection ${connectionId}.`,
  };
}

/**
 * Tool: getConnections
 * Description: Lists all logged real-world connections for a given user.
 */
export async function getConnections(userId: string): Promise<ConnectionRecord[]> {
  return await dbService.getConnectionsForUser(userId);
}

/**
 * Tool: deleteConnection
 * Description: Deletes a connection record between attendees.
 */
export async function deleteConnection(connectionId: string): Promise<{ success: boolean; message: string }> {
  const deleted = await dbService.deleteConnection(connectionId);
  return {
    success: deleted,
    message: deleted ? `Connection ${connectionId} deleted successfully.` : `Connection not found.`,
  };
}
