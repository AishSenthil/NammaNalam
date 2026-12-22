import fs from 'fs';
import path from 'path';

export default async function globalSetup() {
  const nycDir = path.resolve(process.cwd(), '.nyc_output');
  if (fs.existsSync(nycDir)) {
    fs.rmSync(nycDir, { recursive: true, force: true });
  }
  fs.mkdirSync(nycDir, { recursive: true });
}
