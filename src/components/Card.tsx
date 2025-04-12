import React from 'react';
import {
  ActivityIndicator,
  Button,
  Image,
  StyleSheet,
  Text,
  TouchableHighlight,
  TouchableOpacity,
  View,
} from 'react-native';
import {SearchDataItemsInterface} from '../interface';
import CheckBox from '@react-native-community/checkbox';
import {htmlUnescape} from 'escape-goat';
import {useGlobalContext} from '../context/GlobalContext';
import {useRoute} from '@react-navigation/native';
import * as Progress from 'react-native-progress';

interface Props {
  item?: SearchDataItemsInterface;
  color?: string;
  onPress: (() => void) | undefined;
  handleSelected: (
    value: boolean,
    videoId?: string,
    routeName?: string,
  ) => void;
  downloadMusic?: (item: SearchDataItemsInterface) => Promise<void>;
  abortDownload?: (item: SearchDataItemsInterface) => void;
}

export const Card = ({
  item,
  color,
  onPress,
  handleSelected,
  downloadMusic,
  abortDownload,
}: Props) => {
  const {
    isBuffering,
    downloadProgress,
    handleLongPress,
    handleOnPress,
    removeQueue,
  } = useGlobalContext();
  const route = useRoute();

  const onLongPress = () => handleLongPress?.(item?.videoId, route.name);
  const onPressTouch = () => onPress?.();
  const styles = styling({color});
  const handleCheckBox = (value: boolean) =>
    handleSelected(value, item?.videoId, route.name);
  const handleDownload = () => item && downloadMusic?.(item);
  const handleStopDownload = () => item && abortDownload?.(item);
  const handleRemoveQueue = () => item && removeQueue?.(item.videoId);
  const handleStop = () => handleOnPress?.('stop');

  return (
    <TouchableHighlight
      style={styles.container1}
      onPress={onPressTouch}
      onLongPress={onLongPress}>
      <View>
        <View style={styles.container2}>
          {Boolean(item?.isSelected) && (
            <Text style={styles.textWhite}>{item?.isSelected}</Text>
          )}
          {Boolean(item?.isSelected) && (
            <CheckBox
              onValueChange={handleCheckBox}
              value={Boolean(item?.isSelected)}
              tintColors={{
                false: 'white',
                true: 'white',
              }}
            />
          )}
        </View>
        <View style={styles.container3}>
          <View style={styles.container4}>
            <View style={styles.flex1}>
              <Image
                source={{
                  uri: item?.snippet?.thumbnails?.high?.url,
                }}
                style={styles.image1}
              />
              <View style={styles.marginTop5}>
                {!item?.musicPath &&
                  !item?.isDownloading &&
                  route.name !== 'DownloadQueue' && (
                    <Button
                      onPress={handleDownload}
                      color="#436850"
                      title="Download"
                    />
                  )}
                {item?.isDownloading && (
                  <Button
                    onPress={handleStopDownload}
                    color="#ADBC9F"
                    title="Stop"
                  />
                )}
                {route.name === 'DownloadQueue' && !item?.isDownloading && (
                  <Button
                    onPress={handleRemoveQueue}
                    color="#DCA47C"
                    title="Remove"
                  />
                )}
              </View>
              <View style={styles.marginTop5}>
                {Boolean(
                  item?.videoId &&
                    downloadProgress?.[item.videoId] &&
                    !item.musicPath,
                ) && (
                  <View style={styles.view1}>
                    <Progress.Bar
                      progress={downloadProgress?.[item?.videoId ?? '']}
                      width={null}
                      height={3}
                      color="#ADBC9F"
                      style={styles.flex1}
                    />
                    <Text style={styles.text3}>
                      {Math.ceil(
                        Number(downloadProgress?.[item?.videoId ?? '']) * 100,
                      )}
                      %
                    </Text>
                  </View>
                )}
                {!item?.musicPath && item?.isDownloading && (
                  <Text style={styles.text1}>Downloading...</Text>
                )}
                {item?.musicPath && (
                  <Text style={styles.text1}>Downloaded</Text>
                )}
              </View>
            </View>
            <View style={styles.view2}>
              <View style={styles.flex1}>
                <Text style={styles.textWhite}>
                  {`Title: ${htmlUnescape(item?.snippet?.title ?? '')}`}
                </Text>
                <Text style={styles.textGray}>
                  {`Artist: ${htmlUnescape(item?.snippet?.artist ?? '')}`}
                </Text>
                <Text style={styles.textGray}>
                  {`Album: ${htmlUnescape(item?.snippet?.album ?? '')}`}
                </Text>
                <Text style={styles.textGray}>
                  {`Length: ${htmlUnescape(item?.snippet?.length ?? '')}`}
                </Text>
                <Text style={styles.textGray}>
                  {htmlUnescape(item?.snippet?.plays ?? '')}
                </Text>
              </View>
            </View>
          </View>
          {(item?.isPlaying || item?.isPlaying === false) && (
            <View style={styles.container5}>
              {isBuffering === true && (
                <ActivityIndicator size={'small'} color="white" />
              )}
              {isBuffering === false && (
                <Text style={styles.textWhite}>
                  {item?.isPlaying ? 'Playing...' : 'Pause...'}
                </Text>
              )}
              <TouchableOpacity onPress={handleStop}>
                <Text style={styles.text2}>STOP</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </TouchableHighlight>
  );
};

const styling = ({color}: {color?: string}) =>
  StyleSheet.create({
    container1: {
      backgroundColor: color,
      marginTop: 5,
      padding: 5,
      paddingBottom: 10,
      paddingTop: 10,
    },
    container2: {
      position: 'absolute',
      top: 0,
      right: 0,
      zIndex: 2,
      flexDirection: 'row',
      alignItems: 'center',
    },
    container3: {
      marginTop: 10,
      paddingHorizontal: 10,
    },
    container4: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      justifyContent: 'space-between',
    },
    container5: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    textWhite: {color: 'white'},
    textGray: {
      color: 'gray',
    },
    image1: {
      resizeMode: 'contain',
      aspectRatio: 1,
      zIndex: 1,
    },
    marginTop5: {marginTop: 5},
    text1: {
      fontSize: 10,
      color: 'white',
    },
    text2: {fontWeight: '800', color: 'gray'},
    text3: {
      color: '#ADBC9F',
      fontSize: 10,
    },
    view1: {
      flexDirection: 'row',
      columnGap: 5,
      alignItems: 'center',
      flex: 1,
    },
    view2: {
      flex: 1,
      alignItems: 'baseline',
      paddingRight: 30,
    },
    flex1: {
      flex: 1,
    },
  });
