import { InboxWorkspace } from '@/components/inbox/inbox-workspace';
import { isPasscodeEnabled, isRequestAuthorized } from '@/lib/auth';
import { createDemoConversations } from '@/lib/demo-data';
import { isLiveMode } from '@/lib/zumpo';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const liveMode = isLiveMode();
  const passcodeRequired = isPasscodeEnabled();
  const authorized = await isRequestAuthorized();

  return (
    <InboxWorkspace
      initialMode={liveMode ? 'live' : 'demo'}
      initialPasscodeLocked={passcodeRequired && !authorized}
      initialDemoConversations={liveMode ? [] : createDemoConversations()}
    />
  );
}
