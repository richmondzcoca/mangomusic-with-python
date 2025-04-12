const urlLib = require('url');
const https = require('https');

module.exports = {
  getHeaders: url =>
    new Promise(resolve => {
      const parsed = urlLib.parse(url);
      parsed.method = 'HEAD';
      https
        .request(parsed, res => {
          resolve(res.headers);
        })
        .end();
    }),
};
