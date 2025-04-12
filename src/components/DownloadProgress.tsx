import React, {useEffect, useState} from 'react';
import {Alert, StyleSheet, Text, View} from 'react-native';
import * as Progress from 'react-native-progress';
import {useGlobalContext} from '../context/GlobalContext';

import {APP_TITLE, STORAGE_DOWNLOAD_URL} from '../hooks/useFunction';
import ReactNativeBlobUtil, {
  ReactNativeBlobUtilConfig,
} from 'react-native-blob-util';

type Props = {
  isDownloading: boolean;
  setIsDownloading: React.Dispatch<React.SetStateAction<boolean>>;
};

const DownloadProgress = ({isDownloading, setIsDownloading}: Props) => {
  const {downloadDirectory} = useGlobalContext();
  const [progress, setProgress] = useState(0);
  const [percentage, setPercentage] = useState(0);
  useEffect(() => {
    if (isDownloading) {
      const reset = () => {
        setIsDownloading(false);
        setProgress(0);
        setPercentage(0);
      };
      const config: ReactNativeBlobUtilConfig = {
        path: `${downloadDirectory.storagePath}/${APP_TITLE}/mango-music.apk`,
      };
      const fetchResult = ReactNativeBlobUtil.config(config).fetch(
        'GET',
        `${STORAGE_DOWNLOAD_URL}`,
      );
      fetchResult
        .then(async res => {
          const path = res.path();
          ReactNativeBlobUtil.android.actionViewIntent(
            path,
            'application/vnd.android.package-archive',
          );
          reset();
        })
        .catch(error => {
          console.error({error});
          Alert.alert(`Error DownloadProgress: ${error}`);
          reset();
        });

      fetchResult.progress((receive, total) => {
        const currentProgress = Number(receive) / Number(total);
        setProgress(currentProgress);
        setPercentage(Math.ceil(currentProgress * 100));
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDownloading]);

  return (
    isDownloading && (
      <View style={styles.view1}>
        <View>
          <View style={styles.view2}>
            <Text style={styles.white}>Downloading...</Text>
            <Text style={styles.white}>{percentage}%</Text>
          </View>
          <Progress.Bar progress={progress} width={null} color="white" />
        </View>
      </View>
    )
  );
};

const styles = StyleSheet.create({
  view1: {
    width: '100%',
    padding: 10,
    backgroundColor: 'black',
  },
  view2: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  white: {
    color: 'white',
  },
});

export default DownloadProgress;
