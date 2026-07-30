const isWideCharacter = (character: string): boolean => {
  const codePoint = character.codePointAt(0) ?? 0;

  // Unicode: All full-width characters...
  return (
    codePoint >= 0x1100 &&
    (
      codePoint <= 0x115f ||
      codePoint === 0x2329 ||
      codePoint === 0x232a ||
      (codePoint >= 0x2e80 && codePoint <= 0xa4cf) ||
      (codePoint >= 0xac00 && codePoint <= 0xd7a3) ||
      (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
      (codePoint >= 0xfe10 && codePoint <= 0xfe6f) ||
      (codePoint >= 0xff01 && codePoint <= 0xff60) ||
      (codePoint >= 0xffe0 && codePoint <= 0xffe6) ||
      (codePoint >= 0x1f300 && codePoint <= 0x1faff) ||
      (codePoint >= 0x20000 && codePoint <= 0x3fffd)
    )
  );
};

export const truncateNicknameToWidth = (
  nickname: string,
  maxWidth: number
): string => {
  let width = 0;
  let result = "";

  for (const character of nickname) {
    const characterWidth = isWideCharacter(character) ? 2 : 1;
    if (width + characterWidth > maxWidth) break;
    result += character;
    width += characterWidth;
  }

  return result;
};
