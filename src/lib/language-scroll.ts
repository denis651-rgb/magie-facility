const storageKey = "magie_language_scroll";
const sectionSelector = "main section, main article, footer.corporate-footer";

type Position = {
  pathname: string;
  scrollY: number;
  section?: { key: string | null; index: number; count: number; progress: number; alignHeading?: boolean };
};

function sectionKey(section: HTMLElement) {
  return section.id || section.getAttribute("aria-labelledby");
}

function readingLine() {
  return window.innerHeight * 0.2;
}

function headingInset() {
  return (document.querySelector(".public-brand")?.getBoundingClientRect().bottom ?? 0) + 16;
}

export function rememberLanguageScroll(href: string) {
  const destination = new URL(href, window.location.href);
  const position: Position = {
    pathname: destination.pathname,
    scrollY: window.scrollY,
  };
  if (position.scrollY > 0) {
    const sections = Array.from(document.querySelectorAll<HTMLElement>(sectionSelector));
    const line = readingLine();
    for (let index = sections.length - 1; index >= 0; index--) {
      const current = sections[index];
      const { top, bottom, height } = current.getBoundingClientRect();
      if (top > line || bottom <= line) continue;
      const key = sectionKey(current);
      const heading = key ? document.getElementById(key) : null;
      const headingTop = heading?.getBoundingClientRect().top;
      const alignHeading = headingTop !== undefined && headingTop >= -headingInset()
        && headingTop <= headingInset() && window.location.hash === `#${encodeURIComponent(key ?? "")}`;
      position.section = { key, index, count: sections.length, progress: (line - top) / height, alignHeading };
      if (key && heading) destination.hash = encodeURIComponent(key);
      break;
    }
  }

  try {
    sessionStorage.setItem(storageKey, JSON.stringify(position));
    sessionStorage.setItem("magie_skip_intro", "1");
  } catch {
    // Language navigation still works when storage is unavailable.
  }
  return destination.href;
}

export function restoreLanguageScroll(pathname: string) {
  let position: Position | undefined;
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (saved) position = JSON.parse(saved) as Position;
  } catch {
    return;
  }
  if (position?.pathname !== pathname) return;
  const savedPosition = position;

  function restore() {
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      // The stored position is only used to restore this navigation.
    }
    const { section, scrollY } = savedPosition;
    let top = scrollY;
    if (section) {
      const sections = Array.from(document.querySelectorAll<HTMLElement>(sectionSelector));
      const target = (section.key && sections.find((item) => sectionKey(item) === section.key))
        || (sections.length === section.count ? sections[section.index] : undefined);
      if (target) {
        const rect = target.getBoundingClientRect();
        top = window.scrollY + rect.top + rect.height * section.progress - readingLine();
        const heading = section.alignHeading && section.key ? document.getElementById(section.key) : null;
        if (heading) top = window.scrollY + heading.getBoundingClientRect().top - headingInset();
      }
    }
    window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
  }

  let frame = 0;
  const schedule = () => {
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(restore);
    });
  };
  if (document.readyState === "complete") {
    schedule();
  } else {
    window.addEventListener("load", schedule, { once: true });
  }
  return () => {
    window.removeEventListener("load", schedule);
    cancelAnimationFrame(frame);
  };
}
