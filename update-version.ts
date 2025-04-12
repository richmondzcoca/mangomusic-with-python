import Package from './package.json' assert {type: 'json'};
import fs from 'fs';

fs.writeFile(
  './mango-music-apk/version.txt',
  Package.version,
  'utf8',
  () => null,
);
