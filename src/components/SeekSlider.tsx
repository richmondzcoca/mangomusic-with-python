import Slider from '@react-native-community/slider';
import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useGlobalContext} from '../context/GlobalContext';
import convertSecondsToTime from '../helper/convertSecondsToTime';
import MusicControl from 'react-native-music-control';
import {TimeUpdateEventPayload} from 'expo-video';

const SeekSlider = () => {
  const {player, videoPlayer, isPlayerFullScreen, getDuration} =
    useGlobalContext();
  const [elapse, setElapse] = useState(0);

  const duration = useMemo(
    () => getDuration?.(player?.item?.snippet?.length),
    [getDuration, player?.item?.snippet?.length],
  );

  const timeUpdate = useCallback((payload: TimeUpdateEventPayload) => {
    setElapse(payload.currentTime);
  }, []);

  useEffect(() => {
    if (player?.item?.isPlaying && isPlayerFullScreen) {
      videoPlayer.addListener('timeUpdate', timeUpdate);
    } else {
      videoPlayer.removeListener('timeUpdate', timeUpdate);
    }

    return () => {
      videoPlayer.removeListener('timeUpdate', timeUpdate);
    };
  }, [isPlayerFullScreen, player, timeUpdate, videoPlayer]);

  const handleSlidingComplete = useCallback(
    (value: number) => {
      videoPlayer.currentTime = value;
      MusicControl.updatePlayback({
        elapsedTime: videoPlayer.currentTime,
      });
      videoPlayer.addListener('timeUpdate', timeUpdate);
    },
    [timeUpdate, videoPlayer],
  );

  const handleSlidingStart = useCallback(() => {
    videoPlayer.removeListener('timeUpdate', timeUpdate);
  }, [timeUpdate, videoPlayer]);

  const memoizeSlider = useMemo(
    () => (
      <Slider
        style={styles.slider}
        value={elapse}
        minimumValue={0}
        maximumValue={duration}
        minimumTrackTintColor="#C5EBAA"
        maximumTrackTintColor="white"
        thumbTintColor="#A5DD9B"
        onSlidingComplete={handleSlidingComplete}
        onSlidingStart={handleSlidingStart}
      />
    ),
    [duration, elapse, handleSlidingComplete, handleSlidingStart],
  );

  return (
    <View style={styles.container1}>
      <Text style={styles.textWhite}>{convertSecondsToTime(elapse)}</Text>
      {memoizeSlider}
      <Text style={styles.textWhite}>
        {convertSecondsToTime(duration ?? 0)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container1: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginBottom: 50,
  },
  textWhite: {
    color: 'white',
  },
  slider: {
    backgroundColor: 'transparent',
    flex: 1,
    height: 20,
  },
});

export default SeekSlider;
