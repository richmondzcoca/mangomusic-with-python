import {FetchBlobResponse, StatefulPromise} from 'react-native-blob-util';

export type TMusicSearch = {
  contents?: SearchDataItemsInterface[];
  continuation?: string;
};

export type THistoryMap = {
  [searchText: string]: {
    [key in TFilter]: {
      contents?: SearchDataItemsInterface[];
      continuation?: string;
    };
  };
};

export interface SearchDataItemsInterface {
  kind?: string;
  etag?: string;
  videoId?: string;
  snippet?: {
    publishedAt?: string;
    channelId?: string;
    title?: string;
    description?: string;
    artist?: string;
    album?: string;
    length?: string;
    plays?: string;
    thumbnails?: {
      default?: {
        url?: string;
        width?: string;
        height?: string;
      };
      medium?: {
        url?: string;
        width?: string;
        height?: string;
      };
      high?: {
        url?: string;
        width?: number;
        height?: number;
      };
    };
    liveBroadcastContent?: string;
    channelTitle?: string;
    publishTime?: string;
  };
  isChecked?: boolean;
  isPlaying?: boolean;
  musicPath?: string;
  isDownloading?: boolean;
  isSelected?: number;
  searchText?: string;
  downloadedTimeStamp?: number;
  newTimeStamp?: number;
  playList?: string[];
  downloadQueue?: number;
  isVideo?: boolean;
}

export interface SearchDataInterface {
  kind?: string;
  etag?: string;
  nextPageToken?: string;
  regionCode?: string;
  pageInfo?: {
    totalResults?: number;
    resultsPerPage?: number;
  };
  items?: SearchDataItemsInterface[];
}

export interface IRNFetchBlob {
  [title: string]: {
    fetch: StatefulPromise<FetchBlobResponse>;
    fetchAudio?: StatefulPromise<FetchBlobResponse>;
    musicPath?: string;
    videoPath?: string;
    audioPath?: string;
    isDownloaded: boolean;
  };
}

export interface IPlaylist {
  name: string;
  isActive: boolean;
}

export type TSuggestion = {
  id?: string;
  name: string;
  isSuggestion?: boolean;
};

export type TPlayerStatus = 'playing' | 'stop' | 'pause' | 'buffering';

export type TPlayer = {
  status?: TPlayerStatus;
  thumbnail?: string;
  title?: string;
  artist?: string;
  item?: SearchDataItemsInterface;
  url?: string | null;
  isAudioOnly?: boolean;
};

export type TScreenId = 'home' | 'downloaded' | 'playlist' | 'downloadqueue' | 'playlist';

export type TFilter = 'artists' | 'browse' | 'videos';

export type TArtist = {
  browseId: string;
  artist: string;
  description: string;
  thumbnail: string;
};

export type TCorrectedQueryEndpoint = {
  correctedQueryEndpoint?: {
    params: string;
    query: string;
  };
};

export type TPlaylist = {
  name: string;
  isSelected: boolean;
  selectedItems?: string[];
};
