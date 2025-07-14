import "dotenv/config";
import { google } from "googleapis";

/**
 * Returns an authenticated client using the service account credentials
 * and the Drive & Sheets scopes we need.
 */
async function getAuthClient() {
  return google.auth.getClient({
    scopes: [
      "https://www.googleapis.com/auth/drive",
      "https://www.googleapis.com/auth/spreadsheets",
    ],
  });
}

/**
 * Attempts to write a value to a spreadsheet that has already been
 * shared with the service account. Use this to confirm that the account
 * truly has edit access to an existing file.
 *
 * Required env var:
 *   SHARED_SPREADSHEET_ID – the ID of a Google Sheet where the service
 *   account is an **Editor**.
 */
export async function testUpdateSharedSheet() {
  console.log("\n--- Running Test: Update Shared Sheet ---");
  const auth = await getAuthClient();
  const sheets = google.sheets({ version: "v4", auth });

  const spreadsheetId = "1lWxmVg60AUjLiS37-1GrQ23PNJuRx9D4A8Pp7SBhwbk";
  if (!spreadsheetId) {
    console.error("SHARED_SPREADSHEET_ID is not set in environment.");
    return;
  }

  try {
    // 1. Prepare a tiny write – put a timestamp into A1 of the first tab
    const range = "Sheet1!A1"; // adjust if your first sheet has a different name
    const resource = {
      values: [[`Updated by service account at ${new Date().toISOString()}`]],
    };

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range,
      valueInputOption: "RAW",
      requestBody: resource,
    });

    console.log(`✓ Successfully wrote to ${range} in spreadsheet ${spreadsheetId}`);
  } catch (error) {
    console.error("FAILED: Unable to update spreadsheet");
    console.error("Error:", error.message);
    if (error.code === 403) {
      console.error("Service account lacks edit permission on the spreadsheet.");
      console.error(
        "Solution: Share the sheet with orderupdates@groovy-sentry-464617-m9.iam.gserviceaccount.com as Editor"
      );
    }
  }
  console.log("--- End Test: Update Shared Sheet ---\n");
}

/**
 * Entry point when running this script directly (e.g. with `npx tsx`).
 */
async function run() {
  await testUpdateSharedSheet();
}
/**
 * Creates a brand-new spreadsheet directly in the Shared Drive folder,
 * then writes “Hello” into A1 to verify both Drive and Sheets access.
 */
export async function testCreateInSharedDrive() {
    console.log("\n--- Running Test: Create in Shared Drive ---");
    const auth = await getAuthClient();
    const drive  = google.drive({ version: "v3", auth });
    const sheets = google.sheets({ version: "v4", auth });
  
    const folderId = "1RsVoKmoDKsyg8H8s1dyc9He0_45wslya";
    if (!folderId) {
      console.error("SHARED_DRIVE_FOLDER_ID is not set in environment.");
      return;
    }
  
    try {
      // 1. Create the spreadsheet *inside* the Shared Drive folder
      const createRes = await drive.files.create({
        requestBody: {
          name: "Shared-Drive Test " + Date.now(),
          mimeType: "application/vnd.google-apps.spreadsheet",
          parents: [folderId],
        },
        supportsAllDrives: true,
        fields: "id, name, webViewLink, parents",
      });
  
      const { id: spreadsheetId, webViewLink } = createRes.data;
      console.log("✓ Created spreadsheet:", webViewLink);
  
      // 2. Write something simple so the Sheets API is exercised too
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: "Sheet1!A1",
        valueInputOption: "RAW",
        requestBody: { values: [["Hello from service account"]] },
      });
      console.log("✓ Wrote to Sheet1!A1");
  
      // 3. Optional clean-up (comment out if you want to keep the file)
      // await drive.files.delete({ fileId: spreadsheetId, supportsAllDrives: true });
      // console.log("✓ Deleted test spreadsheet");
  
    } catch (error) {
      console.error("FAILED:", error.message);
      if (error.code === 403) {
        console.error("The service account still lacks access to the Shared Drive or folder.");
      }
    }
    console.log("--- End Test: Create in Shared Drive ---\n");
  }

// eslint-disable-next-line @typescript-eslint/no-floating-promises
await testCreateInSharedDrive();
run().catch(console.error);


// 1RsVoKmoDKsyg8H8s1dyc9He0_45wslya