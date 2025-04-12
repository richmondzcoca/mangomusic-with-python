import CheckBox from '@react-native-community/checkbox';
import React, {FC, useState} from 'react';
import {
  Dimensions,
  Image,
  TouchableOpacity,
  Text,
  TouchableWithoutFeedback,
  View,
  StyleSheet,
  Alert,
} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import {useGlobalContext} from '../context/GlobalContext';
import DownloadProgress from './DownloadProgress';
import DocumentPicker from 'react-native-document-picker';
import ReactNativeBlobUtil from 'react-native-blob-util';

interface IProps {
  autoDownload?: boolean;
  setAutoDownload?: (
    value: boolean | ((prevValue: boolean) => boolean),
  ) => void;
}

export const Settings: FC<IProps> = ({autoDownload, setAutoDownload}) => {
  const {
    setDownloadDirectory,
    downloadQualityIsHigh,
    setDownloadQualityIsHigh,
    downloadAsMp3,
    setDownloadAsMp3,
    downloadDirectoryText,
    setDownloadDirectoryText,
  } = useGlobalContext();
  // state
  const [isDownloading, setIsDownloading] = useState(false);

  const handleClickHere = async () => {
    setIsDownloading(true);
  };

  const tintColors = {
    false: 'white',
    true: 'white',
  };
  const onPressAutoDownloadTrue = () => setAutoDownload?.(true);
  const onPressAutoDownloadFalse = () => setAutoDownload?.(false);
  const onPressDownloadQualityIsHighFalse = () =>
    setDownloadQualityIsHigh(false);
  const onPressDownloadQualityIsHighTrue = () => setDownloadQualityIsHigh(true);
  const onPressDownloadAsMp3True = () => setDownloadAsMp3(true);
  const onPressDownloadAsMp3False = () => setDownloadAsMp3(false);
  const handleSelectStorage = async () => {
    try {
      const dir = await DocumentPicker.pickDirectory();
      const isInternal = Boolean(dir?.uri.includes('primary'));
      const baseUri = isInternal ? 'Internal storage' : 'External storage';
      const uri = decodeURIComponent(dir?.uri ?? '');
      const splitTree = uri.split('tree');
      const parsePath = `/storage${splitTree
        .at(-1)
        ?.replace(':', '/')
        .replace('primary', 'emulated/0')}`;
      const testFile = `${parsePath}/test.m4a`;
      await ReactNativeBlobUtil.fs.writeFile(testFile, '');
      await ReactNativeBlobUtil.fs.unlink(testFile);
      const split = uri.split(':');
      setDownloadDirectoryText(`${baseUri}/${split.at(-1)}`);
      setDownloadDirectory({
        isInternal,
        storagePath: parsePath,
      });
    } catch (error) {
      console.error(`Error handleSelectStorage: ${error}`);
      if (
        (error as {message: string}).message.includes('Operation not permitted')
      ) {
        Alert.alert('Invalid Path', 'Please choose another path.');
      }
    }
  };

  return (
    <>
      {!isDownloading && (
        <>
          <View style={styles.view1}>
            <Text style={styles.text1}>Select storage:</Text>
            <View style={styles.view2}>
              <TouchableOpacity
                onPress={handleSelectStorage}
                style={styles.touchable1}>
                <Text style={styles.textWhite}>{downloadDirectoryText}</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.view1}>
            <Text style={styles.text1}>Auto Download:</Text>
            <View style={styles.view2}>
              <TouchableWithoutFeedback onPress={onPressAutoDownloadTrue}>
                <View style={styles.view2}>
                  <CheckBox
                    value={autoDownload}
                    onChange={onPressAutoDownloadTrue}
                    tintColors={tintColors}
                  />
                  <Text style={styles.textWhite}>Yes</Text>
                </View>
              </TouchableWithoutFeedback>
              <TouchableWithoutFeedback onPress={onPressAutoDownloadFalse}>
                <View style={styles.view2}>
                  <CheckBox
                    value={!autoDownload}
                    onChange={onPressAutoDownloadFalse}
                    tintColors={tintColors}
                  />
                  <Text style={styles.textWhite}>No</Text>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </View>
          <View style={styles.view1}>
            <Text style={styles.text1}>Download quality:</Text>
            <View style={styles.view2}>
              <TouchableWithoutFeedback
                onPress={onPressDownloadQualityIsHighFalse}>
                <View style={styles.view2}>
                  <CheckBox
                    value={!downloadQualityIsHigh}
                    onChange={onPressDownloadQualityIsHighFalse}
                    tintColors={tintColors}
                  />
                  <Text style={styles.textWhite}>Low</Text>
                </View>
              </TouchableWithoutFeedback>
              <TouchableWithoutFeedback
                onPress={onPressDownloadQualityIsHighTrue}>
                <View style={styles.view2}>
                  <CheckBox
                    value={downloadQualityIsHigh}
                    onChange={onPressDownloadQualityIsHighTrue}
                    tintColors={tintColors}
                  />
                  <Text style={styles.textWhite}>High</Text>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </View>
          <View style={styles.view1}>
            <Text style={styles.text1}>Download as mp3:</Text>
            <View style={styles.view2}>
              <TouchableWithoutFeedback onPress={onPressDownloadAsMp3True}>
                <View style={styles.view2}>
                  <CheckBox
                    value={downloadAsMp3}
                    onChange={onPressDownloadAsMp3True}
                    tintColors={tintColors}
                  />
                  <Text style={styles.textWhite}>Yes</Text>
                </View>
              </TouchableWithoutFeedback>
              <TouchableWithoutFeedback onPress={onPressDownloadAsMp3False}>
                <View style={styles.view2}>
                  <CheckBox
                    value={!downloadAsMp3}
                    onChange={onPressDownloadAsMp3False}
                    tintColors={tintColors}
                  />
                  <Text style={styles.textWhite}>No</Text>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </View>
          <Text style={styles.text2}>
            “If you like my work or the free stuff on this music app and want to
            say thanks, or encourage me to do more, you can buy me a coffee!
            Contribute to my coffee fund with any amount you are comfortable to
            pay. The coffee will give me the ‘kick’ to work even harder to
            empower creative entrepreneurs. Thank you!”
          </Text>
          <Text style={styles.text3}>
            For comments and suggestion please email to:
            <Text style={styles.text4}> mangoapps7797@gmail.com</Text>
          </Text>
          <View style={styles.view3}>
            <Text style={styles.text5}>
              Current version: {DeviceInfo.getVersion()}, download APK{' '}
            </Text>
            <TouchableOpacity onPress={handleClickHere}>
              <Text style={styles.text4}> here</Text>
            </TouchableOpacity>
          </View>
          <Image
            source={require('../assets/images/MangoMusic-QRcode.jpg')}
            style={styles.image1}
            resizeMode="contain"
          />
        </>
      )}
      <DownloadProgress
        isDownloading={isDownloading}
        setIsDownloading={setIsDownloading}
      />
    </>
  );
};

const styles = StyleSheet.create({
  view1: {
    marginTop: 10,
  },
  view2: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  view3: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  text1: {
    color: 'white',
    fontWeight: 'bold',
  },
  text2: {
    textAlign: 'center',
    marginTop: 50,
    color: 'gray',
  },
  text3: {
    marginVertical: 20,
    textAlign: 'center',
    color: 'gray',
  },
  text4: {
    color: 'chartreuse',
  },
  text5: {
    textAlign: 'center',
    color: 'gray',
  },
  textWhite: {
    color: 'white',
  },
  image1: {
    width: '100%',
    height: Dimensions.get('window').height,
    marginTop: 10,
  },
  touchable1: {
    backgroundColor: 'gray',
    padding: 5,
    marginTop: 5,
  },
});
