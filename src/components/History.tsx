import React, {useEffect, useState} from 'react';
import {
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import {THistoryMap, TSuggestion} from '../interface';
import {useRoute} from '@react-navigation/native';
import {useGlobalContext} from '../context/GlobalContext';

interface IProps {
  searchHistory?: TSuggestion[];
  suggestions: TSuggestion[] | undefined;
  setSearchHistory?: (
    value: TSuggestion[] | ((prevValue: TSuggestion[]) => TSuggestion[]),
  ) => void;
  handleClickHistory?: (name: string) => void;
  setSearchMapData?: (
    value: THistoryMap | ((prevValue: THistoryMap) => THistoryMap),
  ) => void;
  setSearchText?: (
    value:
      | string
      | ((prevValue: string | undefined) => string | undefined)
      | undefined,
  ) => void;
}

export const History = ({
  searchHistory,
  suggestions,
  setSearchHistory,
  handleClickHistory,
  setSearchMapData,
  setSearchText,
}: IProps) => {
  const {
    filter,
    searchText,
    searchMapData,
    downloadedSearchText,
    searchHistoryWithDownload,
    onSubmitEditingSearch,
    setShowArtistModal,
    setIsSearchModalOpen,
    setDownloadedSearchText,
    updateSearchHistoryToFirst,
    setShowBottomSpinner,
    setPlaylistIsOn,
  } = useGlobalContext();

  const [data, setData] = useState<TSuggestion[]>();
  const route = useRoute();
  const isHomeScreen = route.name === 'Home';

  useEffect(() => {
    if (!suggestions?.length && isHomeScreen) {
      setData(searchHistory);
    } else if (searchHistory && isHomeScreen && suggestions?.length) {
      setData([
        ...searchHistory.filter(item => item.name.includes(searchText ?? '')),
        ...suggestions,
      ]);
    } else if (!isHomeScreen && searchHistoryWithDownload) {
      setData(
        searchHistoryWithDownload.filter(item =>
          item.name.includes(downloadedSearchText ?? ''),
        ),
      );
    }
  }, [
    searchHistory,
    suggestions,
    searchText,
    isHomeScreen,
    downloadedSearchText,
    searchHistoryWithDownload,
  ]);

  const handleDeleteHistory = (name: string, id?: string) => {
    setSearchHistory?.(prev => prev.filter(item => item.id !== id));
    setSearchMapData?.(prev => {
      delete prev[name];
      return prev;
    });
  };

  const handleClickItem = (item: TSuggestion) => {
    setPlaylistIsOn(false);
    updateSearchHistoryToFirst(item.name);
    if ((filter === 'artists' || filter === 'videos') && item.isSuggestion) {
      setShowBottomSpinner?.(true);
      setSearchText?.(item.name);
      setShowArtistModal(true);
      onSubmitEditingSearch?.(item.name, filter);
      return;
    }
    if (!isHomeScreen) {
      setDownloadedSearchText?.(item.name);
      setIsSearchModalOpen?.(false);
      Keyboard.dismiss();
      return;
    }
    if (!item.isSuggestion && searchMapData[item.name ?? '']?.[filter]) {
      handleClickHistory?.(item.name);
      return;
    }
    setShowBottomSpinner(true);
    onSubmitEditingSearch?.(item.name, filter);
    setSearchText?.(item.name);
    setIsSearchModalOpen?.(false);
  };

  const dataMap = (item: TSuggestion, i: number) => {
    const handleOnPressItem = () => handleClickItem(item);
    const handleOnPressDeleteHistory = () =>
      handleDeleteHistory(item.name, item.id);
    return (
      <View key={i} style={styles.view1}>
        <TouchableOpacity onPress={handleOnPressItem} style={styles.touchable1}>
          <Text style={styles.text1}>{item.name}</Text>
        </TouchableOpacity>
        {!item.isSuggestion && (
          <TouchableOpacity onPress={handleOnPressDeleteHistory}>
            <Icon name="times" color="gray" size={20} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      style={styles.scrollView}>
      {data?.map(dataMap)}
      <View style={styles.view2} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'black',
    zIndex: 1,
  },
  view1: {
    paddingLeft: 50,
    paddingRight: 35,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  view2: {
    height: 100,
  },
  touchable1: {
    flex: 1,
  },
  text1: {
    color: 'white',
  },
});
