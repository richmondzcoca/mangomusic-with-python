import CheckBox from '@react-native-community/checkbox';
import React, {useMemo, useState} from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import {useGlobalContext} from '../context/GlobalContext';
import {TPlaylist} from '../interface';

const Playlist = () => {
  const {selectedPlaylist, searchMapData, playlist, setPlaylist} =
    useGlobalContext();
  const [inputPlaylist, setInputPlaylist] = useState('');
  const searchMapKeys = useMemo(
    () => Object.keys(searchMapData),
    [searchMapData],
  );
  const [itemList, setItemList] = useState(searchMapKeys);
  const [inputValue, setInputValue] = useState('');

  const handleAddPlaylist = () => {
    if (!inputPlaylist) {
      return;
    }
    setPlaylist(prev => {
      if (prev?.find(item => item.name === inputPlaylist)) {
        Alert.alert('', 'Duplicate');
        return prev;
      }
      if (!prev || prev.length === 0) {
        return [
          {
            name: inputPlaylist,
            isSelected: true,
          },
        ];
      }
      return [
        ...prev,
        {
          name: inputPlaylist,
          isSelected: false,
        },
      ];
    });
    setInputPlaylist('');
  };
  const handleTextInput = (text: string) => {
    setInputPlaylist(text);
  };
  const handlePressPlaylistName = (name: string) => {
    setPlaylist(prev => {
      if (!prev) {
        return prev;
      }
      return prev.map(item =>
        item.name === name
          ? {
              ...item,
              isSelected: true,
            }
          : {
              ...item,
              isSelected: false,
            },
      );
    });
  };
  const handleDeletePlaylist = (name: string) => {
    Alert.alert('', 'Are you sure you want to delete this playlist?', [
      {
        text: 'No',
      },
      {
        text: 'Yes',
        onPress: () => {
          setPlaylist(playlist?.filter(item => item.name !== name));
        },
      },
    ]);
  };
  const mapPlaylist = (item: TPlaylist, key: string) => {
    if (item.isSelected) {
      const isExist = item.selectedItems?.some(someItem => someItem === key);
      if (isExist) {
        return {
          ...item,
          selectedItems: item.selectedItems?.filter(
            filterItem => filterItem !== key,
          ),
        };
      }
      return {
        ...item,
        selectedItems: [...(item.selectedItems ?? []), key],
      };
    }
    return item;
  };
  const handlePlaylistListChange = (key: string) => {
    setPlaylist(prev => prev?.map(item => mapPlaylist(item, key)));
  };
  const handleSelectAll = () => {
    const keys = Object.keys(searchMapData);
    if (keys.length === selectedPlaylist?.selectedItems?.length) {
      setPlaylist(prev =>
        prev?.map(item =>
          item.isSelected
            ? {
                ...item,
                selectedItems: [],
              }
            : item,
        ),
      );
      return;
    }
    setPlaylist(prev =>
      prev?.map(item =>
        item.isSelected
          ? {
              ...item,
              selectedItems: keys,
            }
          : item,
      ),
    );
  };
  const styles = styling({});
  const handleSearchItem = (text: string) => {
    setInputValue(text);
    setItemList(searchMapKeys.filter(item => item.includes(text)));
  };
  const handleResetTextInput = () => {
    setInputValue('');
    setItemList(searchMapKeys);
  };
  return (
    <View style={styles.view1}>
      <View style={styles.view2}>
        <TouchableOpacity onPress={handleAddPlaylist} style={styles.touchable1}>
          <MaterialIcon name="playlist-add" size={20} color="white" />
          <Text style={styles.white}>Add Playlist</Text>
        </TouchableOpacity>
        <TextInput
          placeholder="Add playlist names..."
          onSubmitEditing={handleAddPlaylist}
          value={inputPlaylist}
          onChangeText={handleTextInput}
          style={styles.textInput}
        />
      </View>
      {playlist && Boolean(playlist.length) && (
        <View style={styles.view3}>
          <ScrollView style={styles.scrollView1}>
            <Text style={styles.gray}>Playlist names</Text>
            <View style={styles.marginTop10}>
              {playlist?.map(item => (
                <TouchableOpacity
                  onPress={() => handlePressPlaylistName(item.name)}
                  style={styling({item}).touchable2}
                  key={item.name.toLowerCase().replace(' ', '')}>
                  <Text style={styles.text1}>{item.name}</Text>
                  <MaterialIcon
                    onPress={() => handleDeletePlaylist(item.name)}
                    name="close"
                    size={20}
                    color="white"
                  />
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          <View style={styles.view4} />
          <ScrollView style={styles.scrollView2}>
            <TouchableOpacity
              onPress={handleSelectAll}
              style={styles.touchable3}>
              <Text style={styles.gray}>Select All</Text>
              <CheckBox
                onValueChange={handleSelectAll}
                value={
                  selectedPlaylist?.selectedItems?.length ===
                  Object.keys(searchMapData).length
                }
              />
            </TouchableOpacity>
            <View style={styles.view5}>
              <TextInput
                value={inputValue}
                onChangeText={handleSearchItem}
                style={styles.textInput2}
                placeholder="Search..."
              />
              {Boolean(inputValue) && (
                <MaterialIcon
                  style={styles.icon}
                  onPress={handleResetTextInput}
                  name="close"
                  size={15}
                  color="white"
                />
              )}
            </View>
            {itemList.map(key => {
              return (
                <TouchableOpacity
                  onPress={() => handlePlaylistListChange(key)}
                  key={key.toLowerCase().replace(' ', '')}
                  style={styles.touchable4}>
                  <CheckBox
                    value={selectedPlaylist?.selectedItems?.some(
                      item => item === key,
                    )}
                    onValueChange={() => handlePlaylistListChange(key)}
                  />
                  <Text style={styles.gray}>{key}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styling = ({item}: {item?: TPlaylist}) =>
  StyleSheet.create({
    view1: {
      marginTop: 10,
    },
    view2: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    view3: {
      marginTop: 10,
      flexDirection: 'row',
      flex: 1,
    },
    view4: {
      backgroundColor: 'red',
      width: 1,
      height: '100%',
      opacity: 0.5,
    },
    view5: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    touchable1: {
      height: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: 'green',
      padding: 10,
    },
    touchable2: {
      backgroundColor: item?.isSelected ? 'orange' : 'transparent',
      flexDirection: 'row',
      justifyContent: 'space-between',
      padding: 5,
    },
    touchable3: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
    },
    touchable4: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    textInput: {
      backgroundColor: 'gray',
      flex: 1,
      padding: 10,
      color: 'white',
    },
    textInput2: {
      backgroundColor: 'gray',
      padding: 5,
      paddingRight: 25,
      flex: 1,
      color: 'white',
    },
    scrollView1: {
      flex: 1,
      padding: 5,
      paddingRight: 10,
    },
    scrollView2: {
      flex: 1,
      padding: 5,
      paddingBottom: 50,
    },
    text1: {
      fontSize: 18,
      color: 'white',
    },
    icon: {
      position: 'absolute',
      right: 0,
      padding: 6,
    },
    white: {
      color: 'white',
    },
    gray: {
      color: 'gray',
    },
    marginTop10: {marginTop: 10},
  });

export default Playlist;
