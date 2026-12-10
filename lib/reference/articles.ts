import type { Msg } from "@/lib/vast-inspect/model";

/**
 * The public VAST reference (ADR-0041).
 *
 * A domain dataset, the same shape as the validator's rule catalogue: both
 * languages are mandatory on the type, and the chrome around the pages stays
 * in the dictionary. Each page answers one search a buyer actually types, in
 * the words the validator already uses, and stops. A rating, a count of users,
 * or a page per rule would be invented.
 *
 * `updated` is the day the prose last changed. The sitemap reports it as
 * `lastmod` and must not replace it with the time of the request.
 */

export type ReferenceGroup = "guide" | "error";

export type ReferenceBlock =
  | { kind: "p"; text: Msg }
  | { kind: "h"; text: Msg }
  /** Machine text. The same bytes in both languages: an element, not a sentence. */
  | { kind: "code"; text: string };

export type ReferenceArticle = {
  slug: string;
  group: ReferenceGroup;
  /** The validator rule this page explains, when it explains one. */
  ruleId?: string;
  title: Msg;
  description: Msg;
  updated: string;
  blocks: ReferenceBlock[];
};

const UPDATED = "2026-12-10";

export const REFERENCE_ARTICLES: readonly ReferenceArticle[] = [
  {
    slug: "vast-versions",
    group: "guide",
    updated: UPDATED,
    title: { ru: "Версии VAST, от 2.0 до 4.3", en: "VAST versions, 2.0 through 4.3" },
    description: {
      ru: "Что атрибут version говорит плееру и чем версии VAST отличаются для тега, который надо отдать.",
      en: "What the version attribute tells a player, and which VAST version a tag should declare.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          ru: "Атрибут version на корневом элементе VAST говорит плееру, по каким правилам разбирать документ. Нет атрибута или значение не из спецификации — плеер вправе отклонить тег с кодом 102. Выпущенные значения: 2.0, 3.0, 4.0, 4.1, 4.2, 4.3.",
          en: "The version attribute on the root VAST element tells the player which rules to parse by. A missing attribute, or a value that is not a published specification, is grounds to reject the tag with code 102. The published values are 2.0, 3.0, 4.0, 4.1, 4.2 and 4.3.",
        },
      },
      { kind: "h", text: { ru: "Что меняется между версиями", en: "What changes between versions" } },
      {
        kind: "p",
        text: {
          ru: "2.0 — линейный видеоконверт, который ещё принимают старые плееры. 3.0 добавляет skipoffset, под и более широкий набор событий. 4.0 добавляет mezzanine, UniversalAdId, viewable impression и категории объявления. С 4.1 у InLine обязателен непустой AdServingId. 4.2 — документ интерактивного креатива. 4.3 уточняет ту же модель и не имеет опубликованной XSD, поэтому одной проверкой схемы его не подтвердить.",
          en: "2.0 is the linear video envelope older players still accept. 3.0 adds skipoffset, pods and a wider tracking set. 4.0 adds a mezzanine file, UniversalAdId, viewable impression and ad categories. From 4.1 an InLine must carry a non-empty AdServingId. 4.2 is the document for an interactive creative. 4.3 tightens the same model and has no published XSD, so a schema check alone cannot confirm it.",
        },
      },
      {
        kind: "p",
        text: {
          ru: "Интерактивный креатив CreoSmith отдаётся как InLine версии 4.2. Обычное видео — той версии, которую выбрал владелец, от 2.0 до 4.3. Чужой тег мы не оборачиваем.",
          en: "An interactive CreoSmith creative is served as a 4.2 InLine. A plain video creative uses the version its owner picked, from 2.0 to 4.3. We do not wrap someone else's tag.",
        },
      },
      { kind: "code", text: '<VAST version="4.2">' },
    ],
  },
  {
    slug: "vpaid-and-simid",
    group: "guide",
    updated: UPDATED,
    title: { ru: "VPAID и SIMID", en: "VPAID and SIMID" },
    description: {
      ru: "Чем VPAID 2.0 отличается от SIMID 1.1 внутри одного VAST-тега и какой формат просить у плеера.",
      en: "How VPAID 2.0 differs from SIMID 1.1 inside one VAST tag, and which format to ask a player for.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          ru: "Оба формата кладут интерактивный креатив в видеослот VAST. Они не заменяют сам документ. Документ — конверт, формат — то, что плеер из него загружает. MRAID сюда не относится: это API медийной рекламы внутри приложения, не видеоконвейер.",
          en: "Both formats put an interactive creative in a VAST video slot. Neither replaces the document. The document is the envelope, and the format is what the player loads from it. MRAID is a different thing: an in-app display API, not this video pipeline.",
        },
      },
      { kind: "h", text: { ru: "SIMID", en: "SIMID" } },
      {
        kind: "p",
        text: {
          ru: "SIMID 1.1 запускает креатив в изолированном iframe и говорит с плеером через postMessage. У современного плеера просят его. В теге это InteractiveCreativeFile с apiFramework SIMID рядом с основным видео.",
          en: "SIMID 1.1 runs the creative in a sandboxed iframe and talks to the player over postMessage. It is the format to ask a current player for. The tag points at it with InteractiveCreativeFile and apiFramework SIMID, beside the base video.",
        },
      },
      { kind: "h", text: { ru: "VPAID", en: "VPAID" } },
      {
        kind: "p",
        text: {
          ru: "VPAID 2.0 выполняет JavaScript в контексте самого плеера. IAB его вывел из обращения, и часть DSP, включая Google Ad Manager, его ограничивает или не принимает. Он остаётся форматом, который доходит до старых плееров. Первый MediaFile — application/javascript с apiFramework VPAID. Видео после него — запасной ролик, не интерактив. Если видео стоит первым, Fluid Player проигрывает запасной ролик и юнит не загружает.",
          en: "VPAID 2.0 runs JavaScript in the player's own context. IAB has deprecated it, and some DSPs, including Google Ad Manager, limit or drop it. It remains the format that still reaches older players. The first MediaFile is application/javascript with apiFramework VPAID. A video file after it is the fallback, not the interactive unit. With the video first, Fluid Player plays the fallback and never loads the unit.",
        },
      },
      {
        kind: "p",
        text: {
          ru: "Формат выбирается на креатив. Один шаблон может отдавать оба.",
          en: "The format is chosen per creative. One template can serve both.",
        },
      },
    ],
  },
  {
    slug: "not-a-vast-document",
    group: "error",
    ruleId: "VAST-root-element",
    updated: UPDATED,
    title: { ru: "Ответ не является VAST", en: "The response is not a VAST document" },
    description: {
      ru: "Плеер запросил тег и получил документ, корневой элемент которого не VAST. Обычно это HTML-ошибка или JSON.",
      en: "The player asked for a tag and got a document whose root element is not VAST. Usually an HTML error page or JSON.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          ru: "Корневой элемент ответа не VAST. Чаще всего по адресу тега отдаётся HTML-страница ошибки или JSON. IAB записывает это как ошибку 101.",
          en: "The response's root element is not VAST. The address usually returns an HTML error page or a JSON body. IAB records this as error 101.",
        },
      },
      {
        kind: "p",
        text: {
          ru: "Запрашивайте сам VAST-эндпоинт. Первые байты ответа — элемент VAST, не doctype и не фигурная скобка.",
          en: "Request the VAST endpoint itself. The first bytes of the response are a VAST element, not a doctype and not a brace.",
        },
      },
    ],
  },
  {
    slug: "missing-version",
    group: "error",
    ruleId: "VAST-version-attribute",
    updated: UPDATED,
    title: { ru: "У VAST нет атрибута version", en: "The VAST element has no version attribute" },
    description: {
      ru: "Без version плеер не знает, по каким правилам разбирать документ, и может отклонить его с кодом 102.",
      en: "Without version a player cannot choose a parse, and may reject the document with code 102.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          ru: "У корневого элемента нет атрибута version. Плеер не может выбрать правила разбора и вправе отклонить документ с кодом 102.",
          en: "The root element has no version attribute. The player cannot choose parsing rules and may reject the document with code 102.",
        },
      },
      { kind: "code", text: '<VAST version="4.2">' },
      {
        kind: "p",
        text: {
          ru: "Значение — одно из 2.0, 3.0, 4.0, 4.1, 4.2, 4.3.",
          en: "The value is one of 2.0, 3.0, 4.0, 4.1, 4.2, 4.3.",
        },
      },
    ],
  },
  {
    slug: "unknown-version",
    group: "error",
    ruleId: "VAST-version-known",
    updated: UPDATED,
    title: { ru: "Версия VAST не из спецификации", en: "The VAST version is not a published one" },
    description: {
      ru: "Объявленная версия не входит в 2.0, 3.0, 4.0, 4.1, 4.2, 4.3. Плеер разбирает документ по правилам, которых для этого значения нет.",
      en: "The declared version is not 2.0, 3.0, 4.0, 4.1, 4.2 or 4.3. The player has no rules for that value.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          ru: "Атрибут version есть, но его значение не из выпущенных спецификаций. Для плеера это тот же отказ, что и отсутствующий атрибут: правил разбора нет. Сначала проверьте опечатку, потом остальной документ.",
          en: "The version attribute is present, and its value is not a published specification. A player treats that like a missing attribute: there are no rules to parse by. Check the attribute for a typo before changing the rest of the document.",
        },
      },
    ],
  },
  {
    slug: "empty-vast",
    group: "error",
    ruleId: "VAST-has-ad",
    updated: UPDATED,
    title: { ru: "Пустой VAST", en: "An empty VAST response" },
    description: {
      ru: "Документ без элемента Ad — законный ответ «нет показа». Пустой Ad внутри документа — уже не ответ, а сломанный креатив.",
      en: "A document with no Ad element is a legal no-fill. An Ad with nothing inside it is a broken creative.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          ru: "VAST без единого элемента Ad — законный способ сказать, что показа нет. Это не сломанный креатив. Если креатив ожидался, причина в таргетинге, бюджете или частотном ограничении на стороне ad-сервера.",
          en: "A VAST document with no Ad element is a legal way to say there is no fill. It is not a broken creative. If a creative was expected, the cause is targeting, budget or a frequency cap on the ad server.",
        },
      },
      {
        kind: "p",
        text: {
          ru: "Элемент Ad, в котором нет ни InLine, ни Wrapper, — другое. Плееру есть что открыть и нечего показать. Честная форма отказа — пустой VAST, а не пустой Ad.",
          en: "An Ad element that contains neither InLine nor Wrapper is different. The player has an ad and nothing to show. The honest no-fill is an empty VAST, not an empty Ad.",
        },
      },
    ],
  },
  {
    slug: "url-needs-cdata",
    group: "error",
    ruleId: "VAST-url-needs-cdata",
    updated: UPDATED,
    title: { ru: "URL в VAST без CDATA", en: "A VAST URL that is not in CDATA" },
    description: {
      ru: "Адрес с символами & или < без CDATA разбирается только потому, что & записан как &amp;. Парсеры в этом расходятся.",
      en: "A URL containing & or < and not wrapped in CDATA parsed only because & was written as &amp;. Parsers disagree on that.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          ru: "URL трекинга или медиа содержит & или < и не обёрнут в CDATA. Документ разобрался только потому, что амперсанд записан как &amp;. Парсеры расходятся в том, как это читать. Оберните адрес в CDATA и пишите его как есть.",
          en: "A tracking or media URL contains & or < and is not wrapped in CDATA. It parsed only because the ampersand was written as &amp;. Parsers disagree on how to read that. Wrap the address in CDATA and write it literally.",
        },
      },
      {
        kind: "code",
        text: "<Impression><![CDATA[https://example.com/imp?a=1&b=2]]></Impression>",
      },
    ],
  },
  {
    slug: "unreplaced-macro",
    group: "error",
    ruleId: "VAST-unreplaced-macro",
    updated: UPDATED,
    title: { ru: "В VAST остался макрос", en: "A VAST macro was left unreplaced" },
    description: {
      ru: "В URL остались квадратные скобки, которые плеер не подставляет. Запрос уходит с ними внутри и обычно отвечает 404.",
      en: "A URL still contains square brackets a player does not substitute. The request goes out with them in it and usually returns 404.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          ru: "Квадратные скобки, которые плеер не подставляет, — шаблон, который ad-сервер должен был заполнить и не заполнил. Запрос уходит со скобками в адресе и обычно отвечает 404. Макросы, которые подставляет сам плеер, например CACHEBUSTING и TIMESTAMP, ошибкой не являются.",
          en: "Square brackets a player does not substitute are a template the ad server should have filled and did not. The request goes out with the brackets in the address and usually returns 404. Macros the player itself substitutes, such as CACHEBUSTING and TIMESTAMP, are not this fault.",
        },
      },
      {
        kind: "p",
        text: {
          ru: "Проверка смотрит только URL. Заголовок вида Big [SALE] — заголовок, не забытый макрос.",
          en: "The check looks at URLs only. A title such as Big [SALE] is a title, not a forgotten macro.",
        },
      },
    ],
  },
  {
    slug: "url-whitespace",
    group: "error",
    ruleId: "VAST-url-whitespace",
    updated: UPDATED,
    title: { ru: "Пробел или перенос в URL", en: "A space or a line break in a URL" },
    description: {
      ru: "XML сохраняет пробел и перенос строки в адресе. Плеер получает битый URL и может отклонить документ с кодом 101.",
      en: "XML keeps a space or a line break inside a URL. The player receives a broken address and may reject the document with code 101.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          ru: "Адрес перенесён на другую строку ради читаемости шаблона, или в нём есть пробел. XML пробелы сохраняет, плеер получает битый URL и может отклонить документ с кодом 101. Держите адрес в одну строку. Настоящий пробел кодируйте как %20.",
          en: "The address was wrapped onto another line to keep a template readable, or it contains a space. XML preserves the whitespace, the player receives a broken URL, and it may reject the document with code 101. Keep the address on one line. Encode a real space as %20.",
        },
      },
    ],
  },
  {
    slug: "mixed-http-https",
    group: "error",
    ruleId: "VAST-mixed-scheme",
    updated: UPDATED,
    title: { ru: "В одном теге http и https", en: "One tag mixes http and https" },
    description: {
      ru: "Часть адресов тега откроется, часть браузер заблокирует. Показы и трекинг после этого не сходятся.",
      en: "Some addresses in the tag will load and the browser will block the rest. Impressions and tracking then disagree.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          ru: "В документе есть и http, и https. Страница по https заблокирует http-ресурсы и загрузит остальные. Часть метрик не досчитывается, и по документу не видно, какая именно. Переведите все адреса на https.",
          en: "The document contains both http and https. A page served over https blocks the http resources and loads the rest. Some metrics come up short, and the document does not show which. Move every address to https.",
        },
      },
    ],
  },
  {
    slug: "missing-adserving-id",
    group: "error",
    ruleId: "VAST-adserving-id-required",
    updated: UPDATED,
    title: { ru: "Нет AdServingId", en: "AdServingId is missing" },
    description: {
      ru: "С VAST 4.1 у InLine обязателен непустой AdServingId. Это идентификатор, по которому покупатель и продавец сверяют логи.",
      en: "From VAST 4.1 an InLine must carry a non-empty AdServingId. Buyer and seller reconcile logs on it.",
    },
    blocks: [
      {
        kind: "p",
        text: {
          ru: "Начиная с VAST 4.1 элемент AdServingId в InLine обязателен и не должен быть пустым. Это единственный идентификатор, общий для всей цепочки обёрток. Значение уникально на показ.",
          en: "From VAST 4.1 the AdServingId element in an InLine is required and must not be empty. It is the only identifier shared across a wrapper chain. The value is unique to the impression.",
        },
      },
      {
        kind: "p",
        text: {
          ru: "У Wrapper этого элемента нет. Обёртка читает значение через макрос ADSERVINGID. Требовать элемент у обёртки — ложная ошибка.",
          en: "A Wrapper does not carry the element. It reads the value through the ADSERVINGID macro. Demanding the element of a wrapper is a false positive.",
        },
      },
    ],
  },
];

const BY_SLUG = new Map(REFERENCE_ARTICLES.map((article) => [article.slug, article]));

export function referenceArticle(slug: string): ReferenceArticle | undefined {
  return BY_SLUG.get(slug);
}

/** The index plus every article. Sitemap and static generation share this list. */
export function referencePaths(): { path: string; updated: string }[] {
  const latest = REFERENCE_ARTICLES.reduce(
    (max, article) => (article.updated > max ? article.updated : max),
    UPDATED,
  );
  return [
    { path: "/reference", updated: latest },
    ...REFERENCE_ARTICLES.map((article) => ({
      path: `/reference/${article.slug}`,
      updated: article.updated,
    })),
  ];
}
