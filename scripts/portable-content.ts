import type { Page } from "../src/payload-types";

const richTextTypes = new Set([
  "paragraph", "heading", "quote", "text", "tab", "linebreak",
  "list", "listitem", "link", "autolink", "horizontalrule",
]);

export function asObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function richTextNodes(children: unknown[]): Record<string, unknown>[] {
  return children.flatMap((child) => {
    const node = asObject(child);
    if (typeof node.type !== "string" || !richTextTypes.has(node.type)) return [];
    const nested = Array.isArray(node.children) ? richTextNodes(node.children) : undefined;
    const fields = asObject(node.fields);
    if (node.type === "link" || node.type === "autolink") {
      if (fields.linkType === "internal" || fields.doc) return nested ?? [];
      const url = typeof fields.url === "string" ? fields.url : node.url;
      if (
        typeof url !== "string" ||
        /^(data:|blob:)|(?:^|\/)(?:api\/)?media\//i.test(url.trim())
      ) return nested ?? [];
      return [{ ...node, fields: { url, linkType: "custom", newTab: fields.newTab === true }, children: nested ?? [] }];
    }
    return [{ ...node, ...(nested ? { children: nested } : {}) }];
  });
}

export function keepLocalUploads(
  incoming: NonNullable<Page["content"]>["root"]["children"],
  current: NonNullable<Page["content"]>["root"]["children"],
): NonNullable<Page["content"]>["root"]["children"] {
  const merged = [...incoming];
  const collectUploads = (nodes: typeof current): typeof current => nodes.flatMap((node) =>
    node.type === "upload" ? [node] : Array.isArray(node.children) ? collectUploads(node.children) : [],
  );
  let offset = 0;
  current.forEach((node, index) => {
    if (node.type === "upload") {
      merged.splice(Math.min(index, merged.length), 0, node);
      return;
    }
    const target = merged[index - offset];
    if (Array.isArray(node.children)) {
      if (target?.type === node.type && Array.isArray(target.children)) {
        merged[index - offset] = { ...target, children: keepLocalUploads(target.children, node.children) };
      } else {
        merged.push(...collectUploads(node.children));
      }
    }
    if (!richTextTypes.has(node.type)) offset++;
  });
  return merged;
}

export function portableRichText(value: unknown): Page["content"] {
  if (value === null) return null;
  const root = asObject(asObject(value).root);
  if (root.type === "root" && Array.isArray(root.children)) {
    return { root: { ...root, children: richTextNodes(root.children) } } as Page["content"];
  }
}
