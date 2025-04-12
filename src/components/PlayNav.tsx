import React, {memo} from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import PlayScreen from '../screens/PlayScreen';
import {TPlayer, TPlayerStatus} from '../interface';

type Props = {
  player: TPlayer | undefined;
  isBuffering: boolean;
  setIsPlayerFullScreen: React.Dispatch<React.SetStateAction<boolean>>;
  handleOnPress: (value: TPlayerStatus) => Promise<void>;
};

const PlayNav = memo(
  ({isBuffering, player, handleOnPress, setIsPlayerFullScreen}: Props) => {
    const handleFullScreen = () => {
      setIsPlayerFullScreen?.(true);
    };
    const onPressPause = () => handleOnPress?.('pause');
    const onPressPlaying = () => handleOnPress?.('playing');
    const onPressStop = () => handleOnPress?.('stop');
    return (
      <>
        {player && player?.status !== 'stop' && (
          <>
            <View style={styles.container}>
              <View style={styles.container2}>
                <TouchableOpacity onPress={handleFullScreen}>
                  <Image
                    source={{
                      uri: player?.thumbnail,
                    }}
                    style={styles.image1}
                  />
                </TouchableOpacity>
                <ScrollView>
                  <TouchableOpacity
                    onPress={handleFullScreen}
                    style={styles.touchableOpacity1}>
                    <Text style={styles.text1}>{player?.artist}</Text>
                    <View style={styles.flex1}>
                      <Text style={styles.text2}>{player?.title}</Text>
                    </View>
                  </TouchableOpacity>
                </ScrollView>
                <View style={styles.container3}>
                  {isBuffering && (
                    <ActivityIndicator size={'small'} color="white" />
                  )}
                  {player?.status === 'playing' && !isBuffering && (
                    <TouchableOpacity
                      onPress={onPressPause}
                      style={styles.padding5}>
                      <MaterialIcon name="pause" size={25} color="white" />
                    </TouchableOpacity>
                  )}
                  {!isBuffering &&
                    (player?.status === 'pause' ||
                      player?.status === undefined) && (
                      <TouchableOpacity
                        onPress={onPressPlaying}
                        style={styles.padding5}>
                        <MaterialIcon
                          name="play-arrow"
                          size={25}
                          color="white"
                        />
                      </TouchableOpacity>
                    )}
                  <TouchableOpacity
                    onPress={onPressStop}
                    style={styles.padding5}>
                    <MaterialIcon name="close" size={25} color="white" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            <PlayScreen />
          </>
        )}
      </>
    );
  },
);

const styles = StyleSheet.create({
  flex1: {flex: 1},
  container: {
    backgroundColor: '#344955',
  },
  container2: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    padding: 5,
  },
  container3: {flexDirection: 'row', alignItems: 'center'},
  image1: {
    resizeMode: 'cover',
    aspectRatio: 12 / 6,
    width: 100,
  },
  touchableOpacity1: {
    flex: 1,
  },
  text1: {color: 'gray', textAlign: 'center'},
  text2: {
    textAlign: 'center',
    color: 'white',
  },
  padding5: {padding: 5},
});

export default PlayNav;
