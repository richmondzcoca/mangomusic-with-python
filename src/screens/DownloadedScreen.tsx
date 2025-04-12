import React, {useLayoutEffect} from 'react';
import Items from '../components/Items';
import {useGlobalContext} from '../context/GlobalContext';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../App';

type Props = NativeStackScreenProps<RootStackParamList, 'Downloaded'>;

const DownloadedScreen = ({navigation}: Props) => {
  const {
    downloadedDataFilter,
    downloadedPlaylistData,
    playlistIsOn,
    setIsSearchModalOpen,
    setPlayer,
    setIsPlayerFullScreen,
  } = useGlobalContext();

  useLayoutEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      setIsSearchModalOpen?.(false);
      setIsPlayerFullScreen?.(false);
    });

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation, setIsSearchModalOpen, setPlayer]);

  return (
    <Items
      contentsData={
        playlistIsOn ? downloadedPlaylistData : downloadedDataFilter
      }
      noEndReach
      screenId="downloaded"
    />
  );
};

export default DownloadedScreen;
