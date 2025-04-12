import {TSuggestQueries} from '../types/suggest-queries';

const parseToJson = (text: string) => {
  if (text.includes('window.google.ac.h')) {
    return JSON.parse(text.replace('window.google.ac.h(', '').slice(0, -1));
  }
  return JSON.parse(
    text.replace('google.sbox.p50 && google.sbox.p50(', '').slice(0, -1),
  );
};

const suggestQueries = async <T>(search: string) => {
  try {
    const url = new URL(
      'https://suggestqueries-clients6.youtube.com/complete/search?client=youtube&hl=en&gl=ph&callback=google.sbox.p50',
    );
    url.searchParams.append('q', search);
    const response = await (await fetch(url.href)).text();
    const suggestions = parseToJson(response) as TSuggestQueries;
    return suggestions[1].map(item => ({
      name: item[0],
    })) as T;
  } catch (error) {
    throw new Error(`Error suggestQueries: ${error}`);
  }
};

export default suggestQueries;
