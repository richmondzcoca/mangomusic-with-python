export const trimString = (text: string, length = 50) => {
  return text.length > length ? text.substring(0, length - 3) + '...' : text;
};
export const formatTitle = (title?: string, length = 50) => {
  if (!title) {
    return '';
  }
  title = title.toLowerCase().replace(/[^A-Z0-9]/gi, '-');
  return trimString(title, length);
};
