import React, {useMemo} from 'react';
import SeekSlider from './SeekSlider';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {useGlobalContext} from '../context/GlobalContext';

const PlayerControls = () => {
  const {
    player,
    isFullScreen,
    showPlayerControls,
    shuffleIsOn,
    isLock,
    setIsLock,
    playNext,
    setIsFullScreen,
    handlePlayer,
  } = useGlobalContext() || {};
  const handlePrevious = () => playNext?.(player?.item?.videoId, 'previous');
  const handlePause = () => {
    handlePlayer(false);
  };
  const handlePlay = () => {
    handlePlayer(true);
  };
  const handleNext = () => playNext?.(player?.item?.videoId, 'next');
  const handleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };
  const styles = styling({
    shuffleIsOn,
  });
  const memoizeSeekSlider = useMemo(() => <SeekSlider />, []);
  const handleLock = () => {
    setIsLock(!isLock);
  };

  return (
    <>
      {showPlayerControls && (
        <>
          <View style={styles.container1}>
            {
              isFullScreen && (
                <TouchableOpacity onPress={handleLock} style={styles.padding20}>
                  <MaterialIcon name="lock" size={30} color="white" />
                </TouchableOpacity>
              )
            }
            <TouchableOpacity onPress={handlePrevious} style={styles.padding20}>
              <MaterialIcon name="skip-previous" size={30} color="white" />
            </TouchableOpacity>
            {player?.item?.isPlaying ? (
              <TouchableOpacity onPress={handlePause} style={styles.padding20}>
                <MaterialIcon name="pause" size={40} color="white" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={handlePlay} style={styles.padding20}>
                <MaterialIcon name="play-arrow" size={40} color="white" />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={handleNext} style={styles.padding20}>
              <MaterialIcon name="skip-next" size={30} color="white" />
            </TouchableOpacity>
            {!isFullScreen && (
              <TouchableOpacity onPress={handleFullScreen}>
                <MaterialIcon name="fullscreen" size={30} color="white" />
              </TouchableOpacity>
            )}
            {isFullScreen && (
              <TouchableOpacity onPress={handleFullScreen}>
                <MaterialIcon name="fullscreen-exit" size={30} color="white" />
              </TouchableOpacity>
            )}
            {/* <TouchableOpacity>
                <MaterialIcon name="repeat" size={20} color="white" />
              </TouchableOpacity> */}
          </View>
          {memoizeSeekSlider}
        </>
      )}
    </>
  );
};

const styling = ({shuffleIsOn}: {shuffleIsOn: boolean}) =>
  StyleSheet.create({
    container1: {
      flexDirection: 'row',
      gap: 10,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 70,
    },
    touchable: {
      position: 'absolute',
      right: -50,
    },
    touchable2: {
      backgroundColor: shuffleIsOn ? 'white' : 'transparent',
      borderRadius: 5,
    },
    padding20: {
      padding: 20,
    },
  });

export default PlayerControls;
