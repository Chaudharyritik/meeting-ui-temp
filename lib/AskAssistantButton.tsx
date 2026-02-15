'use client';

import { useRoomContext } from '@livekit/components-react';
import * as React from 'react';

function askAssistant(room: ReturnType<typeof useRoomContext>) {
  const from = room.localParticipant.identity;
  const payload = new TextEncoder().encode(
    JSON.stringify({ type: 'ask_assistant', from }),
  );
  room.localParticipant
    .publishData(payload, { reliable: true, topic: 'assistant-control' })
    .catch((e) => console.error('[AskAssistant] publishData failed:', e));
}

export function AskAssistantButton() {
  const room = useRoomContext();
  const handleClick = React.useCallback(() => {
    askAssistant(room);
  }, [room]);

  return (
    <button
      type="button"
      className="lk-button"
      onClick={handleClick}
      title="Talk to assistant"
      style={{
        position: 'fixed',
        bottom: 'calc(var(--lk-control-bar-height, 72px) + 12px)',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10,
      }}
    >
      Talk to assistant
    </button>
  );
}
