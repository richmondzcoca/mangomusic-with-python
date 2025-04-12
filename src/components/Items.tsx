import React from 'react';
import {View, Text, FlatList, StyleSheet} from 'react-native';
import BottomSpinner from './BottomSpinner';
import {Card} from './Card';
import {History} from './History';
import SearchInput from './SearchInput';
import {useGlobalContext} from '../context/GlobalContext';
import {SearchDataItemsInterface, TScreenId} from '../interface';
import {useRoute} from '@react-navigation/native';
import {htmlUnescape} from 'escape-goat';
import StartDownloadQueue from './StartDownloadQueue';
import Filter from './Filter';
import ArtistCard from './ArtistCard';

type Props = {
  contentsData?: (SearchDataItemsInterface | undefined)[];
  noEndReach?: boolean;
  screenId: TScreenId | null;
  showSearchInput?: boolean;
};

const Items = ({
  noEndReach,
  contentsData,
  screenId,
  showSearchInput,
}: Props) => {
  const {
    isSearchModalOpen,
    searchText,
    suggestions,
    searchHistory,
    refFlashList,
    showBottomSpinner,
    refScreenId,
    showSelected,
    refCurrentItemPlaying,
    showArtistModal,
    playlistIsOn,
    showVideo,
    autoDownload,
    runShuffleGenerator,
    setContentsData,
    handleOpenModal,
    handleResetTextInput,
    handleSettingsModal,
    setSearchText,
    setSuggestions,
    setSearchHistory,
    handleClickHistory,
    setSearchMapData,
    handleEndReach,
    handleSelected,
    downloadMusic,
    abortDownload,
    setPlayer,
    setIsPlayerFullScreen,
  } = useGlobalContext();

  const route = useRoute();

  const renderItem = ({item}: {item?: SearchDataItemsInterface}) => {
    const handleOnPressCard = () => {
      if (autoDownload && !showSelected) {
        downloadMusic(item);
      }
      if (showSelected) {
        const checkSelected = Boolean(item?.isSelected);
        handleSelected?.(!checkSelected, item?.videoId, route.name);
        return;
      }
      setPlayer?.(() => ({
        status: 'playing',
        thumbnail: item?.snippet?.thumbnails?.high?.url,
        title: htmlUnescape(item?.snippet?.title ?? ''),
        artist: item?.snippet?.artist,
        item: {
          ...item,
          isPlaying: true,
          isVideo: !item?.musicPath ? showVideo : item.isVideo,
        },
        url: null,
      }));
      setIsPlayerFullScreen?.(true);
      setContentsData?.(
        {
          ...item,
          isPlaying: true,
        },
        {
          isPlaying: undefined,
        },
      );
      if (screenId && refScreenId) {
        refScreenId.current = screenId;
      }
      if (refCurrentItemPlaying) {
        refCurrentItemPlaying.current = item;
      }
      runShuffleGenerator();
    };
    const handleSelectedCard = (
      value: boolean,
      videoId?: string,
      routeName?: string,
    ) => handleSelected?.(value, videoId, routeName);
    return (
      <Card
        item={item}
        onPress={handleOnPressCard}
        color={
          item?.isPlaying
            ? '#35374B'
            : item?.isPlaying === false
            ? '#594801'
            : '#1c1c1c'
        }
        handleSelected={handleSelectedCard}
        downloadMusic={downloadMusic}
        abortDownload={abortDownload}
      />
    );
  };

  const flatListRef = (
    ref: FlatList<SearchDataItemsInterface | undefined> | null,
  ) => {
    if (refFlashList && screenId) {
      refFlashList.current[screenId] = ref;
    }
  };

  return (
    <View style={styles.view1}>
      <StartDownloadQueue />
      <SearchInput
        handleOpenModal={handleOpenModal}
        handleResetTextInput={handleResetTextInput}
        handleSettingsModal={handleSettingsModal}
        isSearchModalOpen={isSearchModalOpen}
        searchText={searchText}
        setSearchText={setSearchText}
        setSuggestions={setSuggestions}
        showSearchInput={showSearchInput}
      />
      <Filter />
      <View style={styles.flex1}>
        {isSearchModalOpen && (
          <>
            {showArtistModal ? (
              <ArtistCard />
            ) : (
              <History
                suggestions={suggestions}
                searchHistory={searchHistory}
                setSearchHistory={setSearchHistory}
                handleClickHistory={handleClickHistory}
                setSearchMapData={setSearchMapData}
                setSearchText={setSearchText}
              />
            )}
          </>
        )}
        {Boolean(contentsData?.length) && (
          <FlatList
            ref={flatListRef}
            data={contentsData}
            onEndReached={
              !noEndReach && !playlistIsOn ? handleEndReach : undefined
            }
            onEndReachedThreshold={2}
            ListFooterComponent={<></>}
            ListFooterComponentStyle={styles.footerStyle}
            renderItem={renderItem}
            keyboardDismissMode="on-drag"
          />
        )}
        {(!contentsData || contentsData?.length === 0) && (
          <View style={styles.view2}>
            <Text style={styles.textWhite}>No items</Text>
          </View>
        )}
        <BottomSpinner showSpinner={showBottomSpinner} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  view1: {backgroundColor: 'black', flex: 1},
  view2: {alignItems: 'center', justifyContent: 'center', flex: 1},
  flex1: {flex: 1},
  footerStyle: {
    height: 200,
  },
  textWhite: {color: 'white'},
});

export default Items;
