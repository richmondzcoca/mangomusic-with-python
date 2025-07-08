import {TArtist, TCorrectedQueryEndpoint, TFilter} from '../interface';
import {trimString} from './formatTitle';

const client = {
  clientName: 'WEB_REMIX',
  clientVersion: '1.20240717.01.00',
  hl: 'en',
  gl: 'PH',
  timeZone: 'Asia/Manila',
  browserName: 'Chrome',
  browserVersion: '126.0.0.0',
};

export const webClient = {
  ...client,
  clientName: 'WEB',
  clientVersion: '2.20241101.01.00',
  browserVersion: '130.0.0.0',
};

type Params = {
  query?: string;
  params?: string;
  continuation?: string;
  context?: TClient;
  filter?: TFilter;
  browseId?: string;
  videoId?: string;
};

type TClient = {
  client: {
    clientName: string;
    clientVersion: string;
  };
};

type TContinuation = {
  continuation?: string;
  filter?: TFilter;
};

type TSuggestionParams = {
  input: string;
  context?: TClient;
};

const BASE_URL = 'https://music.youtube.com/youtubei/v1';

export const fetchPlayer = async ({videoId}: Params) => {
  const url = new URL(`${BASE_URL}/player`);
  const searchParams = url.searchParams;
  searchParams.append('prettyPrint', 'false');

  const bodyObject: {
    [key in keyof Params]: any;
  } = {
    videoId,
    context: {
      client,
    },
  };

  try {
    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(bodyObject),
    });
    return response.json();
  } catch (error) {
    console.error('Error fetching music endpoint: ', error);
    throw error;
  }
};

const fetchMusicEndpoint = async ({query, params, continuation}: Params) => {
  const url = new URL(`${BASE_URL}/search`);
  const searchParams = url.searchParams;
  searchParams.append('prettyPrint', 'false');

  if (continuation) {
    searchParams.append('continuation', continuation);
  }

  const bodyObject: {
    [key in keyof Params]: any;
  } = {
    context: {
      client,
    },
  };

  if (query) {
    bodyObject.query = query;
  }

  if (params) {
    bodyObject.params = params;
  }

  try {
    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(bodyObject),
    });
    return response;
  } catch (error) {
    console.error('Error fetching music endpoint: ', error);
    throw error;
  }
};

const fetchBrowseEndpoint = async (data?: Params) => {
  try {
    if (!data) {
      throw new Error('No data found');
    }
    const {browseId, params, continuation} = data;
    const url = new URL(`${BASE_URL}/browse`);
    const searchParams = url.searchParams;
    searchParams.append('prettyPrint', 'false');

    if (continuation) {
      searchParams.append('continuation', continuation);
    }

    const bodyObject: {
      [key in keyof Params]: any;
    } = {
      browseId,
      context: {
        client: {
          clientName: 'WEB_REMIX',
          clientVersion: '1.20240226.01.00',
        },
      },
    };

    if (params) {
      bodyObject.params = params;
    }
    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(bodyObject),
    });
    return response;
  } catch (error) {
    console.error('Error fetching music endpoint: ', error);
    throw error;
  }
};

const fetchSearchSuggestionEndpoint = async ({input}: TSuggestionParams) => {
  const url = new URL(`${BASE_URL}/music/get_search_suggestions`);
  const searchParams = url.searchParams;
  searchParams.append('prettyPrint', 'false');

  const bodyObject: {
    [key in keyof TSuggestionParams]: any;
  } = {
    context: {
      client: {
        clientName: 'WEB_REMIX',
        clientVersion: '1.20240226.01.00',
      },
    },
    input,
  };

  try {
    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(bodyObject),
    });
    return response;
  } catch (error) {
    console.error('Error fetching search suggestion: ', error);
    throw error;
  }
};

export const fetchContinuation = <T>({continuation, filter}: TContinuation) => {
  return new Promise<T>((resolve, reject) => {
    if (filter === 'artists' || filter === 'videos') {
      fetchBrowseEndpoint({
        continuation,
      })
        .then(response => response.json())
        .catch(reject)
        .then(data => {
          const contents =
            data.continuationContents.musicPlaylistShelfContinuation?.contents.map(
              (content: any) => {
                const {title, artist, plays} = getTitle(
                  content.musicResponsiveListItemRenderer.flexColumns,
                );
                const album =
                  content.musicResponsiveListItemRenderer.flexColumns[3]
                    .musicResponsiveListItemFlexColumnRenderer.text.runs[0]
                    .text;
                const length =
                  content.musicResponsiveListItemRenderer.fixedColumns[0]
                    .musicResponsiveListItemFixedColumnRenderer.text.runs[0]
                    .text;
                const videoId =
                  content.musicResponsiveListItemRenderer.overlay
                    .musicItemThumbnailOverlayRenderer.content
                    .musicPlayButtonRenderer.playNavigationEndpoint
                    .watchEndpoint.videoId;
                const high =
                  content.musicResponsiveListItemRenderer.thumbnail
                    .musicThumbnailRenderer.thumbnail.thumbnails[1];
                return {
                  videoId,
                  snippet: {
                    thumbnails: {
                      high,
                    },
                    title,
                    album,
                    artist,
                    length,
                    plays,
                  },
                };
              },
            );
          resolve({
            contents,
          } as T);
        });
      return;
    }
    fetchMusicEndpoint({
      continuation,
    })
      .then(response => response.json())
      .then(data => {
        const continuationToken =
          data.continuationContents.musicShelfContinuation.continuations[0]
            .nextContinuationData.continuation;
        const contents = (
          data.continuationContents.musicShelfContinuation?.contents as any[]
        ).map(content => {
          const {title, album, artist, length, plays} = getTitle(
            content.musicResponsiveListItemRenderer.flexColumns,
          );
          const videoId =
            content.musicResponsiveListItemRenderer.overlay
              .musicItemThumbnailOverlayRenderer.content.musicPlayButtonRenderer
              .playNavigationEndpoint.watchEndpoint.videoId;
          const high =
            content.musicResponsiveListItemRenderer.thumbnail
              .musicThumbnailRenderer.thumbnail.thumbnails[1];
          return {
            videoId,
            snippet: {
              thumbnails: {
                high,
              },
              title,
              album,
              artist,
              length,
              plays,
            },
          };
        });
        resolve({
          contents,
          continuation: continuationToken,
        } as T);
      })
      .catch(error => {
        console.error('Error fetchContinuation: ', error);
        reject(new Error(error));
      });
  });
};

export const fetchArtist = async ({query}: Params) => {
  try {
    const response = await fetchMusicEndpoint({query});
    const musicEndPointData = await response.json();
    const chipsMap = (
      musicEndPointData?.contents?.tabbedSearchResultsRenderer.tabs[0]
        .tabRenderer.content.sectionListRenderer.header.chipCloudRenderer
        .chips as []
    )?.reduce((accumulator, currentValue: any) => {
      accumulator.set(
        currentValue?.chipCloudChipRenderer?.text.runs[0].text,
        currentValue,
      );
      return accumulator;
    }, new Map());
    const artistParams =
      chipsMap?.get('Artists')?.chipCloudChipRenderer.navigationEndpoint
        .searchEndpoint.params;
    if (!artistParams) {
      const musicCardShelfRenderer = (
        musicEndPointData?.contents?.tabbedSearchResultsRenderer?.tabs?.[0]
          ?.tabRenderer?.content?.sectionListRenderer?.contents as any[]
      )?.find(item => item?.musicCardShelfRenderer)?.musicCardShelfRenderer;
      if (!musicCardShelfRenderer) {
        return;
      }
      const {title, thumbnail, subtitle} = musicCardShelfRenderer ?? {};
      return [
        {
          artist: title?.runs?.[0]?.text,
          description: (subtitle?.runs as any[])
            .map(item => item.text)
            .join(''),
          thumbnail:
            thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails?.[0]?.url,
          browseId:
            title?.runs?.[0]?.navigationEndpoint?.browseEndpoint?.browseId,
        },
      ];
    }
    const response2 = await fetchMusicEndpoint({query, params: artistParams});
    const artistData = await response2.json();
    const contents =
      artistData?.contents?.tabbedSearchResultsRenderer.tabs[0].tabRenderer
        .content.sectionListRenderer?.contents?.[0];
    if (!contents?.musicShelfRenderer) {
      return {
        correctedQueryEndpoint:
          contents?.itemSectionRenderer.contents?.[0].showingResultsForRenderer
            ?.correctedQueryEndpoint.searchEndpoint ??
          contents?.itemSectionRenderer.contents?.[0].didYouMeanRenderer
            ?.correctedQueryEndpoint.searchEndpoint,
      } as TCorrectedQueryEndpoint;
    }
    return (contents?.musicShelfRenderer?.contents as any[])?.map(content => {
      return {
        artist:
          content.musicResponsiveListItemRenderer.flexColumns[0]
            .musicResponsiveListItemFlexColumnRenderer.text.runs[0].text,
        description: (
          content.musicResponsiveListItemRenderer.flexColumns[1]
            .musicResponsiveListItemFlexColumnRenderer.text.runs as any[]
        )
          .map(item => item.text)
          .join(''),
        thumbnail:
          content.musicResponsiveListItemRenderer.thumbnail
            .musicThumbnailRenderer.thumbnail.thumbnails[0].url,
        browseId:
          content.musicResponsiveListItemRenderer.navigationEndpoint
            .browseEndpoint.browseId,
      } satisfies TArtist;
    });
  } catch (error) {
    console.error('Error fetchArtist: ', error);
    throw error;
  }
};

export const fetchMusicSearch = async <T>({
  query,
  browseId,
  filter,
}: Params) => {
  try {
    if (filter === 'artists' || filter === 'videos') {
      const browseData = await (await fetchBrowseEndpoint({browseId})).json();
      const contentsMap = (
        browseData?.contents.singleColumnBrowseResultsRenderer.tabs[0]
          .tabRenderer.content.sectionListRenderer?.contents as []
      ).reduce((accumulator, currentValue: any) => {
        const title =
          currentValue.musicShelfRenderer?.title.runs[0].text ??
          currentValue.musicCarouselShelfRenderer?.header
            .musicCarouselShelfBasicHeaderRenderer.title.runs[0].text ??
          currentValue.musicDescriptionShelfRenderer.header.runs[0].text;
        const newBrowseId =
          currentValue.musicShelfRenderer?.title.runs[0].navigationEndpoint
            .browseEndpoint.browseId ??
          currentValue.musicCarouselShelfRenderer?.header
            .musicCarouselShelfBasicHeaderRenderer.title.runs[0]
            .navigationEndpoint?.browseEndpoint.browseId;
        const params =
          currentValue.musicShelfRenderer?.title.runs[0].navigationEndpoint
            .browseEndpoint.params ??
          currentValue.musicCarouselShelfRenderer?.header
            .musicCarouselShelfBasicHeaderRenderer.title.runs[0]
            .navigationEndpoint?.browseEndpoint.params;
        accumulator.set(title, {
          browseId: newBrowseId,
          params,
        });
        return accumulator;
      }, new Map());
      const songsData = await (
        await fetchBrowseEndpoint(
          filter === 'artists'
            ? contentsMap.get('Songs') ?? contentsMap.get('Top songs')
            : contentsMap.get('Videos'),
        )
      ).json();
      const continuation =
        songsData?.contents.singleColumnBrowseResultsRenderer.tabs[0]
          .tabRenderer.content.sectionListRenderer.contents[0]
          .musicPlaylistShelfRenderer.continuations?.[0].nextContinuationData
          .continuation;
      const contents =
        songsData?.contents.singleColumnBrowseResultsRenderer.tabs[0].tabRenderer.content.sectionListRenderer.contents[0].musicPlaylistShelfRenderer?.contents.map(
          (content: any) => {
            if (!content?.musicResponsiveListItemRenderer) {return {};}
            const {title, plays} = getTitle(
              content?.musicResponsiveListItemRenderer?.flexColumns,
            );
            const album =
              content?.musicResponsiveListItemRenderer?.flexColumns[3]
                ?.musicResponsiveListItemFlexColumnRenderer.text.runs[0].text;
            const artist = (
              content?.musicResponsiveListItemRenderer?.flexColumns[1]
                .musicResponsiveListItemFlexColumnRenderer.text.runs as any[]
            )
              .map(item => item.text)
              .join('');
            const length =
              content?.musicResponsiveListItemRenderer.fixedColumns[0]
                .musicResponsiveListItemFixedColumnRenderer.text.runs[0].text;
            const videoId =
              content?.musicResponsiveListItemRenderer.overlay
                .musicItemThumbnailOverlayRenderer.content
                .musicPlayButtonRenderer.playNavigationEndpoint.watchEndpoint
                .videoId;
            const high =
              content?.musicResponsiveListItemRenderer.thumbnail
                .musicThumbnailRenderer.thumbnail.thumbnails[1] ??
              content?.musicResponsiveListItemRenderer.thumbnail
                .musicThumbnailRenderer.thumbnail.thumbnails[0];
            return {
              videoId,
              snippet: {
                thumbnails: {
                  high,
                },
                title,
                album,
                artist,
                length,
                plays,
              },
            };
          },
        );
      return {
        contents,
        continuation,
      } as T;
    }
    const json = await (await fetchMusicEndpoint({query})).json();
    const chipsMap = (
      json?.contents.tabbedSearchResultsRenderer.tabs[0].tabRenderer.content
        .sectionListRenderer.header.chipCloudRenderer.chips as []
    ).reduce((accumulator, currentValue: any) => {
      accumulator.set(
        currentValue?.chipCloudChipRenderer.text.runs[0].text,
        currentValue,
      );
      return accumulator;
    }, new Map());
    const params =
      chipsMap.get('Songs')?.chipCloudChipRenderer.navigationEndpoint
        .searchEndpoint.params;
    const data = await (await fetchMusicEndpoint({query, params})).json();
    const renderMap = (
      data?.contents.tabbedSearchResultsRenderer.tabs[0].tabRenderer.content
        .sectionListRenderer?.contents as any[]
    ).reduce((accumulator, currentValue) => {
      const key = Object.keys(currentValue)[0];
      accumulator.set(key, currentValue);
      return accumulator;
    }, new Map());
    const musicShelfRenderer =
      renderMap.get('musicShelfRenderer').musicShelfRenderer;
    const continuation =
      musicShelfRenderer.continuations[0].nextContinuationData.continuation;
    const contents = musicShelfRenderer?.contents.map((content: any) => {
      const {title, album, artist, length, plays} = getTitle(
        content.musicResponsiveListItemRenderer.flexColumns,
      );
      const videoId =
        content.musicResponsiveListItemRenderer.overlay
          .musicItemThumbnailOverlayRenderer.content.musicPlayButtonRenderer
          .playNavigationEndpoint.watchEndpoint.videoId;
      const high =
        content.musicResponsiveListItemRenderer.thumbnail.musicThumbnailRenderer
          .thumbnail.thumbnails[1];
      return {
        videoId,
        snippet: {
          thumbnails: {
            high,
          },
          title,
          album,
          artist,
          length,
          plays,
        },
      };
    });

    return {
      contents,
      continuation,
    } as T;
  } catch (error) {
    throw new Error(`Error fetchMusicSearch: ${error}`);
  }
};

const getTitle = (flexColumns: any[]) => {
  const text1 =
    flexColumns[0].musicResponsiveListItemFlexColumnRenderer.text.runs[0].text;
  const text2 = (
    flexColumns[1].musicResponsiveListItemFlexColumnRenderer.text.runs as any[]
  ).map(item => item.text);
  const artist = text2.slice(0, 1)[0];
  const album = text2.slice(2, 3)[0];
  const length = text2.at(-1);
  const plays =
    flexColumns[2].musicResponsiveListItemFlexColumnRenderer.text.runs?.[0]
      .text;

  return {
    title: trimString(text1, 100),
    artist,
    album,
    length,
    plays,
  };
};

export const fetchSuggestion = <T>({input}: TSuggestionParams) => {
  return new Promise<T>((resolve, reject) => {
    fetchSearchSuggestionEndpoint({input})
      .then(response => response.json())
      .then(data => {
        const contents = (
          data.contents?.[0].searchSuggestionsSectionRenderer?.contents as any[]
        )?.map(content => ({
          name: content.searchSuggestionRenderer.navigationEndpoint
            .searchEndpoint.query,
        }));
        resolve(contents as T);
      })
      .catch(reject);
  });
};
