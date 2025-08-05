import { Project, SyntaxKind } from "ts-morph";
import * as fs from "fs";
import * as path from "path";

// Directories to scan for section components
const SECTION_DIRS = [
  "src/builder/themes",
  "src/builder/components"
];
const OUTPUT_FILE = "src/builder/sectionProps.json";

const project = new Project({
  tsConfigFilePath: "tsconfig.json",
});

const sectionProps = {};

function extractPropsFromFile(filePath) {
  const sourceFile = project.addSourceFileAtPathIfExists(filePath);
  if (!sourceFile) return;

  // Find the main exported function (assume default export)
  const defaultExport = sourceFile.getDefaultExportSymbol();
  if (!defaultExport) return;

  const declaration = defaultExport.getDeclarations()[0];
  if (!declaration) return;

  // Find the props parameter and its type
  let propsType;
  if (
    declaration.getKind() === SyntaxKind.FunctionDeclaration ||
    declaration.getKind() === SyntaxKind.FunctionExpression ||
    declaration.getKind() === SyntaxKind.ArrowFunction
  ) {
    const params = declaration.getParameters?.();
    if (params && params.length > 0) {
      propsType = params[0].getType();
    }
  }

  if (!propsType) return;

  // Use relative path from project root, remove leading 'src/' if present
  const sectionName = path.relative(process.cwd(), filePath).replace(/^src[\\/]/, "");

  // Get all properties and their types
const props = {};
  for (const prop of propsType.getProperties()) {
    const name = prop.getName();
    const type = prop.getTypeAtLocation(declaration).getText();
    props[name] = type;
  }

  sectionProps[sectionName] = props;
}

// Recursively find all .tsx files in the given directory
function walk(dir) {
  for (const entry of fs.readdirSync(dir)) {
    const fullPath = path.join(dir, entry);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith(".tsx")) {
      extractPropsFromFile(fullPath);
    }
  }
}

// Walk all section directories
for (const dir of SECTION_DIRS) {
  walk(dir);
}

// Write to JSON
fs.writeFileSync(OUTPUT_FILE, JSON.stringify(sectionProps, null, 2));
console.log(`Section props extracted to ${OUTPUT_FILE}`);