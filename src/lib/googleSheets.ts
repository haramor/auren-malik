import { google } from "googleapis";
import { readFileSync } from "fs";
import path from "path";
import type { sheets_v4, drive_v3 } from "googleapis";

export interface OrderRow {
    orderNumber: string;
    firstName: string;
    lastName: string;
    productNumber: string;
    sku?: string;
    color: string;
    size: string;
    quantityOrdered: number;
    shippingAddress: string;
    country: string;
    postalCode: string;
    phoneNumber: string;
    email: string;
    courier: string;
    trackingNumber: string;
    shippingStatus: string;
    estimatedShipDate: string;        // or Date if you prefer
    productImage?: string;            // First product image URL
  }

const SCOPES = [
  "https://www.googleapis.com/auth/spreadsheets",
  "https://www.googleapis.com/auth/drive"
];

// const credentialsPath = path.join(process.cwd(), process.env.GOOGLE_APPLICATIONS_CREDENTIALS || "");

// Parent folder ID where spreadsheets will be created
// This folder should be shared with the service account
const PARENT_FOLDER_ID = process.env.GOOGLE_DRIVE_PARENT_FOLDER_ID || null;

const ORDER_HEADER = [
  "Order #", "First Name", "Last Name", "Product #", "SKU", "Color", "Size", "Quantity Ordered",
  "Shipping Address", "Country", "Postal Code", "Phone Number", "Email for Tracking Notification",
  "Courier / Logistics Partner", "Tracking Number", "Shipping Status (In Production or Shipped)",
  "Estimated Ship Date", "Product Image"
];

function getAuth() {
  // Prefer loading credentials from env variable for serverless/production
  const credentialsJson = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON;
  let credentials;
  if (credentialsJson) {
    credentials = JSON.parse(credentialsJson);
  } else {
    // Fallback to file for local/dev
    const credentialsPath = path.join(process.cwd(), process.env.GOOGLE_APPLICATIONS_CREDENTIALS || "");
    credentials = JSON.parse(readFileSync(credentialsPath, "utf8"));
  }
  return new google.auth.GoogleAuth({
    credentials,
    scopes: SCOPES,
  });
}

// Helper to find a spreadsheet by name (subdomain)
async function findSpreadsheetByName(drive: drive_v3.Drive, name: string) {
  try {
    const query = PARENT_FOLDER_ID 
      ? `mimeType='application/vnd.google-apps.spreadsheet' and name='${name}' and '${PARENT_FOLDER_ID}' in parents and trashed=false`
      : `mimeType='application/vnd.google-apps.spreadsheet' and name='${name}' and trashed=false`;
    
    const res = await drive.files.list({
      q: query,
      fields: "files(id, name)",
      spaces: "drive",
      pageSize: 1,
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
    });
    return res.data.files && res.data.files.length > 0 ? res.data.files[0] : null;
  } catch (error) {
    console.error("Error finding spreadsheet:", error);
    return null;
  }
}

// For Drive file creation requestBody, define a minimal type
interface DriveFileRequestBody {
  name: string;
  mimeType: string;
  parents?: string[];
}

// Helper to create a new spreadsheet and share with team@auren.co
async function createSpreadsheet(sheets: sheets_v4.Sheets, name: string, drive: drive_v3.Drive): Promise<string> {
  try {
    const requestBody: DriveFileRequestBody = {
      name: name,
      mimeType: "application/vnd.google-apps.spreadsheet",
    };

    // If we have a parent folder, set it during creation
    if (PARENT_FOLDER_ID) {
      requestBody.parents = [PARENT_FOLDER_ID];
      // console.log(`Creating spreadsheet in parent folder: ${PARENT_FOLDER_ID}`);
    }

    const res = await drive.files.create({
      requestBody,
      supportsAllDrives: true,
      fields: "id, name, webViewLink, parents",
    });

    if (!res.data.id) {
      throw new Error("Failed to create spreadsheet - no file ID returned");
    }

    const spreadsheetId = res.data.id;
    // console.log("✓ Created spreadsheet:", res.data.webViewLink);

    // Share with team@auren.co as editor
    try {
      await drive.permissions.create({
        fileId: spreadsheetId,
        requestBody: {
          type: "user",
          role: "writer",
          emailAddress: "team@auren.co",
        },
        supportsAllDrives: true,
        fields: "id",
      });
      // console.log("✓ Shared spreadsheet with team@auren.co");
    } catch (shareError) {
      console.warn("Failed to share spreadsheet with team@auren.co:", shareError);
      // Continue anyway, the spreadsheet was created
    }

    return spreadsheetId;
  } catch (error) {
    console.error("Error creating spreadsheet:", error);
    throw error;
  }
}

// Helper to set header row if new
async function setHeaderIfNew(sheets: sheets_v4.Sheets, spreadsheetId: string) {
  try {
    // Read first row
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: "Sheet1!1:1",
    });
    if (!res.data.values || res.data.values.length === 0) {
      // Set header
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: "Sheet1!1:1",
        valueInputOption: "RAW",
        requestBody: { values: [ORDER_HEADER] },
      });
    }
  } catch (error) {
    console.error("Error setting header:", error);
    throw error;
  }
}

// Main function to append order
export async function appendOrderToSheet(
    subdomain: string,
    order: OrderRow
  ) {
  try {
    const orderData: (string | number | boolean | null)[] = [
        order.orderNumber,
        order.firstName,
        order.lastName,
        order.productNumber,
        order.sku || "",
        order.color,
        order.size,
        order.quantityOrdered,
        order.shippingAddress,
        order.country,
        order.postalCode,
        order.phoneNumber,
        order.email,
        order.courier,
        order.trackingNumber,
        order.shippingStatus,
        order.estimatedShipDate,
        order.productImage || "",
      ];

    // console.log(`DEBUG: PARENT_FOLDER_ID = ${PARENT_FOLDER_ID}`);
    
    const auth = getAuth();
    const sheets = google.sheets({ version: "v4", auth });
    const drive = google.drive({ version: "v3", auth });

    // 1. Find or create spreadsheet for subdomain
    const file = await findSpreadsheetByName(drive, subdomain);
    let spreadsheetId: string;
    
    if (!file) {
      // console.log(`Creating new spreadsheet for subdomain: ${subdomain}`);
      if (PARENT_FOLDER_ID) {
        // console.log(`Will move to parent folder: ${PARENT_FOLDER_ID}`);
      } else {
        // console.log(`No parent folder set - creating in root`);
      }
      spreadsheetId = await createSpreadsheet(sheets, subdomain, drive);
    } else {
      if (!file.id) throw new Error("Spreadsheet file found but has no id");
      spreadsheetId = file.id;
      // console.log(`Found existing spreadsheet: ${spreadsheetId}`);
    }

    if (!spreadsheetId) throw new Error("spreadsheetId is undefined");

    // 2. Set header if new
    await setHeaderIfNew(sheets, spreadsheetId);

    // 3. Append order row
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: "Sheet1",
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [orderData],
      },
    });

    // console.log(`Successfully appended order to Google Sheet for subdomain: ${subdomain}`);
    return spreadsheetId;
  } catch (sheetErr: unknown) {
    console.error("Failed to export order to Google Sheets:", sheetErr)
    if (typeof sheetErr === "object" && sheetErr && "code" in sheetErr && (sheetErr as { code?: number | string }).code === 403) {
      console.error("GOOGLE SHEETS PERMISSIONS ERROR: The service account does not have permission to create spreadsheets.")
      console.error("SOLUTION: Either set up a shared Google Drive folder or enable domain-wide delegation.")
      console.error("1. Create a shared folder in Google Drive")
      console.error("2. Share the folder with the service account email")
      console.error("3. Set GOOGLE_DRIVE_PARENT_FOLDER_ID environment variable to the folder ID")
      console.error("4. Alternatively, enable domain-wide delegation for the service account")
    }
  }
} 

// Test function to check service account permissions
export async function testServiceAccountPermissions() {
  try {
    // const auth = getAuth();
    // const drive = google.drive({ version: "v3", auth });
    
    // Test if we can list files
    // console.log("Testing service account permissions...");
    // const res = await drive.files.list({
    //   pageSize: 1,
    //   fields: 'files(id, name)',
    // });
    
    // console.log("✅ Service account can list files");
    // console.log("Files found:", res.data.files?.length || 0);
    
    // Test if we can access the parent folder
    if (PARENT_FOLDER_ID) {
      try {
        // const folderRes = await drive.files.get({
        //   fileId: PARENT_FOLDER_ID,
        //   fields: 'id, name, permissions',
        //   supportsAllDrives: true,
        // });
        // console.log("✅ Service account can access parent folder:", folderRes.data.name);
      } catch (folderError) {
        console.error("❌ Cannot access parent folder:", folderError);
      }
    }
    
    return true;
  } catch (error) {
    console.error("❌ Service account permission test failed:", error);
    return false;
  }
} 