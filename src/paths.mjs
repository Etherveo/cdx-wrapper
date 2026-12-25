import os from 'node:os';
import path from 'node:path';

export function getPaths({ env = process.env, home = os.homedir() } = {}) {
  const root = path.resolve(env.CDX_ROOT || path.join(home, '.cdx'));
  if (root === path.parse(root).root || root === path.resolve(home)) {
    throw new Error('CDX_ROOT harus folder khusus cdx, bukan home atau root filesystem.');
  }
  return Object.freeze({ root, userHome: path.resolve(home), app: path.join(root, 'app'),
    bin: path.join(root, 'bin'), home: path.join(root, 'home'), accounts: path.join(root, 'accounts'),
    active: path.join(root, 'active-account'), pathAccounts: path.join(root, 'path-accounts.json'),
    state: path.join(root, 'state.json'),
    config: path.join(root, 'home', 'config.toml') });
}

export function normalizePinPath(folder, platform = process.platform) {
  const windows = platform === 'win32';
  const paths = windows ? path.win32 : path.posix;
  // Di Windows, \folder tanpa drive bergantung pada drive proses yang membacanya.
  if (!paths.isAbsolute(folder) || folder.includes('\0') || (windows && paths.parse(folder).root.length === 1)) {
    throw new Error('Pin memerlukan path absolut.');
  }
  const absolute = paths.resolve(folder);
  return windows ? absolute.toLowerCase() : absolute;
}

export function findPinnedAccount(pins, cwd, platform = process.platform) {
  const paths = platform === 'win32' ? path.win32 : path.posix;
  let folder = normalizePinPath(cwd, platform);
  // Naik per komponen agar /proyek tidak pernah cocok dengan /proyek-lain.
  for (;;) {
    if (pins.has(folder)) return pins.get(folder);
    const parent = paths.dirname(folder);
    if (parent === folder) return null;
    folder = parent;
  }
}
