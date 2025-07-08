import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  IRNFetchBlob,
  SearchDataItemsInterface,
  TArtist,
  TFilter,
  THistoryMap,
  TMusicSearch,
  TPlayer,
  TPlayerStatus,
  TPlaylist,
  TScreenId,
  TSuggestion,
} from '../interface';
import changeNavigationBarColor from 'react-native-navigation-bar-color';
import nodejs from 'nodejs-mobile-react-native';
import {
  Alert,
  AppState,
  AppStateStatus,
  BackHandler,
  FlatList,
  Keyboard,
  Permission,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import {MMKVLoader, useMMKVStorage} from 'react-native-mmkv-storage';
import {htmlUnescape} from 'escape-goat';
import ReactNativeBlobUtil, {
  ReactNativeBlobUtilConfig,
} from 'react-native-blob-util';
import {
  fetchArtist,
  fetchContinuation,
  fetchMusicSearch,
} from '../helper/musicSearchApi';
import uid from '../helper/generateUID';
import {debounce} from '../helper/debounce';
import DeviceInfo from 'react-native-device-info';
import MusicControl, {Command} from 'react-native-music-control';
import {RootNavigationProp} from '../screens/HomeScreen';
import {shuffleGenerator} from '../helper/shuffles';
import songsApi from '../helper/songsApi';
import {DownloadProgress} from '../types/download-progress';
import BackgroundJob from 'react-native-background-actions';
import {
  BatteryOptEnabled,
  RequestDisableOptimization,
} from 'react-native-battery-optimization-check';
import {useVideoPlayer} from 'expo-video';
import ImmersiveMode from 'react-native-immersive-mode';
import Orientation from 'react-native-orientation-locker';

export const STORAGE_DOWNLOAD_URL =
  'https://drive.usercontent.google.com/download?id=19vNn8HKS0J6WTY8D44FefOlcQZparJpz&export=download&confirm=t';

export const storage = new MMKVLoader().initialize();

const DOWNLOAD_URL = 'http://localhost:3000/download/';
const WATCH_URL = 'http://localhost:3000/get-url/';
export const APP_TITLE = 'MangoMusic';

const taskRandom = async () => {
  if (Platform.OS === 'ios') {
    console.warn(
      'This task will not keep your app alive in the background by itself, use other library like react-native-track-player that use audio,',
      'geolocalization, etc. to keep your app alive in the background while you excute the JS from this library.',
    );
  }
  console.info('background task running');
};

const options = {
  taskName: 'Playing',
  taskTitle: 'Playing...',
  taskDesc: '...',
  taskIcon: {
    name: 'ic_launcher',
    type: 'mipmap',
  },
  color: '#ff00ff',
  linkingURI: 'mangoMusic://',
  parameters: {
    delay: 1000,
  },
};

export const useFunction = () => {
  // Storage
  const [searchMapData, setSearchMapData] = useMMKVStorage<THistoryMap>(
    'searchMapData',
    storage,
    {},
  );
  const [autoDownload, setAutoDownload] = useMMKVStorage<boolean>(
    'autoDownload',
    storage,
    false,
  );
  const [showVideo, setShowVideo] = useMMKVStorage<boolean>(
    'showVideo',
    storage,
    true,
  );
  const [isStorageGranted, setIsStorageGranted] = useMMKVStorage<boolean>(
    'isStorageGranted',
    storage,
    false,
  );
  const [searchHistory, setSearchHistory] = useMMKVStorage<TSuggestion[]>(
    'searchHistory',
    storage,
    [],
  );
  const [downloadDirectory, setDownloadDirectory] = useMMKVStorage<{
    isInternal: boolean;
    storagePath: string;
  }>('downloadDirectory', storage, {
    isInternal: true,
    storagePath: ReactNativeBlobUtil.fs.dirs.LegacyDownloadDir,
  });
  const [downloadDirectoryText, setDownloadDirectoryText] =
    useMMKVStorage<string>(
      'downloadDirectoryText',
      storage,
      'Internal storage/Download/MangoMusic',
    );
  const [searchText, setSearchText] = useMMKVStorage<string>(
    'searchText',
    storage,
  );
  const [downloadedSearchText, setDownloadedSearchText] =
    useMMKVStorage<string>('downloadedSearchText', storage);
  const [filter, setFilter] = useMMKVStorage<TFilter>(
    'filter',
    storage,
    'browse',
  );
  const [playlist, setPlaylist] = useMMKVStorage<TPlaylist[]>(
    'playlist',
    storage,
  );
  const [shuffleIsOn, setShuffleIsOn] = useMMKVStorage<boolean>(
    'shuffleIsOn',
    storage,
    false,
  );
  const [playlistIsOn, setPlaylistIsOn] = useMMKVStorage<boolean>(
    'playlistIsOn',
    storage,
    false,
  );

  // Ref
  const refIsFetchingData = useRef(false);
  const refFlashList = useRef<{
    [key: string]: FlatList<any> | null;
  }>({});
  const refIsCardClick = useRef(false);
  const refIsPlaying = useRef(false);
  const refCurrentTrackCounter = useRef<number | undefined>(0);
  const refMusicPath = useRef<string>();
  const refRNFetchBlob = useRef<IRNFetchBlob>({});
  const refScreenId = useRef<TScreenId | null>(null);
  const reftryCount = useRef(0);
  const refDownloadItem = useRef<SearchDataItemsInterface>();
  const refCurrentItemPlaying = useRef<SearchDataItemsInterface>();
  const refYTCurrentTime = useRef(0);
  const refIsEnd = useRef(false);
  const refOneTimeSeek = useRef(true);
  const refIsCameFromFullScreen = useRef(false);
  const nextShuffleItem =
    useRef<Generator<SearchDataItemsInterface | undefined, void, unknown>>();
  const refCurrentTime = useRef(0);

  // State
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<TSuggestion[]>();
  const [showSettingModal, setShowSettingModal] = useState(false);
  const [showBottomSpinner, setShowBottomSpinner] = useState(false);
  const [selectedRouteName, setSelectedRouteName] = useState<string>();
  const [isBuffering, setIsBuffering] = useState(true);
  const [showUpdateBanner, setShowUpdateBanner] = useState(false);
  const [rootScreenNavigation, setRootScreenNavigation] =
    useState<RootNavigationProp>();
  const [newVersion, setNewVersion] = useState('');
  const [seekTime, setSeekTime] = useState<number>();
  const [player, setPlayer] = useState<TPlayer>();
  const [isPlayerFullScreen, setIsPlayerFullScreen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const playerItem = useMemo(() => player?.item, [player?.item]);
  const [poster, setPoster] = useState(
    playerItem?.snippet?.thumbnails?.high?.url,
  );
  const [showPlayerControls, setShowPlayerControls] = useState(true);
  const [artistData, setArtistData] = useState<TArtist[]>();
  const [showArtistModal, setShowArtistModal] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<DownloadProgress>();
  const [isBackground, setIsBackground] = useState(false);
  const [tabBarHeight, setTabBarHeight] = useState<number>();
  const [isLoading, setIsLoading] = useState(false);
  const [isLock, setIsLock] = useState(false);

  const toggleBackground = useCallback(async () => {
    let playing = BackgroundJob.isRunning();
    playing = !playing;
    if (playing) {
      try {
        console.info('Trying to start background service');
        await BackgroundJob.start(taskRandom, options);
        console.info('Successful start!');
      } catch (e) {
        console.info('Error', e);
      }
    } else {
      console.info('Stop background service');
      await BackgroundJob.stop();
    }
  }, []);

  const handleAppStateChange = async (nextAppState: AppStateStatus) => {
    if (nextAppState === 'background') {
      setShowPlayerControls(false);
      setIsBackground(true);
    }
    if (nextAppState === 'active') {
      setShowPlayerControls(true);
      setIsBackground(false);
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );

    enableMusicControl();

    return () => {
      subscription.remove();
    };
  }, []);

  useLayoutEffect(() => {
    if (isFullScreen) {
      ImmersiveMode.setBarMode('FullSticky');
      ImmersiveMode.fullLayout(true);
      Orientation.lockToLandscape();
    } else {
      ImmersiveMode.setBarMode('Normal');
      ImmersiveMode.fullLayout(false);
      Orientation.lockToPortrait();
    }
  }, [isFullScreen]);

  const selectedPlaylist = useMemo(
    () => playlist?.find(item => item.isSelected),
    [playlist],
  );

  const allPlaylistData = useMemo(() => {
    const filterEntries = Object.entries(searchMapData).filter(([key]) =>
      selectedPlaylist?.selectedItems?.some(someItem => someItem === key),
    );
    const filterItems = Object.fromEntries(filterEntries);
    return Object.values(filterItems)
      .map(item => item[filter]?.contents)
      .flat();
  }, [selectedPlaylist, searchMapData, filter]);

  const downloadedPlaylistData = useMemo(() => {
    return allPlaylistData
      .filter(item => item?.musicPath)
      .sort(
        (a, b) =>
          Number(a?.downloadedTimeStamp ?? 0) -
          Number(b?.downloadedTimeStamp ?? 0),
      );
  }, [allPlaylistData]);

  const allData = useMemo(() => {
    if (!searchMapData) {
      return;
    }
    return Object.values(searchMapData)
      .map(item => item?.[filter]?.contents)
      .flat();
  }, [searchMapData, filter]);

  const showSelected = useMemo(() => {
    return allData?.some(item => item?.isSelected);
  }, [allData]);

  const runShuffleGenerator = useCallback(() => {
    if (playlistIsOn) {
      switch (refScreenId.current) {
        case 'downloaded':
          nextShuffleItem.current = shuffleGenerator(
            downloadedPlaylistData.filter(
              filterItem =>
                filterItem?.videoId !== refCurrentItemPlaying.current?.videoId,
            ),
          );
          break;
        case 'home':
          nextShuffleItem.current = shuffleGenerator(
            allPlaylistData.filter(
              filterItem =>
                filterItem?.videoId !== refCurrentItemPlaying.current?.videoId,
            ),
          );
          break;
      }
    }
  }, [allPlaylistData, downloadedPlaylistData, playlistIsOn]);

  useEffect(() => {
    runShuffleGenerator();
  }, [playlist, runShuffleGenerator]);

  const getMetaData = useCallback((itemParam: SearchDataItemsInterface) => {
    const currentMusic = itemParam;
    const {album, artist, length} = currentMusic?.snippet ?? {};
    const duration = getDuration?.(length);
    const thumbnail = currentMusic?.snippet?.thumbnails?.high?.url;
    const title = htmlUnescape(currentMusic?.snippet?.title ?? '');
    const isDownloaded = Boolean(currentMusic?.musicPath);

    if (!title) {
      return;
    }

    return {
      artist,
      title,
      thumbnail,
      album,
      isDownloaded,
      duration,
    };
  }, []);

  const metaData = useMemo(() => {
    const currentMusic = player?.item;

    if (!currentMusic) {
      return;
    }

    return {
      ...getMetaData?.(currentMusic),
    };
  }, [getMetaData, player?.item]);

  const videoPlayer = useVideoPlayer(
    {
      uri: player?.url ?? '',
      metadata: {
        artist: metaData?.artist,
        title: metaData?.title,
        artwork: metaData?.thumbnail,
      },
    },
    playerParam => {
      playerParam.staysActiveInBackground = true;
      // playerParam.loop = true;
      playerParam.timeUpdateEventInterval = 1;
      playerParam.play();
      playerParam.audioMixingMode = 'mixWithOthers';
      playerParam.addListener('statusChange', data => {
        setIsLoading(data.status !== 'readyToPlay' && data.status !== 'loading');
        setIsBuffering(data.status !== 'readyToPlay');
      });
      playerParam.addListener('playToEnd', async () => {
        toggleBackground();
        const url = await handleEnd();
        playerParam.replace({
          uri: url,
          metadata: {
            artist: metaData?.artist,
            title: metaData?.title,
            artwork: metaData?.thumbnail,
          },
        });
      });
      playerParam.addListener('playingChange', event => {
        MusicControl.updatePlayback({
          state: event.isPlaying
            ? MusicControl.STATE_PLAYING
            : MusicControl.STATE_PAUSED,
          elapsedTime: playerParam.currentTime,
        });
      });
      MusicControl.updatePlayback({
        state: MusicControl.STATE_PLAYING,
        elapsedTime: playerParam.currentTime,
      });
    },
  );

  const getEntries = useCallback(
    (
      value: {
        [key in TFilter]: {
          contents?: SearchDataItemsInterface[];
          continuation?: string;
        };
      },
      content: SearchDataItemsInterface,
      otherContent?: SearchDataItemsInterface,
    ) => {
      return Object.entries(value).map(entry2 => {
        const [key, mapValue] = entry2;
        mapValue.contents = updateContent(
          content,
          mapValue.contents,
          otherContent,
        );
        return [key, mapValue];
      });
    },
    [],
  );

  const setContentsData = useCallback(
    (
      content: SearchDataItemsInterface,
      otherContent?: SearchDataItemsInterface,
    ) => {
      setSearchMapData(prevData => {
        const newSearchMapData = Object.fromEntries(
          Object.entries(prevData).map(entry => {
            const [key, value] = entry;
            const entries = getEntries(value, content, otherContent);
            const newValue = Object.fromEntries(entries);
            return [key, newValue];
          }),
        );
        return newSearchMapData;
      });
    },
    [setSearchMapData, getEntries],
  );

  const handlePlayer = useCallback(
    (isPlaying: boolean) => {
      isPlaying ? videoPlayer.play() : videoPlayer.pause();
      setPlayer?.(prev => {
        setContentsData?.({
          ...prev?.item,
          isPlaying,
        });
        return {
          ...prev,
          status: isPlaying ? 'playing' : 'pause',
          item: {
            ...prev?.item,
            isPlaying,
          },
        };
      });
      MusicControl.updatePlayback({
        state: isPlaying
          ? MusicControl.STATE_PLAYING
          : MusicControl.STATE_PAUSED,
        elapsedTime: videoPlayer.currentTime,
      });
    },
    [setContentsData, videoPlayer],
  );

  const resetData = useCallback(() => {
    refCurrentTrackCounter.current = 0;
    const resetObject = {
      isPlaying: undefined,
      isSelected: 0,
      isDownloading: false,
    };
    setContentsData?.(resetObject, resetObject);
    refIsPlaying.current = false;
    setPlayer(undefined);
    setIsPlayerFullScreen(false);
    reftryCount.current = 0;
    setSeekTime(0);
    MusicControl.resetNowPlaying();
  }, [setContentsData]);

  const getInfo = useCallback(
    async (videoId?: string) => {
      const isAudioOnly = !showVideo;
      const url = await (await fetch(`${WATCH_URL}${videoId}`)).json();

      return {
        url,
        isAudioOnly,
      };
    },
    [showVideo],
  );

  const getCurrentData = useCallback(() => {
    if (!searchText) {
      return undefined;
    }
    return searchMapData[searchText]?.[filter];
  }, [searchText, searchMapData, filter]);

  const contentsData = useMemo(() => {
    return getCurrentData()?.contents;
  }, [getCurrentData]);

  const downloadedData = useMemo(() => {
    if (!searchMapData) {
      return;
    }
    return Object.values(searchMapData)
      .map(item => item[filter]?.contents)
      .flat()
      .filter(item => item?.musicPath)
      .sort(
        (a, b) =>
          Number(a?.downloadedTimeStamp ?? 0) -
          Number(b?.downloadedTimeStamp ?? 0),
      ) as SearchDataItemsInterface[];
  }, [searchMapData, filter]);

  const downloadedDataFilter = useMemo(() => {
    return downloadedData?.filter(
      item =>
        item.searchText === downloadedSearchText ||
        item.snippet?.artist
          ?.toLocaleLowerCase()
          .includes(downloadedSearchText ?? '') ||
        item.snippet?.title
          ?.toLocaleLowerCase()
          .includes(downloadedSearchText ?? '') ||
        item.snippet?.album
          ?.toLocaleLowerCase()
          .includes(downloadedSearchText ?? ''),
    );
  }, [downloadedData, downloadedSearchText]);

  const getNextVideoId = (videoId?: string, isNext?: boolean) => {
    let data = contentsData;
    if (refScreenId.current === 'downloaded') {
      data = downloadedDataFilter;
    }
    const activeVideo = data?.find(item => item.isPlaying);
    const activeVideoId = activeVideo?.videoId;
    const currentIndex = data?.findIndex(
      item => item.videoId === (videoId ?? activeVideoId),
    );
    const nextPlayVideo =
      isNext === false
        ? data?.[currentIndex! - 1] ?? data?.[0]
        : data?.[currentIndex! + 1] ?? data?.[0];
    let nextPlayVideoId = nextPlayVideo?.videoId;
    const previousScrollIndex = currentIndex! <= 0 ? 0 : currentIndex! - 1;
    if (!shuffleIsOn && !playlistIsOn) {
      try {
        refFlashList.current?.[refScreenId.current!]?.scrollToIndex({
          viewPosition: 0.5, // 0 places it at the top, 1 at the bottom, and 0.5 centered in the middle
          index:
            isNext === false ? previousScrollIndex : (currentIndex ?? 0) + 1,
        });
      } catch (error) {
        console.error({error});
      }
    }
    let musicPath = nextPlayVideo?.musicPath;
    let nextVideoSearchText = nextPlayVideo?.searchText;
    let title = nextPlayVideo?.snippet?.title;
    let nextPoster = nextPlayVideo?.snippet?.thumbnails?.high?.url;
    let nextItem = nextPlayVideo;
    if (shuffleIsOn && playlistIsOn) {
      const shuffleItem = nextShuffleItem.current?.next();
      if (!shuffleItem?.done) {
        nextPlayVideoId = shuffleItem?.value?.videoId;
        musicPath = shuffleItem?.value?.musicPath;
        nextVideoSearchText = shuffleItem?.value?.searchText;
        title = shuffleItem?.value?.snippet?.title;
        nextPoster = shuffleItem?.value?.snippet?.thumbnails?.high?.url;
        nextItem = shuffleItem?.value ?? {};
        refCurrentItemPlaying.current = shuffleItem?.value;
      }
      if (shuffleItem?.done) {
        Alert.alert('', 'Shuffle is done.');
      }
    }
    if (!shuffleIsOn && playlistIsOn) {
      let playlistIndex = 0;
      switch (refScreenId.current) {
        case 'home':
          playlistIndex = allPlaylistData.findIndex(
            item => refCurrentItemPlaying.current?.videoId === item?.videoId,
          );
          nextItem = allPlaylistData?.[playlistIndex + 1];
          nextPlayVideoId = nextItem?.videoId;
          musicPath = nextItem?.musicPath;
          nextVideoSearchText = nextItem?.searchText;
          title = nextItem?.snippet?.title;
          nextPoster = nextItem?.snippet?.thumbnails?.high?.url;
          break;
        case 'downloaded':
          playlistIndex = downloadedPlaylistData.findIndex(
            item => refCurrentItemPlaying.current?.videoId === item?.videoId,
          );
          nextItem = downloadedPlaylistData?.[playlistIndex + 1];
          nextPlayVideoId = nextItem?.videoId;
          musicPath = nextItem?.musicPath;
          nextVideoSearchText = nextItem?.searchText;
          title = nextItem?.snippet?.title;
          nextPoster = nextItem?.snippet?.thumbnails?.high?.url;
          break;
      }
      if (!nextItem) {
        Alert.alert('', 'Playlist is done.');
      }
      refCurrentItemPlaying.current = nextItem;
      refFlashList.current?.[refScreenId.current ?? '']?.scrollToIndex({
        viewPosition: 0.5, // 0 places it at the top, 1 at the bottom, and 0.5 centered in the middle
        index: playlistIndex + 1,
      });
    } else {
      refCurrentItemPlaying.current = nextPlayVideo;
    }

    if (autoDownload) {
      downloadMusic(nextItem);
    }
    return {
      nextPlayVideoId,
      musicPath,
      searchText: nextVideoSearchText,
      title,
      nextPoster,
      nextItem,
    };
  };

  const downloadMusic = async (
    item?: SearchDataItemsInterface,
    isDownloadQueue?: boolean,
  ) => {
    try {
      const {
        isDownloading,
        musicPath,
        videoId,
        searchText: searchTextDownload,
        snippet,
      } = item ?? getCurrentPlaying();
      if (isStorageGranted && !isDownloading && !musicPath) {
        refDownloadItem.current = item;
        const title = `${cleanTitle(snippet?.title)}`;
        refMusicPath.current = getMusicPath({
          title,
          searchTextDownload,
        });

        const updateData = (path: string) => {
          setContentsData?.({
            videoId,
            musicPath: path,
            isDownloading: false,
            downloadedTimeStamp: Date.now(),
            downloadQueue: undefined,
            isVideo: showVideo,
          });

          if (refRNFetchBlob.current[title]) {
            refRNFetchBlob.current = {
              ...refRNFetchBlob.current,
              [title]: {
                ...refRNFetchBlob.current[title],
                isDownloaded: true,
              },
            };
          }
        };

        const noSizeUpdate = async (path: string) => {
          await ReactNativeBlobUtil.fs.unlink(path);
          setContentsData?.({
            videoId,
            musicPath: undefined,
            isDownloading: undefined,
            downloadQueue: undefined,
            isVideo: showVideo,
          });
        };

        try {
          const {size} = await ReactNativeBlobUtil.fs.stat(
            refMusicPath.current,
          );
          if (size) {
            updateData(refMusicPath.current);
          } else {
            noSizeUpdate(refMusicPath.current);
          }
        } catch (e) {
          const androidVersion = Number((Platform.constants as any).Release);

          const config: ReactNativeBlobUtilConfig = {
            path: refMusicPath.current,
            addAndroidDownloads:
              isBackground && androidVersion > 11
                ? {
                    path: refMusicPath.current,
                    useDownloadManager: true,
                  }
                : undefined,
          };

          setContentsData?.({
            videoId,
            isDownloading: true,
          });

          const url = await downloadFormatUrl(videoId);
          const fetchResult = ReactNativeBlobUtil.config(config).fetch(
            'GET',
            url,
          );

          fetchResult.catch(error => {
            console.info(`Error fetchResult: ${error}`);
            abortDownload(item!);
            if (videoId) {
              delete downloadProgress?.[videoId];
              setDownloadProgress({
                ...downloadProgress,
              });
            }
          });

          fetchResult.then(async value => {
            console.info(`path: ${value.path()}`);
            const {size} = await ReactNativeBlobUtil.fs.stat(value.path());
            if (size) {
              updateData(value.path());
            } else {
              noSizeUpdate(value.path());
            }

            if (isDownloadQueue) {
              const currentIndex = downloadQueueData.findIndex(
                findIndexItem => findIndexItem.videoId === videoId,
              );
              const nextQueue = downloadQueueData[currentIndex + 1];

              if (nextQueue) {
                downloadMusic(nextQueue, true);
              }
            }
            if (videoId) {
              delete downloadProgress?.[videoId];
              setDownloadProgress({
                ...downloadProgress,
              });
            }
          });

          fetchResult.progress((received, total) => {
            const currentProgress = Number(received) / Number(total);
            setDownloadProgress(prev => {
              if (!videoId) {
                return prev;
              }
              return {
                ...prev,
                [videoId]: currentProgress,
              };
            });
          });

          refRNFetchBlob.current[title] = {
            fetch: fetchResult,
            musicPath: refMusicPath.current,
            isDownloaded: false,
          };
        }
      }
    } catch (error) {
      console.info(`Error downloadMusic: ${error}`);
    }
  };

  const playNext = async (videoId?: string, type?: 'next' | 'previous') => {
    setIsBuffering(true);
    videoPlayer.pause();
    toggleBackground();
    const {nextItem, nextPlayVideoId} = getNextVideoId(
      videoId,
      type === 'next',
    );
    const info = !nextItem?.musicPath ? await getInfo(nextItem?.videoId) : undefined;

    setPlayer({
      ...player,
      ...getMetaData(nextItem ?? {}),
      item: {
        ...nextItem,
        isPlaying: true,
        isVideo: !info?.isAudioOnly,
      },
      url: nextItem?.musicPath ?? info?.url,
    });
    setContentsData(
      {
        videoId: nextPlayVideoId,
        isPlaying: true,
      },
      {
        isPlaying: undefined,
      },
    );
  };

  useEffect(() => {
    MusicControl.on(Command.play, () => {
      handlePlayer(true);
    });

    MusicControl.on(Command.pause, () => {
      handlePlayer(false);
    });

    MusicControl.on(Command.seek, position => {
      videoPlayer.currentTime = position;
      MusicControl.updatePlayback({
        elapsedTime: position,
      });
    });

    MusicControl.on(Command.stop, () => {
      resetData();
    });
    MusicControl.on(Command.previousTrack, () => {
      const videoId = refCurrentItemPlaying.current?.videoId;
      playNext(videoId, 'previous');
    });

    MusicControl.on(Command.nextTrack, () => {
      const videoId = refCurrentItemPlaying.current?.videoId;
      playNext(videoId, 'next');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoPlayer]);

  const getInfoUrl = useCallback(
    async (videoId?: string) => {
      if (!videoId) {
        return;
      }
      let path = {
        url: '',
        isAudioOnly: false,
      };
      if (player?.item?.musicPath) {
        path.url = player?.item?.musicPath;
      } else {
        const videoInfo = await getInfo(videoId);
        path.url = videoInfo?.url;
      }
      setPlayer(prev => ({
        ...prev,
        url: path.url,
        item: {
          ...prev?.item,
        },
      }));
    },
    [getInfo, player?.item?.musicPath],
  )
  ;

  const deleteExistingAPK = useCallback(async () => {
    try {
      const path = `${downloadDirectory.storagePath}/${APP_TITLE}/mango-music.apk`;
      await ReactNativeBlobUtil.fs.unlink(path);
    } catch (error) {
      console.info('APK does not exist');
    }
  }, [downloadDirectory.storagePath]);

  const abortDownload = useCallback(
    (itemParams: SearchDataItemsInterface) => {
      Object.values(refRNFetchBlob.current).forEach(item => {
        if (!item.isDownloaded) {
          item.fetch.cancel();

          if (item.musicPath) {
            ReactNativeBlobUtil.fs.unlink(item.musicPath);
          }
        }
      });
      setContentsData?.({
        videoId: itemParams?.videoId,
        isDownloading: false,
      });
    },
    [setContentsData],
  );
  useEffect(() => {
    nodejs.start('main.js');
    nodejs.channel.addListener('message', msg => {
      console.info(msg);
      if (msg.includes('Error download')) {
        abortDownload(refDownloadItem.current!);
      }
      if (msg.includes('Error statusCode 410')) {
        abortDownload(refDownloadItem.current!);
        Alert.alert('Needs login.');
      }
      if (msg.includes('Error watch')) {
        Alert.alert(msg);
      }
    });

    changeNavigationBarColor('black');
    resetData();
    deleteExistingAPK();

    fetch(
      'https://raw.githubusercontent.com/mang0apps/mango-music-apk/main/version.txt',
    )
      .then(res => res.text())
      .then(data => {
        if (data !== DeviceInfo.getVersion()) {
          setShowUpdateBanner(true);
          setNewVersion(data);
        }
      });

    BatteryOptEnabled().then((isEnabled: boolean) => {
      if (isEnabled) {
        RequestDisableOptimization();
      }
    });
  }, [abortDownload, deleteExistingAPK, resetData]);

  const getVideoCurrentTime = async () => {
    setIsFullScreen(false);
    setIsLock(false);
  };

  useEffect(() => {
    const requestStoragePermission = async () => {
      const ApiVersion = Platform.Version as number;
      const permission: Permission[] = [];
      if (ApiVersion >= 33) {
        permission.push(PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO);
      } else {
        const lowerVersion = [
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        ];
        permission.push(...lowerVersion);
      }
      try {
        const granted = await PermissionsAndroid.requestMultiple(permission);
        if (
          !Object.values(granted).some(
            value => value === 'denied' || value === 'never_ask_again',
          )
        ) {
          setIsStorageGranted(true);
        } else {
          setIsStorageGranted(false);
        }
      } catch (err) {
        console.warn(err);
      }
    };

    requestStoragePermission();
  }, [setIsStorageGranted]);

  const appTitle = useCallback(() => {
    const hasAppTitle = downloadDirectory.storagePath.includes(APP_TITLE);
    return hasAppTitle ? '' : `/${APP_TITLE}`;
  }, [downloadDirectory.storagePath]);

  const getMusicPath = useCallback(
    ({
      title,
      searchTextDownload,
    }: {
      title: string;
      searchTextDownload?: string;
    }) =>
      `${
        downloadDirectory.storagePath
      }${appTitle()}/${searchTextDownload}/${cleanTitle(title)}${
        filter === 'videos' ? '_v' : ''
      }.mp4`,
    [appTitle, downloadDirectory.storagePath, filter],
  );

  const cleanTitle = (title?: string) => {
    return title?.replace(/[^\w\s]/gi, '');
  };

  const downloadFormatUrl = async (videoId?: string) => {
    if (!showVideo) {
      return `${DOWNLOAD_URL}${videoId}?audioOnly=${!showVideo}`;
    }
    return (await getInfo(videoId)).url;
  };

  const allSearchData = useMemo(
    () =>
      Object.values(searchMapData)
        .map(item => item[filter]?.contents)
        .flat()
        .sort(
          (a, b) =>
            Number(a?.downloadedTimeStamp ?? 0) -
            Number(b?.downloadedTimeStamp ?? 0),
        ) as SearchDataItemsInterface[],
    [filter, searchMapData],
  );

  const downloadQueueData = useMemo(() => {
    return allSearchData
      .filter(item => item?.downloadQueue && !item.musicPath)
      .sort((a, b) => a.downloadQueue! - b.downloadQueue!);
  }, [allSearchData]);

  const firstDownloadQueue = useMemo(
    () => downloadQueueData.find(item => item.downloadQueue),
    [downloadQueueData],
  );

  const hardwareBackPressReturnTrue = () => true;

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (showSelected) {
          setContentsData(
            {
              isSelected: 0,
            },
            {
              isSelected: 0,
            },
          );
          return hardwareBackPressReturnTrue();
        }
        if (isFullScreen) {
          getVideoCurrentTime();
          return hardwareBackPressReturnTrue();
        }
        if (isPlayerFullScreen) {
          setIsPlayerFullScreen(false);
          return hardwareBackPressReturnTrue();
        }

        if (isSearchModalOpen) {
          setIsSearchModalOpen(false);
          Keyboard.dismiss();
        } else {
          Alert.alert('', 'Are you sure you want to exit the app?', [
            {
              text: 'Cancel',
              onPress: () => null,
              style: 'cancel',
            },
            {text: 'YES', onPress: () => BackHandler.exitApp()},
          ]);
        }
        return hardwareBackPressReturnTrue();
      },
    );
    return () => {
      backHandler.remove();
    };
  }, [
    isSearchModalOpen,
    isPlayerFullScreen,
    isFullScreen,
    showSelected,
    setContentsData,
  ]);

  const continuationData = useMemo(() => {
    return getCurrentData()?.continuation;
  }, [getCurrentData]);

  const getCurrentPlaying = useCallback(() => {
    return contentsData?.find(
      item => item.isPlaying,
    ) as SearchDataItemsInterface;
  }, [contentsData]);

  const updateContent = (
    content: SearchDataItemsInterface,
    contents?: SearchDataItemsInterface[],
    otherContent?: SearchDataItemsInterface,
  ) => {
    return contents?.map(item => {
      return item.videoId === content.videoId
        ? {
            ...item,
            ...content,
          }
        : otherContent
        ? {
            ...item,
            ...otherContent,
          }
        : item;
    });
  };

  const getDuration = (musicLength?: string) => {
    const split = musicLength?.split(':');
    let [hours, minutes, seconds] = split ?? [];
    if (split?.length === 2) {
      hours = '0';
      minutes = split[0];
      seconds = split[1];
    }
    if (split?.length === 1) {
      hours = '0';
      minutes = '0';
      seconds = split[0];
    }
    const hourToSecond = Number(hours) * 60 * 60;
    const minuteToSecond = Number(minutes) * 60;
    return hourToSecond + minuteToSecond + Number(seconds);
  };

  const getContent = useCallback(
    (videoId?: string) => {
      return Object.values(searchMapData[filter])
        .map(item => item.contents)
        .flat()
        .find(item => item?.videoId === videoId);
    },
    [filter, searchMapData],
  );

  const setContentsDataArray = (contents?: SearchDataItemsInterface[]) => {
    if (!searchText) {
      return undefined;
    }
    setSearchMapData(prev => {
      return {
        ...prev,
        [searchText]: {
          ...prev[searchText],
          [filter]: {
            contents,
            continuation: continuationData,
          },
        },
      };
    });
  };

  const readFolder = async ({
    searchTextParam,
    contents,
    continuation,
    filterParam,
  }: {
    searchTextParam: string;
    contents?: SearchDataItemsInterface[];
    continuation?: string;
    filterParam?: TFilter;
  }) => {
    try {
      const downloadedFiles = await ReactNativeBlobUtil.fs.ls(
        `${downloadDirectory.storagePath}${appTitle()}/${searchTextParam}`,
      );
      contents = contents?.map(item => ({
        ...item,
        musicPath: downloadedFiles.find(
          file =>
            file ===
            `${cleanTitle(item.snippet?.title)}${
              filterParam === 'videos' ? '_v' : ''
            }.mp4`,
        )
          ? getMusicPath({
              searchTextDownload: searchTextParam,
              title: item.snippet?.title ?? '',
            })
          : undefined,
      }));
    } catch (error) {
      console.info({error});
    }
    setSearchMapData(prev => ({
      ...prev,
      [searchTextParam]: {
        ...prev[searchTextParam],
        [filterParam ?? filter]: {
          contents,
          continuation,
        },
      },
    }));
  };

  const updateContents = ({
    response,
    append = false,
    input,
    filterParam,
  }: {
    response: TMusicSearch;
    append?: boolean;
    input?: string;
    filterParam?: TFilter;
  }) => {
    let {contents, continuation} = response ?? {};
    contents = contents?.map(item => ({
      ...item,
      searchText: input ?? searchText,
    })) as SearchDataItemsInterface[];
    if (append && contentsData) {
      const currentContentMap: Map<string, SearchDataItemsInterface> =
        contentsData.reduce((accumulator, currentValue) => {
          accumulator.set(currentValue.snippet?.title, currentValue);
          return accumulator;
        }, new Map());
      contents?.forEach(item => {
        if (!currentContentMap.get(item.snippet?.title!)) {
          currentContentMap.set(item.snippet?.title!, item);
        }
      });
      contents = Object.values(Object.fromEntries(currentContentMap));
    } else {
      const contentResponseMap = contents?.reduce(
        (accumulator, currentValue) => {
          if (!accumulator.get(currentValue.snippet?.title)) {
            accumulator.set(currentValue.snippet?.title, currentValue);
          }
          return accumulator;
        },
        new Map(),
      );
      contents = Object.values(Object.fromEntries(contentResponseMap));
    }
    const contentMap = contents?.reduce((accumulator, currentValue) => {
      accumulator.set(currentValue.videoId, currentValue); // handle unique items
      return accumulator;
    }, new Map());
    const uniqueItems: SearchDataItemsInterface[] = Object.values(
      Object.fromEntries(contentMap),
    );
    contents = uniqueItems;
    setIsSearchModalOpen(false);

    if (!append && refScreenId?.current) {
      refFlashList.current?.[refScreenId.current]?.scrollToIndex({
        viewPosition: 0, // 0 places it at the top, 1 at the bottom, and 0.5 centered in the middle
        index: 0,
      });
    }

    if (!searchMapData[(input ?? searchText)!]) {
      setSearchHistory(prev => [
        {
          id: uid(),
          name: String(input ?? searchText),
        },
        ...prev,
      ]);
    }
    readFolder({
      searchTextParam: input ?? searchText ?? '',
      contents,
      continuation,
      filterParam,
    });
  };

  const fetchMusicSearchAndUpdate = async ({
    browseId,
    filterParam,
    query,
    params,
  }: {
    query?: string;
    filterParam?: TFilter;
    browseId?: string;
    params?: string;
  }) => {
    try {
      const response = await fetchMusicSearch<TMusicSearch>({
        query: (query ?? searchText) as string,
        filter: filterParam,
        browseId,
        params,
      });
      updateContents({
        response,
        input: query,
        filterParam,
      });
    } catch (error) {
      console.error(`Error fetchMusicSearchAndUpdate: ${error}`);
      Alert.alert('', `${error}`);
    } finally {
      setShowBottomSpinner(false);
      setShowArtistModal(false);
    }
  };

  const onSubmitEditingSearch = async (
    input?: string,
    filterParam?: TFilter,
    browseId?: string,
  ) => {
    if (input || searchText !== '') {
      Keyboard.dismiss();
      try {
        if (!refIsFetchingData.current) {
          refIsFetchingData.current = true;
          if (filterParam === 'browse') {
            const response = await songsApi({
              query: input,
            });
            updateContents({
              response,
              input,
              filterParam,
            });
            setShowBottomSpinner(false);
            refIsFetchingData.current = false;
            setSuggestions(undefined);
            setShowArtistModal(false);
            setArtistData(undefined);
            return;
          }
          if (
            (filterParam === 'artists' || filterParam === 'videos') &&
            !browseId
          ) {
            let data = await fetchArtist({query: input ?? searchText});
            if (!data) {
              setShowBottomSpinner(false);
              refIsFetchingData.current = false;
              return Alert.alert('', 'No artist found.');
            }
            if (!Array.isArray(data)) {
              setSearchText(data?.correctedQueryEndpoint?.query);
              data = await fetchArtist({
                query: data?.correctedQueryEndpoint?.query,
              });
            }
            setArtistData(data as TArtist[]);
            setShowBottomSpinner(false);
            refIsFetchingData.current = false;
            setSuggestions(undefined);
            setShowBottomSpinner?.(false);
            setShowArtistModal(true);
            setIsSearchModalOpen(true);
            return;
          }
          await fetchMusicSearchAndUpdate({
            browseId,
            filterParam: filterParam ?? filter,
            query: input,
          });
        }
      } catch (error) {
        console.error(`Error onSubmitEditingSearch: ${error}`);
        Alert.alert('', `${error}`);
      }
      refIsFetchingData.current = false;
      setSuggestions(undefined);
      setShowArtistModal(false);
      setArtistData(undefined);
      setShowBottomSpinner(false);
    }
  };

  const removeQueue = (videoId?: string) => {
    setContentsData?.({
      videoId: videoId,
      downloadQueue: undefined,
    });
  };

  const handleSettingsModal = () => {
    setShowSettingModal(!showSettingModal);
  };

  const debounceEndReach = debounce(async () => {
    if (!refIsFetchingData.current) {
      try {
        refIsFetchingData.current = true;
        let response: TMusicSearch | undefined;
        if (filter === 'browse') {
          response = await songsApi({
            continuation: continuationData,
          });
        } else {
          response = await fetchContinuation<TMusicSearch>({
            continuation: continuationData,
            filter,
          });
        }
        updateContents({
          response,
          append: true,
        });
        refIsFetchingData.current = false;
      } catch (error) {
        Alert.alert(`Error handleEndReach: ${error}`);
      }
      setShowBottomSpinner(false);
    }
  }, 300);

  const handleEndReach = () => {
    if (continuationData) {
      setShowBottomSpinner(true);
      debounceEndReach(undefined);
    }
  };

  const handleSelected = (
    value: boolean,
    videoId?: string,
    routeName?: string,
  ) => {
    setSelectedRouteName(routeName);
    if (!allData) {
      return;
    }
    const copySearchData = [...allData];
    const lastCount = copySearchData?.sort(
      (a, b) => b?.isSelected! - a?.isSelected!,
    )[0]?.isSelected;
    const selectedCount = lastCount ? lastCount + 1 : 1;
    setContentsData?.({
      videoId,
      isSelected: value ? selectedCount : 0,
    });
  };

  const onPressCard = async (
    item?: SearchDataItemsInterface,
    routeName?: string,
  ) => {
    const {isSelected, isPlaying: isPlayingParam, videoId} = item || {};
    if (showSelected) {
      const checkSelected = Boolean(isSelected);
      handleSelected(!checkSelected, videoId, routeName);
      return;
    }
    refIsCardClick.current = true;
    if (isPlayingParam) {
      refIsCardClick.current = false;
      refIsPlaying.current = false;
    } else if (isPlayingParam === false) {
      refIsPlaying.current = true;
    } else if (isPlayingParam === undefined) {
      refIsPlaying.current = true;
      refCurrentTrackCounter.current = undefined;
      refCurrentItemPlaying.current = item;
    }
    const currentContent = getContent(videoId);
    setContentsData?.(
      {
        ...currentContent,
        isPlaying: !isPlayingParam,
      },
      {
        isPlaying: undefined,
      },
    );
  };

  const handleOpenModal = (value: boolean) => {
    if (!value) {
      Keyboard.dismiss();
    }
    setIsSearchModalOpen(value);
  };

  const handleClickHistory = (name: string) => {
    handleOpenModal(false);
    setSearchText(name);
    if (refScreenId?.current) {
      refFlashList.current?.[refScreenId.current]?.scrollToIndex({
        viewPosition: 0, // 0 places it at the top, 1 at the bottom, and 0.5 centered in the middle
        index: 0,
        animated: false,
      });
    }
  };

  const handleResetTextInput = () => {
    setPlaylistIsOn(false);
    setShuffleIsOn(false);
    setSearchText('');
    setSuggestions(undefined);
    setShowArtistModal(false);
  };

  const resetDownloadedSearchText = () => {
    setPlaylistIsOn(false);
    setShuffleIsOn(false);
    setDownloadedSearchText('');
  };

  const handleLongPress = (videoId?: string, routeName?: string) => {
    handleSelected(true, videoId, routeName);
  };

  const handleOnPress = async (value: TPlayerStatus) => {
    switch (value) {
      case 'playing':
        handlePlayer(true);
        break;

      case 'pause':
        handlePlayer(false);
        break;

      case 'stop':
        setPlayer?.(undefined);
        resetData();
        break;
    }
  };

  const startDownloadQueue = () => {
    downloadMusic(firstDownloadQueue, true);
  };

  const handleEnd = async () => {
    if (playerItem?.musicPath) {
      refIsEnd.current = true;
    }
    const {nextPlayVideoId, nextPoster, musicPath, nextItem} = getNextVideoId();
    setPoster(nextPoster);
    const url = musicPath ?? (await getInfo(nextItem?.videoId)).url;
    setContentsData?.(
      {
        videoId: nextPlayVideoId,
        isPlaying: true,
      },
      {
        isPlaying: undefined,
      },
    );
    const returnMetaData = {
      ...getMetaData?.(nextItem || {}),
    };
    const data = {
      ...player,
      ...returnMetaData,
      item: {
        ...nextItem,
        isPlaying: true,
        isVideo: showVideo,
      },
      url,
    };
    setPlayer(data);
    refIsEnd.current = false;
    setSeekTime(0);
    MusicControl.updatePlayback({
      elapsedTime: 0,
    });
    return url;
  };

  const enableMusicControl = () => {
    MusicControl.enableControl('play', true);
    MusicControl.enableControl('pause', true);
    MusicControl.enableControl('stop', true);
    MusicControl.enableControl('seek', true);
    MusicControl.enableControl('nextTrack', true);
    MusicControl.enableControl('previousTrack', true);
    MusicControl.enableControl('changePlaybackPosition', true);
  };

  const updateSearchHistoryToFirst = (name: string) => {
    setSearchHistory(prev => {
      const currentItem = prev.filter(item => item.name === name);
      return [...currentItem, ...prev.filter(item => item.name !== name)];
    });
  };

  const searchHistoryWithDownload = useMemo<TSuggestion[]>(() => {
    const searchHistoryWithDownloadData = allData
      ?.filter(item => item?.musicPath)
      .map(item => ({
        id: searchHistory.find(findItem => findItem.name === item?.searchText)
          ?.id,
        name: item?.searchText ?? '',
      }))
      .reduce((accumulator, currentValue) => {
        accumulator.set(currentValue.id, currentValue);
        return accumulator;
      }, new Map());

    if (!searchHistoryWithDownloadData) {
      return [];
    }
    return Object.values(Object.fromEntries(searchHistoryWithDownloadData));
  }, [allData, searchHistory]);

  return {
    downloadedData,
    contentsData,
    refFlashList,
    refScreenId,
    downloadedDataFilter,
    showSelected,
    allData,
    selectedRouteName,
    refCurrentItemPlaying,
    newVersion,
    downloadQueueData,
    refDownloadItem,
    refIsEnd,
    refYTCurrentTime,
    refOneTimeSeek,
    refIsCameFromFullScreen,
    showPlayerControls,
    showArtistModal,
    selectedPlaylist,
    allPlaylistData,
    downloadedPlaylistData,
    nextShuffleItem,
    refCurrentTime,
    videoPlayer,
    searchHistoryWithDownload,
    getInfo,
    getInfoUrl,
    updateSearchHistoryToFirst,
    setShowArtistModal,
    handleEnd,
    getDuration,
    startDownloadQueue,
    removeQueue,
    getMetaData,
    playNext,
    getCurrentPlaying,
    getContent,
    getNextVideoId,
    handleOnPress,
    setContentsDataArray,
    onSubmitEditingSearch,
    abortDownload,
    handleSettingsModal,
    handleEndReach,
    onPressCard,
    handleClickHistory,
    handleResetTextInput,
    handleOpenModal,
    handleSelected,
    downloadMusic,
    setContentsData,
    resetData,
    resetDownloadedSearchText,
    handleLongPress,
    handlePlayer,
    runShuffleGenerator,
    enableMusicControl,
    toggleBackground,
    searchHistory,
    setSearchHistory,
    suggestions,
    setSuggestions,
    searchText,
    setSearchText,
    showBottomSpinner,
    setShowBottomSpinner,
    isSearchModalOpen,
    setIsSearchModalOpen,
    showSettingModal,
    setShowSettingModal,
    downloadDirectory,
    setDownloadDirectory,
    autoDownload,
    setAutoDownload,
    showPlaylistModal,
    setShowPlaylistModal,
    downloadedSearchText,
    setDownloadedSearchText,
    player,
    setPlayer,
    searchMapData,
    setSearchMapData,
    isBuffering,
    setIsBuffering,
    showUpdateBanner,
    setShowUpdateBanner,
    seekTime,
    setSeekTime,
    isPlayerFullScreen,
    setIsPlayerFullScreen,
    rootScreenNavigation,
    setRootScreenNavigation,
    filter,
    setFilter,
    isFullScreen,
    setIsFullScreen,
    poster,
    setPoster,
    artistData,
    setArtistData,
    shuffleIsOn,
    setShuffleIsOn,
    downloadDirectoryText,
    setDownloadDirectoryText,
    showVideo,
    setShowVideo,
    playlist,
    setPlaylist,
    playlistIsOn,
    setPlaylistIsOn,
    downloadProgress,
    setDownloadProgress,
    tabBarHeight,
    setTabBarHeight,
    isLoading,
    setIsLoading,
    isLock,
    setIsLock,
  };
};
