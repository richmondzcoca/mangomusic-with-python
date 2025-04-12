export interface ISearch {
  contents?: Contents
  onResponseReceivedCommands?: OnResponseReceivedCommand[]
}

export interface OnResponseReceivedCommand {
  appendContinuationItemsAction?: AppendContinuationItemsAction
}

export interface AppendContinuationItemsAction {
  continuationItems?: Content[]
}

export interface Contents {
  twoColumnSearchResultsRenderer?: TwoColumnSearchResultsRenderer
}

export interface TwoColumnSearchResultsRenderer {
  primaryContents?: PrimaryContents
}

export interface PrimaryContents {
  sectionListRenderer?: SectionListRenderer
}

export interface SectionListRenderer {
  contents?: Content[]
}

export interface Content {
  itemSectionRenderer?: ItemSectionRenderer
  continuationItemRenderer?: ContinuationItemRenderer
}

export interface ItemSectionRenderer {
  contents?: Content2[]
}

export interface Content2 {
  searchPyvRenderer?: SearchPyvRenderer
  videoRenderer?: VideoRenderer
}

export interface SearchPyvRenderer {}

export interface VideoRenderer {
  videoId?: string
  thumbnail?: Thumbnail
  title?: Title
  lengthText?: LengthText
  viewCountText?: ViewCountText
  navigationEndpoint?: NavigationEndpoint
  channelThumbnailSupportedRenderers?: ChannelThumbnailSupportedRenderers
  thumbnailOverlays?: ThumbnailOverlay[]
  ownerText?: {
    runs?: Run[],
  };
  badges?: TBadges[];
}

export interface TBadges {
  metadataBadgeRenderer?: {
    label: 'LIVE',
  }
}

export interface Thumbnail {
  thumbnails?: Thumbnail2[]
}

export interface Thumbnail2 {
  url?: string
  width?: number
  height?: number
}

export interface Title {
  runs?: Run[]
}

export interface Run {
  text?: string
}

export interface LengthText {
  accessibility?: Accessibility
  simpleText?: string
}

export interface Accessibility {
  accessibilityData?: AccessibilityData
}

export interface AccessibilityData {
  label?: string
}

export interface ViewCountText {
  simpleText?: string
}

export interface NavigationEndpoint {
  watchEndpoint?: WatchEndpoint
}

export interface WatchEndpoint {
  videoId?: string
}

export interface ChannelThumbnailSupportedRenderers {
  channelThumbnailWithLinkRenderer?: ChannelThumbnailWithLinkRenderer
}

export interface ChannelThumbnailWithLinkRenderer {
  thumbnail?: Thumbnail3
  navigationEndpoint?: NavigationEndpoint2
  accessibility?: Accessibility2
}

export interface Thumbnail3 {
  thumbnails?: Thumbnail4[]
}

export interface Thumbnail4 {
  url?: string
  width?: number
  height?: number
}

export interface NavigationEndpoint2 {
  clickTrackingParams?: string
  commandMetadata?: CommandMetadata
  browseEndpoint?: BrowseEndpoint
}

export interface CommandMetadata {
  webCommandMetadata?: WebCommandMetadata
}

export interface WebCommandMetadata {
  url?: string
  webPageType?: string
  rootVe?: number
  apiUrl?: string
}

export interface BrowseEndpoint {
  browseId?: string
}

export interface Accessibility2 {
  accessibilityData?: AccessibilityData2
}

export interface AccessibilityData2 {
  label?: string
}

export interface ThumbnailOverlay {
  thumbnailOverlayTimeStatusRenderer?: ThumbnailOverlayTimeStatusRenderer
}

export interface ThumbnailOverlayTimeStatusRenderer {
  text?: Text
  style?: string
}

export interface Text {
  accessibility?: Accessibility3
  simpleText?: string
}

export interface Accessibility3 {
  accessibilityData?: AccessibilityData3
}

export interface AccessibilityData3 {
  label?: string
}

export interface ContinuationItemRenderer {
  continuationEndpoint?: ContinuationEndpoint
}

export interface ContinuationEndpoint {
  continuationCommand?: ContinuationCommand
}

export interface ContinuationCommand {
  token?: string
}
