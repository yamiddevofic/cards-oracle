// The longest word of a name decides how large it can be written: a name is
// never cut in two.
export const longest = title => Math.max(6, ...String(title).split(/\s+/).map(word => word.length))
