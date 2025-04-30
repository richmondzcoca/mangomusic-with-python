const sendMessage = message => {
  if (process.platform !== 'darwin' && process.platform !== 'win32') {
    const rn_bridge = require('rn-bridge');
    rn_bridge.channel.on('message', msg => {
      rn_bridge.channel.send(msg);
    });
    rn_bridge.channel.send(message);
  } else {
    console.log({message});
  }
};

try {
  const {getContentUrl} = require('./getContentUrl');
  const {getHeaders} = require('./helper');
  const ytdl = require('@distube/ytdl-core');
  // const axios = require('axios');

  const express = require('express');

  const app = express();
  const port = 3000;

  app.use(express.static('public'));

  app.get('/', (req, res) => {
    res.send('Hello World!');
  });

  app.get('/get-url/:id', async (req, res) => {
    const videoId = req.params.id;
    const info = await ytdl.getInfo(videoId);
    return res.json(info.formats.filter(item => item.hasAudio && item.hasVideo)?.[0]?.url ?? '');
  });

  const stream = async (videoId, url, res, range) => {
    const filterFormat = format => {
      return format.container === 'mp4' && format.hasAudio && format.hasVideo;
    };

    let start,
      end = 0;

    const info = await ytdl.getInfo(videoId);
    const withAudioVideo = ytdl.chooseFormat(info.formats, {
      filter: filterFormat,
    });

    const headerParams = await getHeaders(withAudioVideo.url);
    const fileSize = headerParams['content-length'];

    let contentLength = fileSize;

    const CHUNK_SIZE = !range ? 1_000_000 : 3_000_000; // 1MB & 3MB
    start = range ? Number(range.replace(/\D/g, '')) : 0;
    end = Math.min(start + CHUNK_SIZE, contentLength - 1);
    contentLength = end - start + 1;

    const headers = {
      'Accept-Ranges': headerParams['accept-ranges'],
      'Content-Length': contentLength,
      'Content-Type': headerParams['content-type'],
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
    };

    sendMessage(JSON.stringify({headers}));

    res.writeHead(206, headers);

    ytdl(url, {
      filter: filterFormat,
      range: {start, end},
      dlChunkSize: CHUNK_SIZE,
      // eslint-disable-next-line no-bitwise
      highWaterMark: 1 << 25,
    })
      .on('end', () => {
        sendMessage('Download successfully');
      })
      .on('error', err => {
        sendMessage(`Error download ytdl: ${err}`);
        setTimeout(async () => {
          stream(videoId, url, res, range);
        }, 1000);
      })
      .pipe(res);
  };

  app.get('/stream/:id', async (req, res) => {
    const range = req.headers.range;
    sendMessage(`range: ${range}`);
    const videoId = req.params.id;
    sendMessage(`Downloading ${videoId}`);
    const url = `http://www.youtube.com/watch?v=${videoId}`;
    try {
      await stream(videoId, url, res, range);
    } catch (error) {
      if (error.statusCode !== 410) {
        sendMessage(`Error download app.get: ${JSON.stringify(error)}`);
        setTimeout(async () => {
          stream(videoId, url, res, range);
        }, 1000);
      }

      if (error.statusCode === 410) {
        sendMessage('Error statusCode 410');
      }
    }
  });

  // app.get('/newdownload/:id', async (req, res, next) => {
  //   const audioOnly = req.query.audioOnly === 'true';
  //   const videoId = req.params.id;
  //   try {
  //     const {contentLength, url} = await getContentUrl({
  //       audioOnly,
  //       videoId,
  //     });
  //     const headers = {
  //       'Content-Length': contentLength,
  //     };
  //     res.writeHead(200, headers);
  //     const axiosResponse = await axios({
  //       method: 'get',
  //       url,
  //       responseType: 'stream',
  //     });
  //     axiosResponse.data.pipe(res);
  //   } catch (error) {
  //     const errorMessage = `Error newdownload app.get: ${error}`;
  //     console.error(errorMessage);
  //     sendMessage(errorMessage);
  //     next(errorMessage);
  //   }
  // });

  app.get('/watch/:videoId', async (req, res, next) => {
    const audioOnly = req.query.audioOnly === 'true';
    const videoId = req.params.videoId;
    try {
      const data = await getContentUrl({
        audioOnly,
        videoId,
      });
      return res.json(data);
    } catch (error) {
      const errorMessage = `Error watch: ${error}`;
      console.error(errorMessage);
      sendMessage(errorMessage);
      next(errorMessage);
    }
  });

  app.get('/download/:id', async (req, res, next) => {
    const audioOnly = req.query.audioOnly === 'true';
    const hqvideo = req.query.hqvideo === 'true';
    const hqaudio = req.query.hqaudio === 'true';
    const videoId = req.params.id;
    sendMessage(`Downloading ${videoId}`);
    const url = `http://www.youtube.com/watch?v=${videoId}`;
    try {
      const filterFormat = format => {
        if (audioOnly) {
          return (
            format.container === 'mp4' && format.hasAudio && !format.hasVideo
          );
        }
        if (hqvideo) {
          return format.itag === 137;
        }
        if (hqaudio) {
          return format.itag === 140;
        }
        return format.container === 'mp4' && format.hasAudio && format.hasVideo;
      };

      const info = await ytdl.getInfo(videoId);
      const withAudioVideo = ytdl.chooseFormat(info.formats, {
        filter: filterFormat,
      });
      const headerParams = await getHeaders(withAudioVideo.url);
      const contentLength = headerParams['content-length'];
      const headers = {
        'Content-Length': contentLength,
      };
      res.writeHead(200, headers);

      ytdl(url, {
        filter: filterFormat,
      })
        .on('end', () => {
          sendMessage('Download successfully');
        })
        .on('error', err => {
          sendMessage(`Error download ytdl: ${err}`);
        })
        .pipe(res);
    } catch (error) {
      console.error(`Error download app.get: ${error}`);
      sendMessage(`Error download app.get: ${error}`);
      next(`Error download app.get: ${error}`);
    }
  });

  app.listen(port, '0.0.0.0', () => {
    const message = `Listening on port ${port}...`;
    console.info(message);
    sendMessage(message);
  });
} catch (error) {
  sendMessage(`Error main.js: ${error}`);
}
