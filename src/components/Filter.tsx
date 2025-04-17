import React, {useState} from 'react';
import {Keyboard, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useGlobalContext} from '../context/GlobalContext';
import {TFilter} from '../interface';
import {RouteProp, useRoute} from '@react-navigation/native';
import {HomeStackParamList, RootStackParamList} from '../App';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';

const Filter = () => {
  const {
    filter,
    searchText,
    searchMapData,
    playlistIsOn,
    setFilter,
    onSubmitEditingSearch,
    setShowBottomSpinner,
    setShowArtistModal,
    setIsSearchModalOpen,
    setShowPlaylistModal,
    autoDownload,
    setAutoDownload,
    showVideo,
    setShowVideo,
  } = useGlobalContext();
  const [showVideoState, setShowVideoState] = useState(showVideo);
  const route = useRoute<RouteProp<RootStackParamList | HomeStackParamList>>();
  const showFilter =
    route.name !== 'DownloadQueue' && route.name !== 'Playlist';
  const handleFilter = (type: TFilter) => {
    setFilter(type);
    if (
      searchText &&
      !searchMapData[searchText]?.[type]?.contents?.length &&
      route.name === 'Home'
    ) {
      setIsSearchModalOpen(true);
      setShowBottomSpinner(true);
      onSubmitEditingSearch(searchText, type);
      setShowArtistModal(true);
      return;
    }
    if (searchText) {
      Keyboard.dismiss();
      setIsSearchModalOpen(false);
      setShowArtistModal(false);
    }
  };

  const styles = styling({
    filter,
    autoDownload,
    playlistIsOn,
    showVideo,
  });

  const handleBrowse = () => {
    setShowVideo(showVideoState);
    handleFilter('browse');
  };
  const handleArtist = () => {
    setShowVideoState(showVideo);
    setShowVideo(true);
    handleFilter('artists');
  };
  const handleVideos = () => {
    setShowVideoState(showVideo);
    setShowVideo(true);
    handleFilter('videos');
  };

  const onPressAutoDownload = () => setAutoDownload(prev => !prev);
  const onPressShowVideo = () => setShowVideo(!showVideo);
  const handlePressPlaylist = () => {
    setShowPlaylistModal(true);
  };

  return (
    <>
      {
        <View style={styles.view1}>
          {route.name !== 'DownloadQueue' && route.name !== 'Playlist' && (
            <View style={styles.view2}>
              <TouchableOpacity
                onPress={handleBrowse}
                style={styles.touchable1}>
                <Text style={styles.text1}>Browse</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleArtist}
                style={styles.touchable2}>
                <Text style={styles.text2}>Artists</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleVideos}
                style={styles.touchable3}>
                <Text style={styles.text3}>Videos</Text>
              </TouchableOpacity>
            </View>
          )}
          {route.name === 'Home' && (
            <View style={styles.view3}>
              {filter === 'browse' && (
                <View style={styles.view4}>
                  <TouchableOpacity
                    onPress={onPressShowVideo}
                    style={styles.touchable8}>
                    <MaterialIcon
                      name="ondemand-video"
                      color={showVideo ? 'black' : 'white'}
                      size={20}
                    />
                  </TouchableOpacity>
                </View>
              )}
              <View style={styles.view4}>
                <TouchableOpacity
                  onPress={onPressAutoDownload}
                  style={styles.touchable5}>
                  <MaterialIcon
                    name="download"
                    color={autoDownload ? 'black' : 'white'}
                    size={20}
                  />
                </TouchableOpacity>
              </View>
              {/* <View style={styles.view4}>
                <TouchableOpacity
                  onPress={handlePressPlaylist}
                  style={styles.touchable7}>
                  <MaterialIcon
                    name="playlist-play"
                    size={20}
                    color={playlistIsOn ? 'black' : 'white'}
                  />
                </TouchableOpacity>
              </View> */}
            </View>
          )}
          {route.name === 'Downloaded' && showFilter && (
            <View style={styles.view3}>
              <View style={styles.view4}>
                <TouchableOpacity
                  onPress={handlePressPlaylist}
                  style={styles.touchable7}>
                  <MaterialIcon
                    name="playlist-play"
                    size={20}
                    color={playlistIsOn ? 'black' : 'white'}
                  />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      }
    </>
  );
};

const styling = ({
  filter,
  autoDownload,
  playlistIsOn,
  showVideo,
}: {
  filter?: TFilter;
  autoDownload: boolean;
  playlistIsOn: boolean;
  showVideo: boolean;
}) =>
  StyleSheet.create({
    view1: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingBottom: 10,
    },
    view2: {
      flexDirection: 'row',
      paddingLeft: 5,
      gap: 5,
      alignItems: 'center',
    },
    view3: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 5,
      flex: 1,
    },
    view4: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 5,
    },
    touchable1: {
      padding: 5,
      backgroundColor: filter === 'browse' ? 'white' : '#1e1f1f',
      borderColor: 'gray',
      borderWidth: filter === 'browse' ? 0 : 1,
      borderRadius: 7,
    },
    touchable2: {
      padding: 5,
      backgroundColor: filter === 'artists' ? 'white' : '#1e1f1f',
      borderColor: 'gray',
      borderWidth: filter === 'artists' ? 0 : 1,
      borderRadius: 7,
    },
    touchable3: {
      padding: 5,
      backgroundColor: filter === 'videos' ? 'white' : '#1e1f1f',
      borderColor: 'gray',
      borderWidth: filter === 'videos' ? 0 : 1,
      borderRadius: 7,
    },
    touchable5: {
      backgroundColor: autoDownload ? 'white' : 'transparent',
      padding: 2,
      borderRadius: 2,
    },
    touchable7: {
      backgroundColor: playlistIsOn ? 'white' : 'transparent',
      padding: 2,
      borderRadius: 2,
      marginRight: 10,
    },
    touchable8: {
      backgroundColor: showVideo ? 'white' : 'transparent',
      padding: 3,
      borderRadius: 2,
    },
    text1: {
      color: filter === 'browse' ? 'black' : 'gray',
    },
    text2: {
      color: filter === 'artists' ? 'black' : 'gray',
    },
    text3: {
      color: filter === 'videos' ? 'black' : 'gray',
    },
  });

export default Filter;
