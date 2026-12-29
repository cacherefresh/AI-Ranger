// Validate the Firefox extension manifest. With a tag argument, also check
// that the tag equals "v" plus the manifest version.
const fs = require("fs");

const path = process.env.EXTENSION_DIR + "/manifest.json";
const tag = process.argv[2];

function fail(message) {
  console.error("::error::" + message);
  process.exit(1);
}

if (!process.env.EXTENSION_DIR) fail("EXTENSION_DIR is not set.");

let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(path, "utf8"));
} catch (error) {
  fail(path + " could not be read as JSON: " + error.message);
}

if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
  fail(path + " must contain a JSON object.");
}
if (manifest.manifest_version !== 3) {
  fail(path + " must have manifest_version 3.");
}
if (typeof manifest.name !== "string" || manifest.name.trim() === "") {
  fail(path + " must have a name.");
}
const versionPattern = /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/;
if (typeof manifest.version !== "string" || !versionPattern.test(manifest.version)) {
  fail(path + " version must be a string in the form X.Y.Z, for example 0.1.0.");
}

if (tag !== undefined) {
  if (tag !== "v" + manifest.version) {
    fail("Tag " + JSON.stringify(tag) + " does not match manifest version " + manifest.version + ".");
  }
}

console.log(path + " is valid. Version " + manifest.version + ".");
