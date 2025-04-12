import React from 'react';
import {StyleSheet, Text, TouchableHighlight, View} from 'react-native';
import {storage} from '../App';
import {useMMKVStorage} from 'react-native-mmkv-storage';

export const Navigation: React.FC = () => {
  const [activeNavigation, setActiveNavigation] = useMMKVStorage<
    'Home' | 'Playlist'
  >('activeNavigation', storage, 'Home');
  const styles = styling({
    activeNavigation,
  });
  const onPressActiveHome = () => setActiveNavigation('Home');
  const onPressActivePlaylist = () => setActiveNavigation('Playlist');
  return (
    <View style={styles.view1}>
      <TouchableHighlight
        style={styles.touchable1}
        underlayColor="#202121"
        onPress={onPressActiveHome}>
        <Text style={styles.text1}>Home</Text>
      </TouchableHighlight>
      <TouchableHighlight
        style={styles.touchable2}
        underlayColor="#202121"
        onPress={onPressActivePlaylist}>
        <Text style={styles.text2}>Playlist</Text>
      </TouchableHighlight>
    </View>
  );
};

const styling = ({activeNavigation}: {activeNavigation: 'Home' | 'Playlist'}) =>
  StyleSheet.create({
    view1: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      backgroundColor: 'black',
    },
    touchable1: {
      flex: 1,
      backgroundColor: activeNavigation === 'Home' ? '#344955' : 'transparent',
    },
    touchable2: {
      flex: 1,
      backgroundColor:
        activeNavigation === 'Playlist' ? '#344955' : 'transparent',
    },
    text1: {
      color: 'white',
      textAlign: 'center',
      padding: 10,
    },
    text2: {
      color: 'white',
      textAlign: 'center',
      padding: 10,
    },
  });
