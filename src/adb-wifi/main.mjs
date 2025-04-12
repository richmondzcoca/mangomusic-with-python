import nodeDnsSd from 'node-dns-sd';
import child_process from 'child_process';
import qrcode_terminal from 'qrcode-terminal';
import {nanoid} from 'nanoid';
import {createInterface} from 'readline';

const mDnsSd = nodeDnsSd;
const {exec} = child_process;

const qrcode = qrcode_terminal;
const name = 'ADB_WIFI_' + nanoid();
const password = nanoid();
function showQR() {
  const text = `WIFI:T:ADB;S:${name};P:${password};;`;
  qrcode.generate(text, {small: true});
}
// showQR();
function getDevice(service) {
  return {
    address: service.address,
    port: service.service.port,
  };
}
function connect({address, port}) {
  exec(`adb pair ${address}:${port} ${password}`, (error, stdout, stderr) => {
    if (error) {
      console.error(`error: ${error.message}`);
      return;
    }
    if (stderr) {
      console.error(`stderr: ${stderr}`);
      return;
    }
    console.info(`stdout: ${stdout}`);
    connectToPhone(address);
  });
}
function connectToPhone(address) {
  const readline = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  readline.question('Input port number:\n> ', port => {
    exec(`adb connect ${address}:${port}`, (error, stdout, stderr) => {
      if (error) {
        console.error(`error: ${error.message}`);
        return;
      }
      if (stderr) {
        console.error(`stderr: ${stderr}`);
        return;
      }
      console.info(`stdout: ${stdout}`);
    });
    readline.close();
  });
}
async function startDiscover() {
  const device_list = await mDnsSd.discover({
    name: '_adb-tls-pairing._tcp.local',
  });
  if (device_list.length === 0) {
    return await startDiscover();
  }
  const item = getDevice(device_list[0]);
  connect(item);
}
function main() {
  console.info(
    '[Developer options]->[Wireless debugging]->[Pair device with QR code]',
  );
  showQR();
  startDiscover();
}
main();
