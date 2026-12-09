// Central index/noindex directives. A post is indexed unless its `noindex`
// field is set; removed reviews return 410 with x-robots-tag noindex.

export const INDEX = { index: true, follow: true } as const;
export const NOINDEX = { index: false, follow: true } as const;
