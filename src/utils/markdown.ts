const MARKDOWN_V2_SPECIALS = /[_*[\]()~`>#+\-=|{}.!\\]/g;

export const escapeMarkdownV2 = (text: string): string => text.replace(MARKDOWN_V2_SPECIALS, '\\$&');
