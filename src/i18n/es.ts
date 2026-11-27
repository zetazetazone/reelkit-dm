// The Spanish dictionary, keyed by the English text. One file per part of the console, so they can be edited apart.
// Spanish: neutral, "tú", short and plain, the way Reelkit talks (see the README's language note).
import { ES_SHELL } from "./es_shell";
import { ES_PAGES } from "./es_pages";
import { ES_EDITOR } from "./es_editor";

export const ES: Record<string, string> = { ...ES_SHELL, ...ES_PAGES, ...ES_EDITOR };
export { ES_EDITOR };
