import { loadPeerChat } from '#lib/route-shared/peer-loads.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ parent }) => loadPeerChat(parent);
