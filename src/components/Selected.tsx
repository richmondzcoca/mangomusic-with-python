import React, {memo} from 'react';
import {
  Alert,
  Button,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {IPlaylist, SearchDataItemsInterface, TScreenId} from '../interface';
import Icon from 'react-native-vector-icons/FontAwesome5';
import {RootNavigationProp} from '../screens/HomeScreen';
import {useGlobalContext} from '../context/GlobalContext';
import ReactNativeBlobUtil from 'react-native-blob-util';

interface Props {
  refFlashList: React.MutableRefObject<{
    [key: string]: FlatList<any> | null;
  }>;
  refScreenId: React.MutableRefObject<TScreenId | null>;
  showSelected?: boolean;
  activePlaylist?: IPlaylist;
  allData?: (SearchDataItemsInterface | undefined)[];
  selectedRouteName?: string;
  contentsData?: SearchDataItemsInterface[];
  rootScreenNavigation?: RootNavigationProp;
  setContentsData?: (
    content: SearchDataItemsInterface,
    otherContent?: SearchDataItemsInterface,
  ) => void;
  setShowPlaylistModal?: React.Dispatch<React.SetStateAction<boolean>>;
  setContentsDataArray: (contents?: SearchDataItemsInterface[]) => undefined;
}

export const Selected: React.FC<Props> = memo(
  ({
    refFlashList,
    refScreenId,
    activePlaylist,
    allData,
    contentsData,
    rootScreenNavigation,
    selectedRouteName,
    showSelected,
    setContentsDataArray,
    setContentsData,
  }) => {
    const {downloadProgress, setDownloadProgress} = useGlobalContext();
    const handleCancel = () => {
      setContentsData?.(
        {
          isSelected: 0,
        },
        {
          isSelected: 0,
        },
      );
    };

    const handleArrange = () => {
      const filteredSelected = allData
        ?.filter(item => item?.isSelected)
        .sort((a, b) => a?.isSelected! - b?.isSelected!);
      if (
        selectedRouteName === 'Downloaded' ||
        selectedRouteName === 'Playlist'
      ) {
        filteredSelected
          ?.map((item, index) => ({
            ...item,
            newTimeStamp: Date.now() + index,
          }))
          .forEach(item => {
            setContentsData?.({
              videoId: item.videoId,
              downloadedTimeStamp: item.newTimeStamp,
              isSelected: 0,
            });
          });
        allData?.forEach((item, index) => {
          if (
            !filteredSelected?.some(
              someItem => someItem?.videoId === item?.videoId,
            )
          ) {
            setContentsData?.({
              videoId: item?.videoId,
              downloadedTimeStamp: Date.now() + index,
              isSelected: 0,
            });
          }
        });
        return;
      }
      const notSelected = contentsData?.filter(item => !item?.isSelected);
      const combineSelected = [...filteredSelected!, ...notSelected!].map(
        item => ({
          ...item,
          isSelected: 0,
        }),
      );
      setContentsDataArray?.(combineSelected);

      refFlashList.current?.[refScreenId?.current!]?.scrollToIndex({
        viewPosition: 0, // 0 places it at the top, 1 at the bottom, and 0.5 centered in the middle
        animated: true,
        index: 0,
      });
    };

    const handleDelete = () => {
      if (selectedRouteName === 'Playlist') {
        const filteredSelected = allData?.filter(item => item?.isSelected! > 0);
        filteredSelected?.forEach(item => {
          setContentsData?.({
            ...item,
            isSelected: 0,
            playList: item?.playList?.filter(
              filterItem => filterItem !== activePlaylist?.name,
            ),
          });
        });
        return;
      }
      if (selectedRouteName === 'Downloaded') {
        const filteredSelected = allData?.filter(item => item?.isSelected! > 0);
        filteredSelected?.forEach(item => {
          setContentsData?.({
            ...item,
            musicPath: undefined,
            isSelected: 0,
          });
        });
        return;
      }
      setContentsDataArray?.(contentsData?.filter(item => !item?.isSelected));
    };

    const handleDeleteDownload = async () => {
      if (!allData) {return;}
      for (const item of allData) {
        if (item?.isSelected! > 0 && item?.videoId) {
          if (item?.musicPath) {
            await ReactNativeBlobUtil.fs.unlink(item.musicPath);
            // Remove folder if empty
            const split = item?.musicPath?.split('/');
            split?.splice(-1);
            const folderName = split?.join('/');
            const folderLength = (await ReactNativeBlobUtil.fs.ls(folderName)).length;
            if (!folderLength) {
              await ReactNativeBlobUtil.fs.unlink(folderName);
            }
          }
          setContentsData?.({
            ...item,
            musicPath: undefined,
            isDownloading: undefined,
            isSelected: 0,
          });
          delete downloadProgress?.[item.videoId];
          setDownloadProgress({
            ...downloadProgress,
          });
        }
      }
    };

    const handleDownloadQueue = () => {
      const filteredSelected = allData
        ?.filter(item => item?.isSelected! > 0 && !item?.musicPath)
        .sort((a, b) => a?.isSelected! - b?.isSelected!);
      filteredSelected?.forEach(item => {
        setContentsData?.({
          videoId: item?.videoId,
          downloadQueue: item?.isSelected,
          isSelected: 0,
        });
      });
      rootScreenNavigation?.navigate('DownloadQueue');
    };

    const handleAddPlaylist = () => {
      Alert.alert('test');
    };

    return (
      showSelected && (
        <View style={styles.view0}>
          <View style={{width: '50%'}}>
            <Button color="#545B77" title="Add to Playlist" onPress={handleAddPlaylist} />
          </View>
          <View style={styles.view1}>
            <View style={styles.view2}>
              <View style={styles.gap5}>
                {selectedRouteName === 'Home' && (
                  <Button
                    color="#545B77"
                    title="Download Queue"
                    onPress={handleDownloadQueue}
                  />
                )}
                <Button color="#545B77" title="Arrange" onPress={handleArrange} />
              </View>
              <View style={styles.gap5}>
                <Button
                  color="#545B77"
                  title="Delete Download"
                  onPress={handleDeleteDownload}
                />
                <Button color="#545B77" title="Delete" onPress={handleDelete} />
              </View>
            </View>
          </View>
          <View style={styles.view3}>
            <TouchableOpacity onPress={handleCancel}>
              <Icon name="times" color="white" size={20} style={styles.icon1} />
            </TouchableOpacity>
          </View>
        </View>
      )
    );
  },
);

const styles = StyleSheet.create({
  view0: {
    padding: 10,
    backgroundColor: 'black',
    gap: 5,
  },
  view1: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: -1,
  },
  view2: {gap: 5, flexDirection: 'row', alignItems: 'flex-start'},
  view3: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  gap5: {gap: 5},
  icon1: {
    padding: 10,
  },
});
