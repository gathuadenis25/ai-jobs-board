import { Field, PageHeader, Panel, SavedNotice, Toggle } from "@/components/admin/ui";
import { getSettings } from "@/lib/settings";
import { updateSettings } from "../../actions";

type SP = Promise<{ saved?: string }>;

export default async function SettingsPage({ searchParams }: { searchParams: SP }) {
  const { saved } = await searchParams;
  const s = await getSettings();
  return (
    <>
      <PageHeader title="Site settings" subtitle="Homepage text, announcement bar, disclosure and community links." />
      <SavedNotice show={saved === "1"} />
      <form action={updateSettings} className="space-y-6">
        <Panel title="Homepage">
          <div className="space-y-4">
            <Field label="Headline" hint="The last two words get the colour gradient.">
              <input name="heroTitle" defaultValue={s.heroTitle} className="input" />
            </Field>
            <Field label="Subheadline">
              <textarea name="heroSubtitle" rows={3} defaultValue={s.heroSubtitle} className="input" />
            </Field>
          </div>
        </Panel>
        <Panel title="Announcement bar">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Text (leave empty to hide)">
              <input name="announcement" defaultValue={s.announcement} className="input" placeholder="New: 120 coding roles paying $60+/hr" />
            </Field>
            <Field label="Link">
              <input name="announcementUrl" defaultValue={s.announcementUrl} className="input" placeholder="/categories/coding" />
            </Field>
          </div>
        </Panel>
        <Panel title="Disclosure and footer">
          <div className="space-y-4">
            <Field label="Short affiliate disclosure" hint="Shown next to every Apply button and in the footer. Required by most referral programs and by FTC rules.">
              <textarea name="disclosureShort" rows={2} defaultValue={s.disclosureShort} className="input" />
            </Field>
            <Field label="Footer note">
              <input name="footerNote" defaultValue={s.footerNote} className="input" />
            </Field>
          </div>
        </Panel>
        <Panel title="Community and contact">
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="WhatsApp channel URL">
              <input name="whatsappUrl" defaultValue={s.whatsappUrl} className="input" />
            </Field>
            <Field label="Telegram channel URL">
              <input name="telegramUrl" defaultValue={s.telegramUrl} className="input" />
            </Field>
            <Field label="Contact email">
              <input name="contactEmail" defaultValue={s.contactEmail} className="input" />
            </Field>
            <Toggle name="showAds" defaultChecked={s.showAds} label="Show display ads (needs NEXT_PUBLIC_ADSENSE_CLIENT)" />
          </div>
        </Panel>
        <button className="h-11 rounded-xl bg-brand-600 px-8 font-semibold text-white hover:bg-brand-700">Save settings</button>
      </form>
    </>
  );
}
