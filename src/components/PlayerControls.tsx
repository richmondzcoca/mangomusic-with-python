import React, {useMemo} from 'react';
import SeekSlider from './SeekSlider';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import {Dimensions, StyleSheet, TouchableOpacity, View} from 'react-native';
import {useGlobalContext} from '../context/GlobalContext';

const PlayerControls = () => {
  const {width} = Dimensions.get('screen');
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
    width,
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

const styling = ({shuffleIsOn, width}: {shuffleIsOn: boolean, width: number}) =>
  StyleSheet.create({
    container1: {
      flexDirection: 'row',
      gap: 10,
      alignItems: 'center',
      justifyContent: 'center',
      width,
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
