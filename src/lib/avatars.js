export const AVATARS = {
  star: "⭐",
  cat: "🐱",
  rabbit: "🐰",
  lion: "🦁",
  panda: "🐼",
  rocket: "🚀",
  flower: "🌸",
  dolphin: "🐬",
  bee: "🐝",
  owl: "🦉",
  turtle: "🐢",
  butterfly: "🦋",
};

export const AVATAR_KEYS = Object.keys(AVATARS);

export const avatarEmoji = (key) => AVATARS[key] || AVATARS.star;