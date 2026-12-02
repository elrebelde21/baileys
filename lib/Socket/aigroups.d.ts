import type { BinaryNode } from '../WABinary/index.js';

export type AIGroupParticipantResult = {
    status: string;
    jid: string | undefined;
    content?: BinaryNode;
};

export type AIGroupCreateOptions = {
    ephemeralExpiration?: number;
    memberAddMode?: 'all_member_add' | 'admin_add';
    memberShareGroupHistoryMode?: string;
    memberLinkMode?: string;
};

export declare const makeAIGroupsSocket: (config: any) => {
    aiGroupMetadata: (jid: string) => Promise<any>;
    aiGroupCreate: (subject: string, participants?: string[], options?: AIGroupCreateOptions) => Promise<any>;
    aiGroupAddBot: (jid: string, botUser?: string) => Promise<{ status: string; jid: string | undefined }[]>;
    aiGroupLeave: (id: string) => Promise<void>;
    aiGroupParticipantsUpdate: (jid: string, participants: string[], action: 'add' | 'remove' | 'promote' | 'demote') => Promise<AIGroupParticipantResult[]>;
    aiGroupUpdateSubject: (jid: string, subject: string) => Promise<void>;
    aiGroupInviteCode: (jid: string) => Promise<string | undefined>;
    aiGroupRevokeInvite: (jid: string) => Promise<string | undefined>;
    aiGroupAcceptInvite: (code: string) => Promise<string | undefined>;
    aiGroupSettingUpdate: (jid: string, setting: string) => Promise<void>;
    aiGroupToggleEphemeral: (jid: string, ephemeralExpiration?: number) => Promise<void>;
};
export declare const extractAIGroupMetadata: (result: BinaryNode) => any;
