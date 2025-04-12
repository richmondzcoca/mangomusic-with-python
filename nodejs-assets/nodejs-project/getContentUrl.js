module.exports = {
  getContentUrl: async ({audioOnly, videoId}) => {
    try {
      const body = {
        context: {
          client: {
            clientName: 'ANDROID_VR',
            clientVersion: '1.57.29',
            deviceMake: 'Oculus',
            deviceModel: 'Quest 3',
            androidSdkVersion: 32,
            userAgent:
              'com.google.android.apps.youtube.vr.oculus/1.57.29 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip',
            osName: 'Android',
            osVersion: '12L',
          },
        },
        videoId,
      };

      const response = await fetch(
        'https://www.youtube.com/youtubei/v1/player?prettyPrint=false',
        {method: 'POST', body: JSON.stringify(body)},
      );
      const data = await response.json();

      const filterFormat = formatData => {
        if (audioOnly) {
          const {url, contentLength} =
            formatData.streamingData?.adaptiveFormats?.find(
              item =>
                item.audioQuality === 'AUDIO_QUALITY_MEDIUM' &&
                item.mimeType.includes('mp4'),
            ) || {};
          return {
            url,
            contentLength,
          };
        }
        const {url, contentLength} = data.streamingData?.formats?.[0] || {};
        return {
          url,
          contentLength,
        };
      };
      return {
        ...filterFormat(data),
      };
    } catch (error) {
      const errorMessage = `Error getContent: ${error}`;
      throw new Error(errorMessage);
    }
  },
};
