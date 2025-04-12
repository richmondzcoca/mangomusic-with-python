import React, {useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useGlobalContext} from '../context/GlobalContext';

const Title = () => {
  const {player, getMetaData} = useGlobalContext();
  const metaData = useMemo(() => {
    const currentMusic = player?.item;

    if (!currentMusic) {
      return;
    }

    return {
      ...getMetaData?.(currentMusic),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player?.item]);
  return (
    <View style={styles.container2}>
      <Text style={styles.text1}>{metaData?.title}</Text>
      <Text style={styles.text2}>{metaData?.artist}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container2: {alignItems: 'center', padding: 20},
  text1: {color: 'white', fontSize: 18, textAlign: 'center'},
  text2: {
    color: 'gray',
    textShadowColor: 'black',
    textShadowRadius: 5,
    textAlign: 'center',
  },
});

export default Title;
