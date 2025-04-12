import {TMusicSearch} from '../interface';
import {ISearch} from '../types/search';
import {webClient} from './musicSearchApi';

interface SongsApi {
  query?: string;
  continuation?: string;
}

const songsApi = async ({query, continuation}: SongsApi) => {
  try {
    const url = new URL(
      'https://www.youtube.com/youtubei/v1/search?prettyPrint=false',
    );
    const body = {
      context: {
        client: webClient,
      },
      query,
      continuation,
    };
    const response = await fetch(url.href, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(body),
    });
    const jsonData = (await response.json()) as ISearch;
    let responseData: TMusicSearch | undefined;
    if (continuation) {
      responseData = {
        contents:
          jsonData.onResponseReceivedCommands?.[0].appendContinuationItemsAction?.continuationItems
            ?.find(item => item.itemSectionRenderer)
            ?.itemSectionRenderer?.contents?.filter(
              item =>
                item.videoRenderer &&
                item.videoRenderer.badges?.find(
                  badge => badge.metadataBadgeRenderer,
                )?.metadataBadgeRenderer?.label !== 'LIVE',
            )
            .map(itemSection => ({
              videoId: itemSection.videoRenderer?.videoId,
              snippet: {
                thumbnails: {
                  high:
                    itemSection.videoRenderer?.thumbnail?.thumbnails?.[1] ??
                    itemSection.videoRenderer?.thumbnail?.thumbnails?.[0],
                },
                title: itemSection.videoRenderer?.title?.runs?.[0].text,
                artist: itemSection.videoRenderer?.ownerText?.runs?.[0].text,
                length: itemSection.videoRenderer?.lengthText?.simpleText,
                plays: itemSection.videoRenderer?.viewCountText?.simpleText,
              },
            })),
        continuation:
          jsonData.onResponseReceivedCommands?.[0].appendContinuationItemsAction?.continuationItems?.find(
            item => item.continuationItemRenderer,
          )?.continuationItemRenderer?.continuationEndpoint?.continuationCommand
            ?.token,
      };
    } else {
      responseData = {
        contents:
          jsonData.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents
            ?.find(item => item.itemSectionRenderer)
            ?.itemSectionRenderer?.contents?.filter(
              item =>
                item.videoRenderer &&
                item.videoRenderer.badges?.find(
                  badge => badge.metadataBadgeRenderer,
                )?.metadataBadgeRenderer?.label !== 'LIVE',
            )
            .map(itemSection => ({
              videoId: itemSection.videoRenderer?.videoId,
              snippet: {
                thumbnails: {
                  high:
                    itemSection.videoRenderer?.thumbnail?.thumbnails?.[1] ??
                    itemSection.videoRenderer?.thumbnail?.thumbnails?.[0],
                },
                title: itemSection.videoRenderer?.title?.runs?.[0].text,
                artist: itemSection.videoRenderer?.ownerText?.runs?.[0].text,
                length: itemSection.videoRenderer?.lengthText?.simpleText,
                plays: itemSection.videoRenderer?.viewCountText?.simpleText,
              },
            })),
        continuation:
          jsonData.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents?.find(
            item => item.continuationItemRenderer,
          )?.continuationItemRenderer?.continuationEndpoint?.continuationCommand
            ?.token,
      };
    }
    return responseData;
  } catch (error) {
    throw new Error(`Error songsApi: ${error}`);
  }
};

export default songsApi;
