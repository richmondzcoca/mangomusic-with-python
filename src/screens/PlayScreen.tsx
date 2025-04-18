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
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';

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
    isLock,
    setIsLock,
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
    if (!isFullScreen) {
      setShowControls(false);
    }
  }, [isFullScreen]);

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

  const handleShowControl = () => {
    setShowControls(!showControls);
  };

  const styles = styling({isPlayerFullScreen, showControls, isLock});
  const handleLock = () => {
    setIsLock(!isLock);
  };

  return (
    <View style={styles.container1}>
      {(!isFullScreen || showControls) && !isLock && (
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
      {isFullScreen && !isLock && (
        <TouchableOpacity onPress={handleShowControl} style={styles.touchable}>
          <View style={styles.container7}>
            <PlayerControls />
          </View>
        </TouchableOpacity>
      )}
      {
        isFullScreen && isLock && (
          <TouchableOpacity onPress={handleShowControl} style={styles.touchable}>
            <View style={styles.container7}>
              <View style={styles.view4}>
                <TouchableOpacity onPress={handleLock} style={styles.touchable2}>
                  <MaterialIcon name="lock-open" size={30} color="white" />
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        )
      }
    </View>
  );
};

const styling = ({
  isPlayerFullScreen,
  showControls,
  isLock,
}: {
  isPlayerFullScreen: boolean;
  showControls: boolean;
  isLock: boolean;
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
    view4: {
      position: 'relative',
      flex: 1,
      width: '100%',
      opacity: 0.3,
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
    container2: {
      alignItems: 'center',
      padding: 20,
    },
    container3: {flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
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
      bottom: 0,
      display: showControls ? 'flex' : 'none',
      backgroundColor: isLock ? 'transparent' : '#4b4b4b69',
      paddingInline: 20,
    },
    text1: {
      color: 'white',
      fontSize: 18,
      textAlign: 'center',
    },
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
    touchable2: {
      padding: showControls ? 20 : 0,
    },
  });

export default PlayScreen;
