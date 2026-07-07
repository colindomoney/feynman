// alphaXiv migrated auth off Clerk (alphaXiv/feedback#228); the bundled CLI
// still points at the retired Clerk issuer, so login callbacks never arrive.
const LEGACY_ENDPOINT_BLOCK = [
	"const CLERK_ISSUER = 'https://clerk.alphaxiv.org';",
	"const AUTH_ENDPOINT = `${CLERK_ISSUER}/oauth/authorize`;",
	"const TOKEN_ENDPOINT = `${CLERK_ISSUER}/oauth/token`;",
	"const REGISTER_ENDPOINT = `${CLERK_ISSUER}/oauth/register`;",
].join("\n");

const CURRENT_ENDPOINT_BLOCK = [
	"const CLERK_ISSUER = 'https://api.alphaxiv.org/auth';",
	"const AUTH_ENDPOINT = `${CLERK_ISSUER}/oauth2/authorize`;",
	"const TOKEN_ENDPOINT = `${CLERK_ISSUER}/oauth2/token`;",
	"const REGISTER_ENDPOINT = `${CLERK_ISSUER}/oauth2/register`;",
].join("\n");

const LEGACY_USERINFO = "const USERINFO_ENDPOINT = `${CLERK_ISSUER}/oauth/userinfo`;";
const CURRENT_USERINFO = "const USERINFO_ENDPOINT = `${CLERK_ISSUER}/oauth2/userinfo`;";

const LEGACY_SCOPES = "const SCOPES = 'profile email offline_access';";
const CURRENT_SCOPES = "const SCOPES = 'openid profile email offline_access';";

// The new server only grants what the client registered with; without
// refresh_token here, refreshAccessToken() fails once the access token expires.
const LEGACY_GRANT_TYPES = "      grant_types: ['authorization_code'],";
const CURRENT_GRANT_TYPES = "      grant_types: ['authorization_code', 'refresh_token'],";

const LEGACY_SUCCESS_HTML = "'<html><body><h2>Logged in to Alpha Hub</h2><p>You can close this tab.</p></body></html>'";
const LEGACY_ERROR_HTML = "'<html><body><h2>Login failed</h2><p>You can close this tab.</p></body></html>'";

const bodyAttr = 'style="font-family:system-ui,sans-serif;text-align:center;padding-top:20vh;background:#050a08;color:#f0f5f2"';
const logo = '<h1 style="font-family:monospace;font-size:48px;color:#34d399;margin:0">feynman</h1>';

const FEYNMAN_SUCCESS_HTML = `'<html><body ${bodyAttr}>${logo}<h2 style="color:#34d399;margin-top:16px">Logged in</h2><p style="color:#8aaa9a">You can close this tab.</p></body></html>'`;
const FEYNMAN_ERROR_HTML = `'<html><body ${bodyAttr}>${logo}<h2 style="color:#ef4444;margin-top:16px">Login failed</h2><p style="color:#8aaa9a">You can close this tab.</p></body></html>'`;

const CURRENT_OPEN_BROWSER = [
	"function openBrowser(url) {",
	"  try {",
	"    const plat = platform();",
	"    if (plat === 'darwin') execSync(`open \"${url}\"`);",
	"    else if (plat === 'linux') execSync(`xdg-open \"${url}\"`);",
	"    else if (plat === 'win32') execSync(`start \"\" \"${url}\"`);",
	"  } catch {}",
	"}",
].join("\n");

const PATCHED_OPEN_BROWSER = [
	"function openBrowser(url) {",
	"  try {",
	"    const plat = platform();",
	"    const isWsl = plat === 'linux' && (Boolean(process.env.WSL_DISTRO_NAME) || Boolean(process.env.WSL_INTEROP));",
	"    if (plat === 'darwin') execSync(`open \"${url}\"`);",
	"    else if (isWsl) {",
	"      try {",
	"        execSync(`wslview \"${url}\"`);",
	"      } catch {",
	"        execSync(`cmd.exe /c start \"\" \"${url}\"`);",
	"      }",
	"    }",
	"    else if (plat === 'linux') execSync(`xdg-open \"${url}\"`);",
	"    else if (plat === 'win32') execSync(`cmd /c start \"\" \"${url}\"`);",
	"  } catch {}",
	"}",
].join("\n");

const LEGACY_WIN_OPEN = "else if (plat === 'win32') execSync(`start \"${url}\"`);";
const FIXED_WIN_OPEN = "else if (plat === 'win32') execSync(`cmd /c start \"\" \"${url}\"`);";

const OPEN_BROWSER_LOG = "process.stderr.write('Opening browser for alphaXiv login...\\n');";
const OPEN_BROWSER_LOG_WITH_URL = "process.stderr.write(`Opening browser for alphaXiv login...\\nAuth URL: ${authUrl.toString()}\\n`);";

export function patchAlphaHubAuthSource(source) {
	let patched = source;

	if (patched.includes(LEGACY_ENDPOINT_BLOCK)) {
		patched = patched.replace(LEGACY_ENDPOINT_BLOCK, CURRENT_ENDPOINT_BLOCK);
	}
	if (patched.includes(LEGACY_USERINFO)) {
		patched = patched.replace(LEGACY_USERINFO, CURRENT_USERINFO);
	}
	if (patched.includes(LEGACY_SCOPES)) {
		patched = patched.replace(LEGACY_SCOPES, CURRENT_SCOPES);
	}
	if (patched.includes(LEGACY_GRANT_TYPES)) {
		patched = patched.replace(LEGACY_GRANT_TYPES, CURRENT_GRANT_TYPES);
	}
	if (patched.includes(LEGACY_SUCCESS_HTML)) {
		patched = patched.replace(LEGACY_SUCCESS_HTML, FEYNMAN_SUCCESS_HTML);
	}
	if (patched.includes(LEGACY_ERROR_HTML)) {
		patched = patched.replace(LEGACY_ERROR_HTML, FEYNMAN_ERROR_HTML);
	}
	if (patched.includes(CURRENT_OPEN_BROWSER)) {
		patched = patched.replace(CURRENT_OPEN_BROWSER, PATCHED_OPEN_BROWSER);
	}
	if (patched.includes(LEGACY_WIN_OPEN)) {
		patched = patched.replace(LEGACY_WIN_OPEN, FIXED_WIN_OPEN);
	}
	if (patched.includes(OPEN_BROWSER_LOG)) {
		patched = patched.replace(OPEN_BROWSER_LOG, OPEN_BROWSER_LOG_WITH_URL);
	}

	return patched;
}
