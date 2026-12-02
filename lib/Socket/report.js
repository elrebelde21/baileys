import { randomBytes } from 'crypto';
import { getBinaryNodeChild, S_WHATSAPP_NET } from '../WABinary/index.js';

const TRACE_ID_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

const generateTraceId = () => {
    const bytes = randomBytes(24);
    let id = '';
    for (const byte of bytes) id += TRACE_ID_ALPHABET[byte % TRACE_ID_ALPHABET.length];
    return id;
};

const parseReportId = (result) => {
    const report = getBinaryNodeChild(result, 'report');
    if (report?.attrs?.id) return report.attrs.id;
    if (typeof report?.content === 'string' && report.content) return report.content;
    const node = getBinaryNodeChild(result, 'report_id');
    if (!node?.content) return null;
    return typeof node.content === 'string' ? node.content : node.content.toString();
};

export const buildTargetReportNode = (jid, options = {}) => {
    if (typeof jid !== 'string' || !jid.trim()) throw new TypeError('A valid WhatsApp JID is required');
    const spamListAttrs = {
        spam_flow: options.spamFlow ?? options.flow ?? 'overflow_menu_report',
        wi_trace_id: options.traceId ?? generateTraceId(),
        jid
    };
    if (options.source) spamListAttrs.source = options.source;
    if (options.groupSubject) spamListAttrs.subject = options.groupSubject;
    return {
        tag: 'iq',
        attrs: { xmlns: 'spam', to: S_WHATSAPP_NET, type: 'set' },
        content: [{ tag: 'spam_list', attrs: spamListAttrs, content: [] }]
    };
};

export const reportTarget = async (jid, deps, options = {}) => {
    const node = buildTargetReportNode(jid, options);
    const result = await deps.query(node);
    return {
        jid,
        flow: options.spamFlow ?? options.flow ?? 'overflow_menu_report',
        reported: true,
        reportId: parseReportId(result),
        node
    };
};
