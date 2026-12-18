import { NextResponse } from 'next/server';
import type { components } from '@zumpo/sdk';
import { requirePasscodeOrRespond } from '@/lib/auth';
import {
  formatZumpoError,
  getCrmAccountId,
  getDefaultProfileId,
  getZumpoClient,
} from '@/lib/zumpo';

interface CrmSyncBody {
  accountId?: string;
  crmAccountId?: string;
  profileId?: string;
  displayName?: string;
  email?: string;
  company?: string;
  handle?: string;
  platform?: string;
  participantId?: string;
  tags?: string[];
  ctwaClid?: string;
  utmSource?: string;
  utmCampaign?: string;
  notes?: string;
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: 'Lead', lastName: '' };
  if (parts.length === 1) return { firstName: parts[0]!, lastName: '' };
  return {
    firstName: parts[0]!,
    lastName: parts.slice(1).join(' '),
  };
}

export async function POST(request: Request): Promise<NextResponse> {
  const authError = await requirePasscodeOrRespond();
  if (authError) return authError;

  let body: CrmSyncBody;
  try {
    body = (await request.json()) as CrmSyncBody;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const displayName = body.displayName?.trim() || 'Inbox Contact';
  const email = body.email?.trim() || undefined;
  const company = body.company?.trim() || undefined;

  const client = getZumpoClient();
  if (!client) {
    const demoId = `crm_sync_${Math.random().toString(36).slice(2, 8)}`;
    return NextResponse.json(
      {
        mode: 'demo',
        synced: true,
        contactId: `cnt_${demoId}`,
        crmRecordId: demoId,
        target: 'Zumpo Contacts + Connected CRM (Demo)',
      },
      { status: 201 },
    );
  }

  const profileId = body.profileId?.trim() || getDefaultProfileId();
  const crmAccountId = body.crmAccountId?.trim() || getCrmAccountId();

  try {
    let contactRecord: components['schemas']['ContactDto'] | null = null;
    if (profileId) {
      const attributionLines = [
        body.ctwaClid ? `ctwa_clid: ${body.ctwaClid}` : null,
        body.utmSource ? `utm_source: ${body.utmSource}` : null,
        body.utmCampaign ? `utm_campaign: ${body.utmCampaign}` : null,
        body.notes ? body.notes : null,
      ].filter(Boolean);

      contactRecord = await client.contacts.createContact<components['schemas']['ContactDto']>({
        body: {
          profileId,
          displayName,
          ...(body.accountId ? { accountId: body.accountId } : {}),
          ...(email ? { email } : {}),
          ...(company ? { company } : {}),
          ...(body.handle ? { displayIdentifier: body.handle } : {}),
          ...(body.participantId ? { externalId: body.participantId } : {}),
          ...(body.platform ? { platform: body.platform } : {}),
          ...(body.tags && body.tags.length > 0 ? { tags: body.tags } : {}),
          ...(attributionLines.length > 0 ? { notes: attributionLines.join(' | ') } : {}),
        },
      });
    }

    let crmRecord: unknown = null;
    if (crmAccountId) {
      const { firstName, lastName } = splitName(displayName);
      const properties: Record<string, string | number | boolean | null> = {};
      if (body.ctwaClid) properties.ctwa_clid = body.ctwaClid;
      if (body.utmSource) properties.utm_source = body.utmSource;
      if (body.utmCampaign) properties.utm_campaign = body.utmCampaign;
      if (body.platform) properties.inbox_channel = body.platform;

      crmRecord = await client.crm.createCrmContact({
        path: { accountId: crmAccountId },
        body: {
          firstName,
          lastName: lastName || null,
          email: email ?? null,
          company: company ?? null,
          createAs: 'contact',
          properties,
        },
      });
    }

    if (!contactRecord && !crmRecord) {
      return NextResponse.json(
        {
          error:
            'Set ZUMPO_PROFILE_ID (for Zumpo Contacts) or ZUMPO_CRM_ACCOUNT_ID (for HubSpot/Salesforce/Pipedrive) in .env to enable live CRM sync.',
          code: 'crm_target_unconfigured',
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        mode: 'live',
        synced: true,
        contactId: contactRecord?.id ?? null,
        crmRecordId:
          crmRecord && typeof crmRecord === 'object' && 'id' in crmRecord
            ? String((crmRecord as { id: unknown }).id)
            : contactRecord?.id ?? 'synced',
        target: crmAccountId ? 'Zumpo Contacts + Connected CRM' : 'Zumpo Contacts',
      },
      { status: 201 },
    );
  } catch (error) {
    const formatted = formatZumpoError(error);
    return NextResponse.json(
      { error: formatted.message, code: formatted.code },
      { status: formatted.status },
    );
  }
}
