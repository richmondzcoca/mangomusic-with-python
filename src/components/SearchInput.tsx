import React, {useEffect} from 'react';
import {StyleSheet, TextInput, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import {fetchSuggestion} from '../helper/musicSearchApi';
import {TSuggestion} from '../interface';
import {useRoute} from '@react-navigation/native';
import {useGlobalContext} from '../context/GlobalContext';
import suggestQueries from '../helper/suggestionApi';
import useDebounce from '../hooks/useDebounce';

type Props = {
  isSearchModalOpen?: boolean;
  searchText: string | undefined;
  showSearchInput?: boolean;
  setSuggestions?: React.Dispatch<
    React.SetStateAction<TSuggestion[] | undefined>
  >;
  setSearchText?: (
    value:
      | string
      | ((prevValue: string | undefined) => string | undefined)
      | undefined,
  ) => void;
  handleOpenModal?: (value: boolean) => void;
  handleResetTextInput?: () => void;
  handleSettingsModal?: () => void;
};

const SearchInput = ({
  isSearchModalOpen,
  searchText,
  showSearchInput = true,
  setSuggestions,
  setSearchText,
  handleOpenModal,
  handleResetTextInput,
  handleSettingsModal,
}: Props) => {
  const {
    filter,
    downloadedSearchText,
    playlistIsOn,
    selectedPlaylist,
    resetDownloadedSearchText,
    setDownloadedSearchText,
    setShowArtistModal,
  } = useGlobalContext() || {};

  const debounceSearchText = useDebounce(searchText);

  const route = useRoute();
  const isHomeScreen = route.name === 'Home';

  useEffect(() => {
    if (playlistIsOn) {
      switch (route.name) {
        case 'Home':
          setSearchText?.(selectedPlaylist?.name);
          break;
        case 'Downloaded':
          setDownloadedSearchText(selectedPlaylist?.name);
          break;
      }
    }
  }, [
    playlistIsOn,
    route.name,
    selectedPlaylist,
    setDownloadedSearchText,
    setSearchText,
  ]);

  useEffect(() => {
    const loadSuggestions = async () => {
      if (!debounceSearchText) {
        return;
      }
      try {
        if (filter === 'browse') {
          const response = await suggestQueries<TSuggestion[]>(
            debounceSearchText,
          );
          setSuggestions?.(
            response?.map(item => ({
              ...item,
              isSuggestion: true,
            })),
          );
          return;
        }
        const response = await fetchSuggestion<TSuggestion[]>({
          input: debounceSearchText,
        });
        setSuggestions?.(
          response?.map(item => ({
            ...item,
            isSuggestion: true,
          })),
        );
      } catch (error) {
        console.error({
          'debounceSuggestion-error': error,
        });
      }
    };

    loadSuggestions();
  }, [debounceSearchText, filter, setSuggestions]);

  const handleChangeInput = (text: string) => {
    if (isHomeScreen) {
      setSearchText?.(text);
      setShowArtistModal(false);
      return;
    }
    setDownloadedSearchText?.(text.toLowerCase());
  };

  const handleTextInputValue = () => {
    return isHomeScreen ? searchText : downloadedSearchText;
  };

  const handlePress = () => {
    handleOpenModal?.(false);
  };

  const handleFocus = () => {
    handleOpenModal?.(true);
  };

  const handlePressIn = () => {
    handleOpenModal?.(true);
    setSuggestions?.(undefined);
  };

  return (
    <>
      {showSearchInput && route.name !== 'DownloadQueue' && route.name !== 'Playlist' && (
        <View style={styles.view1}>
          {isSearchModalOpen && (
            <TouchableOpacity onPress={handlePress}>
              <Icon
                name="arrow-left"
                color="white"
                size={20}
                style={styles.icon1}
              />
            </TouchableOpacity>
          )}
          <View style={styles.view2}>
            <TextInput
              value={handleTextInputValue()}
              onChangeText={handleChangeInput}
              onFocus={handleFocus}
              onPressIn={handlePressIn}
              style={styles.textInput}
              placeholder={'Search...'}
              placeholderTextColor={'white'}
              maxLength={30}
            />
            {(isHomeScreen ? searchText : downloadedSearchText) && (
              <TouchableOpacity
                onPress={
                  isHomeScreen
                    ? handleResetTextInput
                    : resetDownloadedSearchText
                }
                style={styles.touchable1}>
                <Icon name="times" color="white" size={15} />
              </TouchableOpacity>
            )}
          </View>
          {isHomeScreen && (
            <TouchableOpacity onPress={handleSettingsModal}>
              <MaterialIcon
                style={styles.icon2}
                name="settings"
                color="white"
                size={20}
              />
            </TouchableOpacity>
          )}
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  view1: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 5,
    paddingVertical: 10,
  },
  view2: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
  },
  icon1: {
    marginHorizontal: 5,
  },
  icon2: {
    padding: 5,
  },
  textInput: {
    color: 'white',
    fontSize: 16,
    padding: 10,
    paddingRight: 40,
    backgroundColor: 'gray',
    flex: 1,
  },
  touchable1: {
    position: 'absolute',
    right: 0,
    padding: 20,
  },
});

export default SearchInput;
