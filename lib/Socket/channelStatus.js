import { proto } from '../../WAProto/index.js';
import { makeCommunitiesSocket } from './communities.js';
import { generateMessageIDV2 } from '../Utils/index.js';
import { generateWAMessageContent } from '../Utils/index.js';
import { getBinaryNodeChild } from '../WABinary/index.js';

export const decodeChannelStatus = (node) => {
    const from = node.attrs.from;
    if (!from?.endsWith('@newsletter')) {
        return undefined;
    }

    const plaintextNode = getBinaryNodeChild(node, 'plaintext');
    if (!plaintextNode?.content) {
        return undefined;
    }

    const contentBuf = typeof plaintextNode.content === 'string'
        ? Buffer.from(plaintextNode.content, 'binary')
        : Buffer.from(plaintextNode.content);

    let message;
    try {
        message = proto.Message.decode(contentBuf);
    }
    catch {
        return undefined;
    }

    const extendedText = message.extendedTextMessage;
    return {
        id: node.attrs.id || '',
        channelJid: from,
        type: node.attrs.type || 'text',
        serverId: node.attrs.server_id,
        messageTimestamp: +(node.attrs.t || 0),
        offline: !!node.attrs.offline,
        text: extendedText?.text || message.conversation || undefined,
        backgroundArgb: extendedText?.backgroundArgb ?? undefined,
        font: extendedText?.font ?? undefined,
        message
    };
};

export const sendChannelStatus = async (jid, content, deps, options = {}) => {
    const { sendNode, waUploadToServer, userJid } = deps;
    const inner = await generateWAMessageContent(content, { ...options, upload: waUploadToServer });
    const id = generateMessageIDV2(userJid);
    const bytes = proto.Message.encode(inner).finish();

    await sendNode({
        tag: 'status',
        attrs: {
            to: jid,
            id,
            type: 'text'
        },
        content: [{ tag: 'plaintext', attrs: {}, content: bytes }]
    });

    return { id, channelJid: jid, message: inner };
};

export const makeChannelStatusSocket = (config) => {
    const sock = makeCommunitiesSocket(config);
    const { ev, ws, sendNode, waUploadToServer, authState, sendMessageAck, onUnexpectedError } = sock;

    ws.on('CB:status', async (node) => {
        try {
            const status = decodeChannelStatus(node);
            if (status) {
                ev.buffer();
                ev.emit('newsletter.status', status);
                ev.flush();
                return;
            }

            // Acknowledge non-channel top-level status stanzas without consuming them.
            await sendMessageAck(node);
        }
        catch (error) {
            onUnexpectedError(error, 'handling channel status');
        }
    });

    return {
        ...sock,
        sendChannelStatus: (jid, content, options = {}) => sendChannelStatus(jid, content, {
            sendNode,
            waUploadToServer,
            userJid: authState.creds.me?.id
        }, options)
    };
};
