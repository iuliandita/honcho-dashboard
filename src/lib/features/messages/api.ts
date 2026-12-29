import type { ApiClient } from '#api/client.ts';
import { keys } from '#api/keys.ts';
import type { components } from '#lib/honcho/types.ts';
import { honchoApiPaths } from '#lib/routing/paths.ts';
import type { QueryFunctionContext } from '@tanstack/query-core';

export type Message = components['schemas']['Message'];

export interface MessagesPage {
  messages: Message[];
  nextPage: number | null;
}

const PAGE_SIZE = 50;
const EMPTY_FILTER: components['schemas']['MessageGet'] = { filters: null };

export function buildSessionMessagesQuery(client: ApiClient, workspaceId: string, peerId: string, sessionId: string) {
  type QueryKey = ReturnType<typeof keys.sessionMessages>;
  type QueryContext = { pageParam?: number } & Partial<QueryFunctionContext<QueryKey, number>>;

  return {
    queryKey: keys.sessionMessages(workspaceId, peerId, sessionId),
    queryFn: async ({ pageParam = 1, signal }: QueryContext = {}) => {
      const path = honchoApiPaths.sessionMessages(workspaceId, sessionId);
      const params = { page: pageParam, size: PAGE_SIZE, reverse: true };
      const page = await (signal
        ? client.post<components['schemas']['Page_Message_']>(path, EMPTY_FILTER, params, { signal })
        : client.post<components['schemas']['Page_Message_']>(path, EMPTY_FILTER, params));
      return {
        messages: page.items,
        nextPage: page.page < page.pages ? page.page + 1 : null,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (last: MessagesPage): number | undefined => last.nextPage ?? undefined,
  };
}
