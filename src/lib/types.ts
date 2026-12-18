export type ChannelPlatform =
  | 'instagram'
  | 'whatsapp'
  | 'telegram'
  | 'facebook'
  | 'google_business'
  | 'twitter'
  | 'linkedin';

export type InboxView = 'all_open' | 'unassigned' | 'assigned_to_me' | 'resolved';

export type ConversationStatus = 'active' | 'archived';

export type SuggestReplyTone = 'friendly' | 'professional' | 'concise';

export interface MessageReaction {
  emoji: string;
  fromMe: boolean;
  reactedAt: string;
}

export interface InboxMessage {
  id: string;
  conversationId: string;
  direction: 'incoming' | 'outgoing' | 'internal';
  text: string;
  createdAt: string;
  senderName: string;
  deliveryStatus?: 'sent' | 'delivered' | 'read' | 'failed';
  sentVia?: 'human' | 'api' | 'comment_automation' | 'workflow' | 'broadcast' | 'sequence';
  reactions: MessageReaction[];
}

export interface CommentTriggerContext {
  postTitle: string;
  postUrl: string;
  keyword: string;
  commentText: string;
  commentedAt: string;
}

export interface CtwaAdContext {
  ctwaClid: string;
  campaignName: string;
  adSetName: string;
  sourcePlacement: string;
  adHeadline: string;
}

export interface ReviewContext {
  rating: number;
  locationName: string;
  reviewUrl: string;
  isPublicReplyPending: boolean;
}

export interface ChannelTouchpoint {
  channel: ChannelPlatform;
  summary: string;
  at: string;
}

export interface ContactProfile {
  name: string;
  handle: string;
  email: string;
  company: string;
  location: string;
  timezone: string;
  avatarInitials: string;
  avatarTone: string;
  verified?: boolean;
  tags: string[];
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  ctwaClid?: string;
  crmSynced: boolean;
  crmRecordId?: string;
  channelHistory: ChannelTouchpoint[];
}

export interface InboxConversation {
  id: string;
  accountId: string;
  accountHandle: string;
  participantId: string;
  platform: ChannelPlatform;
  status: ConversationStatus;
  assignee: 'me' | 'unassigned' | 'teammate';
  assigneeName?: string;
  unreadCount: number;
  waitingMinutes: number;
  lastMessageAt: string;
  lastMessagePreview: string;
  windowExpiresAt?: string | null;
  highlightTag?: {
    label: string;
    tone: 'emerald' | 'rose' | 'amber' | 'sky' | 'zinc';
  };
  commentTrigger?: CommentTriggerContext;
  ctwaContext?: CtwaAdContext;
  reviewContext?: ReviewContext;
  contact: ContactProfile;
  messages: InboxMessage[];
}

export interface CannedMacro {
  command: string;
  label: string;
  description: string;
  body: string;
}
