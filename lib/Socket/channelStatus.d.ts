import { proto } from '../../WAProto/index.js';
import type { AnyMessageContent } from '../Types/index.js';
import type { MediaGenerationOptions } from '../Types/Message.js';
import type { BinaryNode } from '../WABinary/index.js';

export type ChannelStatusOptions = Pick<MediaGenerationOptions, 'backgroundColor' | 'font'>;
export type ChannelStatus = {
    id: string;
    channelJid: string;
    type: string;
    serverId?: string;
    messageTimestamp: number;
    offline?: boolean;
    text?: string;
    backgroundArgb?: number;
    font?: number;
    message?: proto.IMessage;
};
export type ChannelStatusSent = {
    id: string;
    channelJid: string;
    message: proto.IMessage;
};
export declare const decodeChannelStatus: (node: BinaryNode) => ChannelStatus | undefined;
export declare const sendChannelStatus: (jid: string, content: AnyMessageContent, deps: {
    sendNode: (node: BinaryNode) => Promise<unknown>;
    waUploadToServer: (filePath: any, options: any) => Promise<any>;
    userJid?: string;
}, options?: ChannelStatusOptions) => Promise<ChannelStatusSent>;
