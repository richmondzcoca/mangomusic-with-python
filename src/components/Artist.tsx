import React from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {TArtist} from '../interface';
import {useGlobalContext} from '../context/GlobalContext';

const Artist = ({browseId, artist, description, thumbnail}: TArtist) => {
  const {
    filter,
    searchText,
    setSearchText,
    onSubmitEditingSearch,
    setShowBottomSpinner,
    updateSearchHistoryToFirst,
  } = useGlobalContext();
  const handleClickArtist = () => {
    let name = '';
    name = artist.toLowerCase();
    if (searchText?.includes(name)) {
      name = searchText;
    }
    // Replace accented characters sample è, ä, č
    name = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    setSearchText(name);
    onSubmitEditingSearch(name, filter, browseId);
    setShowBottomSpinner(true);
    updateSearchHistoryToFirst(name);
  };
  return (
    <TouchableOpacity onPress={handleClickArtist} style={styles.touchable}>
      <Image src={thumbnail} style={styles.image} />
      <View style={styles.container1}>
        <Text style={styles.textWhite}>{artist}</Text>
        <Text style={styles.gray}>{description}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  touchable: {
    flexDirection: 'row',
    gap: 10,
    borderBottomColor: '#1c1c1b',
    borderWidth: 0.3,
    paddingVertical: 10,
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  container1: {
    justifyContent: 'center',
  },
  textWhite: {color: 'white'},
  gray: {
    color: 'gray',
  },
});

export default Artist;
