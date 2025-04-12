import React from 'react';
import {Dimensions, StyleSheet, View} from 'react-native';
import {useGlobalContext} from '../context/GlobalContext';
import PlayNav from './PlayNav';
import UpdatesBanner from './UpdatesBanner';
import {Selected} from './Selected';

const GlobalLayout = () => {
  const {
    player,
    isBuffering,
    isFullScreen,
    newVersion,
    showUpdateBanner,
    tabBarHeight,
    refFlashList,
    refScreenId,
    allData,
    contentsData,
    rootScreenNavigation,
    selectedRouteName,
    showSelected,
    handleOnPress,
    setIsPlayerFullScreen,
    setShowUpdateBanner,
    setShowPlaylistModal,
    setContentsData,
    setContentsDataArray,
  } = useGlobalContext();
  const {height} = Dimensions.get('screen');
  const styles = styling({
    height,
    isFullScreen,
    tabBarHeight,
  });
  return (
    <View style={styles.view}>
      <UpdatesBanner
        newVersion={newVersion}
        setShowUpdateBanner={setShowUpdateBanner}
        showUpdateBanner={showUpdateBanner}
      />
      <View>
        <Selected
          refFlashList={refFlashList}
          setShowPlaylistModal={setShowPlaylistModal}
          setContentsData={setContentsData}
          refScreenId={refScreenId}
          setContentsDataArray={setContentsDataArray}
          allData={allData}
          contentsData={contentsData}
          rootScreenNavigation={rootScreenNavigation}
          selectedRouteName={selectedRouteName}
          showSelected={showSelected}
        />
      </View>
      <PlayNav
        handleOnPress={handleOnPress}
        isBuffering={isBuffering}
        player={player}
        setIsPlayerFullScreen={setIsPlayerFullScreen}
      />
    </View>
  );
};

const styling = ({
  isFullScreen,
  tabBarHeight,
}: {
  isFullScreen: boolean;
  height: number;
  tabBarHeight?: number;
}) =>
  StyleSheet.create({
    view: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: isFullScreen ? 0 : tabBarHeight,
      left: 0,
      justifyContent: 'flex-end',
    },
  });

export default GlobalLayout;
