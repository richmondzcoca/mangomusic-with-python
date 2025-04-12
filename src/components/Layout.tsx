import React, {PropsWithChildren} from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import {Colors} from 'react-native/Libraries/NewAppScreen';
import {useGlobalContext} from '../context/GlobalContext';
import {CustomModal} from './CustomModal';
import {Settings} from './Settings';
import Playlist from './Playlist';

const Layout = ({children}: PropsWithChildren) => {
  const isDarkMode = useColorScheme() === 'dark';
  const backgroundStyle = {
    backgroundColor: isDarkMode ? Colors.darker : Colors.lighter,
  };
  const {
    handleSettingsModal,
    showSettingModal,
    setShowSettingModal,
    autoDownload,
    setAutoDownload,
    showPlaylistModal,
    setShowPlaylistModal,
  } = useGlobalContext();

  const handleClosePlaylist = () => {
    setShowPlaylistModal(false);
  };

  return (
    <SafeAreaView style={[backgroundStyle, styles.flex1]}>
      <StatusBar barStyle="light-content" backgroundColor="black" />
      {children}
      {/* MODALS */}
      <CustomModal
        visible={showSettingModal}
        onRequestClose={handleSettingsModal}
        transparent={true}
        presentationStyle="overFullScreen"
        animationType="slide"
        setShowModal={setShowSettingModal}
        name="Settings">
        <Settings
          autoDownload={autoDownload}
          setAutoDownload={setAutoDownload}
        />
      </CustomModal>
      <CustomModal
        visible={showPlaylistModal}
        onRequestClose={handleClosePlaylist}
        transparent={true}
        presentationStyle="overFullScreen"
        animationType="slide"
        setShowModal={setShowPlaylistModal}
        name="Playlist">
        <Playlist />
      </CustomModal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
});

export default Layout;
