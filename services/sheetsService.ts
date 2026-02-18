
import { Task } from "../types";

export interface SyncPayload {
  tasks: Task[];
  emailEnabled: boolean;
  targetEmail: string;
}

export async function syncToGoogleSheets(url: string, payload: SyncPayload): Promise<boolean> {
  if (!url || !url.trim()) {
    return false;
  }

  // Basic validation for Google Script URL
  if (!url.includes('script.google.com')) {
    console.error("Invalid Google Apps Script URL structure");
    return false;
  }

  try {
    // We use 'no-cors' because Google Apps Script redirects (302) are not handled 
    // cleanly by standard fetch in the browser without it. 
    // This will always show a 'success' (opaque) result but the data still reaches the script.
    const response = await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      cache: 'no-cache',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    
    // In no-cors mode, type is 'opaque', and status is 0. 
    // If it didn't throw an exception, it likely succeeded.
    return true;
  } catch (error) {
    console.error("Google Sheets Sync Error:", error);
    return false;
  }
}
