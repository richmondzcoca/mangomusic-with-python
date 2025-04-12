import React, {useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import {useGlobalContext} from '../context/GlobalContext';
import MusicControl from 'react-native-music-control';
import PlayerControls from '../components/PlayerControls';
import Title from '../components/Title';
import {VideoView} from 'expo-video';

export const STREAM_URL = 'http://localhost:3000/stream/';

const PlayScreen = () => {
  const {
    isPlayerFullScreen,
    player,
    poster,
    isBuffering,
    videoPlayer,
    isFullScreen,
    isLoading,
    getMetaData,
    setPoster,
    getInfoUrl,
  } = useGlobalContext();

  const item = useMemo(() => player?.item, [player?.item]);
  const [showControls, setShowControls] = useState(false);

  const metaData = useMemo(() => {
    const currentMusic = player?.item;

    if (!currentMusic) {
      return;
    }

    return {
      ...getMetaData?.(currentMusic),
    };
  }, [getMetaData, player?.item]);

  useEffect(() => {
    if (player?.url === null) {
      getInfoUrl(item?.videoId);
    }
  }, [getInfoUrl, item?.videoId, player?.url]);

  useEffect(() => {
    setPoster(getHighQualityImage(item?.snippet?.thumbnails?.high?.url));
  }, [item, setPoster]);

  const getHighQualityImage = (posterUrl?: string) => {
    const split = posterUrl?.split('=');
    return `${split?.[0]}=w600-h600-l90-rj`;
  };

  useEffect(() => {
    MusicControl.setNowPlaying({
      title: metaData?.title ?? '',
      artwork: metaData?.thumbnail ?? '',
      artist: metaData?.artist ?? '',
      album: metaData?.album ?? '',
      duration: metaData?.duration ?? 0,
    });
  }, [metaData]);

  const handleShowControl = () => setShowControls(!showControls);

  const styles = styling({isPlayerFullScreen, showControls});

  return (
    <View style={styles.container1}>
      {(!isFullScreen || showControls) && (
        <View style={styles.view3}>
          <Title />
        </View>
      )}
      <View style={styles.container3}>
        <>
          {isBuffering && (
            <View style={styles.container4}>
              <ActivityIndicator size="large" color="white" />
            </View>
          )}
          {player?.url && (
            <>
              {(!item?.isVideo || isLoading) && (
                <View style={styles.view}>
                  <Image src={poster} style={styles.image} />
                </View>
              )}
              <VideoView
                style={styles.video}
                player={videoPlayer}
                nativeControls={false}
              />
              {!isFullScreen && (
                <View style={styles.container5}>
                  <View style={styles.container6}>
                    <PlayerControls />
                  </View>
                </View>
              )}
            </>
          )}
        </>
      </View>
      {isFullScreen && (
        <TouchableOpacity onPress={handleShowControl} style={styles.touchable}>
          <View style={styles.container7}>
            <PlayerControls />
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styling = ({
  isPlayerFullScreen,
  showControls,
}: {
  isPlayerFullScreen: boolean;
  showControls: boolean;
}) =>
  StyleSheet.create({
    view: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },
    view2: {
      position: 'absolute',
      top: 0,
    },
    view3: {
      position: 'absolute',
      top: 20,
      left: 0,
      right: 0,
      zIndex: 1,
      justifyContent: 'center',
    },
    image: {
      resizeMode: 'contain',
      zIndex: 1,
      flex: 1,
    },
    container1: {
      flex: 1,
      justifyContent: 'center',
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: 'black',
      zIndex: isPlayerFullScreen ? 1 : -1,
    },
    container2: {alignItems: 'center', padding: 20},
    container3: {flex: 1, alignItems: 'center', justifyContent: 'center'},
    container4: {
      position: 'absolute',
      zIndex: 2,
    },
    container5: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      display: 'flex',
      justifyContent: 'flex-end',
      zIndex: 1,
    },
    container6: {
      alignItems: 'center',
    },
    container7: {
      alignItems: 'center',
      justifyContent: 'flex-end',
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: showControls ? 0 : 1000,
      backgroundColor: '#4b4b4b69',
      paddingInline: 20,
    },
    text1: {color: 'white', fontSize: 18, textAlign: 'center'},
    text2: {color: 'gray'},
    video: {
      position: 'absolute',
      top: 0,
      left: 0,
      bottom: 0,
      right: 0,
      backgroundColor: 'black',
    },
    touchable: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      display: 'flex',
      justifyContent: 'flex-end',
      zIndex: 2,
    },
  });

export default PlayScreen;
