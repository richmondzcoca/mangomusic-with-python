import React from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import Artist from './Artist';
import {useGlobalContext} from '../context/GlobalContext';
import {TArtist} from '../interface';

const ArtistCard = () => {
  const {artistData} = useGlobalContext();
  const artistMap = (item: TArtist, index: number) => (
    <Artist
      key={index}
      browseId={item.browseId}
      artist={item.artist}
      description={item.description}
      thumbnail={item.thumbnail}
    />
  );
  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={styles.scrollView}>
      {artistData?.map(artistMap)}
      <View style={styles.view} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'black',
    zIndex: 1,
    padding: 10,
  },
  view: {backgroundColor: 'black', height: 100},
});

export default ArtistCard;
