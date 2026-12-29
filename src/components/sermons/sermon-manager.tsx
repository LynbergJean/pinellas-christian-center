import { getLocale, getTranslations } from "next-intl/server";
import { primaryButton, secondaryButton } from "@/components/announcements/button-styles";
import { Icon } from "@/components/icon";
import { Link } from "@/i18n/navigation";
import { formatDay } from "@/lib/format-date";
import { listSermons } from "@/lib/sermons";
import { DeleteSermon } from "./delete-sermon";

/** The pastor's list of sermons, with buttons to add, edit and delete. */
export async function SermonManager() {
  const t = await getTranslations("sermonEditor");
  const tPublic = await getTranslations("sermons");
  const locale = await getLocale();
  const sermons = await listSermons();

  return (
    <>
      <Link href="/admin/sermons/new" className={`${primaryButton} w-full text-xl sm:w-auto sm:justify-self-start`}>
        <Icon name="plus" />
        {t("new")}
      </Link>
      {!sermons?.length && <p className="mt-8 text-xl">{tPublic(sermons ? "empty" : "error")}</p>}
      <ul className="mt-8 grid gap-4">
        {sermons?.map(({ id, title, preached_on: date }) => (
          <li key={id} className="card p-6 sm:flex sm:items-center sm:justify-between sm:gap-8">
            <div className="min-w-0">
              <p className="text-lg text-ink-soft">{formatDay(date, locale, true)}</p>
              <h2 className="mt-1 text-2xl leading-tight font-semibold wrap-anywhere">{title}</h2>
            </div>
            <div className="mt-4 flex flex-wrap gap-3 sm:mt-0 sm:max-w-[60%] sm:shrink-0 sm:justify-end">
              <Link href={`/admin/sermons/${id}`} aria-label={`${t("edit")}: ${title}`} className={secondaryButton}>
                <Icon name="edit" />
                {t("edit")}
              </Link>
              <DeleteSermon id={id} title={title} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
