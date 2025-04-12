const convertSecondsToTime = (elapsed_sec: number) => {
  const elapsed_ms = Math.floor(elapsed_sec * 1000);
  const hours = Math.floor(elapsed_sec / 3600);
  const min = Math.floor(elapsed_ms / 60000);
  const minutes = Math.floor((elapsed_sec - hours * 3600) / 60);
  const seconds = Math.floor((elapsed_ms - min * 60000) / 1000);
  return `${hours ? hours.toString().padStart(2, '0') + ':' : ''}${minutes
    .toString()
    .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};
export default convertSecondsToTime;
