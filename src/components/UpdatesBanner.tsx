import React, {memo, useState} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import Icon from 'react-native-vector-icons/MaterialIcons';
import DownloadProgress from './DownloadProgress';

type Props = {
  showUpdateBanner: boolean;
  setShowUpdateBanner: React.Dispatch<React.SetStateAction<boolean>>;
  newVersion: string;
};

const UpdatesBanner = memo(
  ({newVersion, showUpdateBanner, setShowUpdateBanner}: Props) => {
    const [isDownloading, setIsDownloading] = useState(false);

    const handleCLickHere = async () => {
      setIsDownloading(true);
    };

    const handleCloseBanner = () => {
      setShowUpdateBanner?.(false);
    };

    return (
      <>
        {showUpdateBanner && (
          <>
            {!isDownloading && (
              <View style={styles.view1}>
                <View style={styles.view2}>
                  <Text style={styles.text1}>
                    New version {newVersion} is available, current version{' '}
                    {DeviceInfo.getVersion()},{' '}
                  </Text>
                  <TouchableOpacity onPress={handleCLickHere}>
                    <Text style={styles.text2}>DOWNLOAD</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={handleCloseBanner}>
                  <Icon name="close" color="white" size={20} />
                </TouchableOpacity>
              </View>
            )}
            <DownloadProgress
              isDownloading={isDownloading}
              setIsDownloading={setIsDownloading}
            />
          </>
        )}
      </>
    );
  },
);

const styles = StyleSheet.create({
  view1: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    backgroundColor: '#436850',
    alignItems: 'center',
  },
  view2: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text1: {
    color: 'white',
    fontSize: 12,
  },
  text2: {
    fontSize: 12,
    color: 'white',
    fontWeight: 'bold',
  },
});

export default UpdatesBanner;
