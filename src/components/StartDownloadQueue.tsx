import {useRoute} from '@react-navigation/native';
import React, {useMemo} from 'react';
import {Button, View} from 'react-native';
import {useGlobalContext} from '../context/GlobalContext';

const StartDownloadQueue = () => {
  const {
    downloadQueueData,
    refDownloadItem,
    startDownloadQueue,
    abortDownload,
  } = useGlobalContext() || {};
  const route = useRoute();
  const isDownloading = useMemo(
    () => downloadQueueData?.find(item => item.isDownloading)?.isDownloading,
    [downloadQueueData],
  );
  const stopDwonload = () => {
    abortDownload?.(refDownloadItem?.current || {});
  };
  return (
    <>
      {route.name === 'DownloadQueue' && Boolean(downloadQueueData?.length) && (
        <View>
          <Button
            color="#698474"
            title={!isDownloading ? 'Start download' : 'Stop download'}
            onPress={!isDownloading ? startDownloadQueue : stopDwonload}
          />
        </View>
      )}
    </>
  );
};

export default StartDownloadQueue;
