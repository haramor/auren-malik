import dotenv from "dotenv";
import { google } from "googleapis";
import { readFileSync } from "fs";
import path from "path";
dotenv.config();

// Set your parent folder ID here or use process.env
const FOLDER_ID = process.env.GOOGLE_DRIVE_PARENT_FOLDER_ID || "1ZQsva1TZ1pvcbobKM7GnKFX9J82gpmmY";

const credentialsPath = path.join(process.cwd(), process.env.GOOGLE_APPLICATIONS_CREDENTIALS || "");
const credentials = JSON.parse(readFileSync(credentialsPath, "utf8"));
console.log("Service account email:", credentials.client_email);

function getAuth() {
  return new google.auth.GoogleAuth({
    credentials,
    scopes: [
      "https://www.googleapis.com/auth/drive",
      "https://www.googleapis.com/auth/spreadsheets"
    ],
  });
}

async function listAccessibleFiles() {
  const auth = getAuth();
  const drive = google.drive({ version: "v3", auth });
  try {
    const res = await drive.files.list({
      pageSize: 100,
      fields: "files(id, name, mimeType, parents)",
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
      corpora: "allDrives",
    });
    console.log("\nFiles and folders accessible to the service account:");
    res.data.files.forEach(file => {
      console.log(`${file.name} (${file.id}) [${file.mimeType}]`);
    });
  } catch (err) {
    console.error("Error listing accessible files:", err.message);
  }
}

async function main() {
  try {
    const auth = getAuth();
    const drive = google.drive({ version: "v3", auth });

    const res = await drive.files.get({
      fileId: FOLDER_ID,
      fields: 'id, name',
      supportsAllDrives: true,
    });
    console.log("Folder found:", res.data.name, "(ID:", res.data.id, ")");
  } catch (err) {
    console.error("Error fetching folder:", err.message);
  }
  // List all accessible files/folders
  await listAccessibleFiles();
}

main();
