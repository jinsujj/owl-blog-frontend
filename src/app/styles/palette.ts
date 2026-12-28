const palette = {
    dark: "#151515",
    black: "#222222",
    gray: "#c4c4c4",
    blue: "#18a0fb",
		darkBlue: '#0050b3',
    green: "#219653",
		darkGreen: '#389e0d',
		red: "#FF4D4D",
		blueHover: "#0056b3",
		lightGray: "#fafafa",
		darkGray: '#999',
		darkRed:'#ff0000',
  } as const;
  
  export default palette;
// 화면 전체에서 같이 쓰는 밝은/어두운 색 묶음
export const theme = {
  light: {
    bg: "#ffffff",
    surface: "#f7f7f8",
    hover: "#f0f0f2",
    border: "#ebebed",
    text: "#18181b",
    sub: "#52525b",
    muted: "#a1a1aa",
  },
  dark: {
    bg: "#121214",
    surface: "#18181b",
    hover: "#232327",
    border: "#2a2a2e",
    text: "#ececee",
    sub: "#a1a1aa",
    muted: "#6b6b73",
  },
} as const;

export const tone = (isDark: boolean) => (isDark ? theme.dark : theme.light);

// 회색 페이지 위에 올리는 카드
export const card = (isDark: boolean) => `
  border: 1px solid ${tone(isDark).border};
  border-radius: 12px;
  background-color: ${isDark ? theme.dark.surface : theme.light.bg};
`;
