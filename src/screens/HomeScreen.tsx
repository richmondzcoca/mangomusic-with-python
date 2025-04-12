import React, {useEffect, useLayoutEffect} from 'react';
import Items from '../components/Items';
import {useGlobalContext} from '../context/GlobalContext';
import {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import {HomeStackParamList, RootStackParamList} from '../App';
import {useNavigation} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';

type Props = NativeStackScreenProps<HomeStackParamList, 'Home'>;
export type RootNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const HomeScreen = ({navigation}: Props) => {
  const {
    contentsData,
    allPlaylistData,
    playlistIsOn,
    setIsSearchModalOpen,
    setPlayer,
    setIsPlayerFullScreen,
    setRootScreenNavigation,
    setTabBarHeight,
  } = useGlobalContext();

  const allNavigation = useNavigation<RootNavigationProp>();

  const tabBarHeight = useBottomTabBarHeight();

  useEffect(() => {
    setTabBarHeight(tabBarHeight);
  }, [setTabBarHeight, tabBarHeight]);

  useLayoutEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      setIsSearchModalOpen?.(false);
      setIsPlayerFullScreen?.(false);
    });

    setRootScreenNavigation?.(allNavigation);

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation, setIsSearchModalOpen, setPlayer]);

  return (
    <Items
      contentsData={playlistIsOn ? allPlaylistData : contentsData}
      screenId="home"
    />
  );
};

export default HomeScreen;
