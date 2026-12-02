import { DEFAULT_CONNECTION_CONFIG } from '../Defaults/index.js';
import { makeCommunitiesSocket } from './communities.js';
import { makeChannelStatusSocket } from './channelStatus.js';
// export the last socket layer
const makeWASocket = (config) => {
    const newConfig = {
        ...DEFAULT_CONNECTION_CONFIG,
        ...config
    };
    return makeChannelStatusSocket(newConfig);
};
export default makeWASocket;
//# sourceMappingURL=index.js.map