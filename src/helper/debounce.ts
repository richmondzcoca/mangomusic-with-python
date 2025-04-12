export const debounce = <T>(
  func: (args: T) => void | Promise<void>,
  timeout = 300,
) => {
  let timer: ReturnType<typeof setTimeout>;
  return (args: T) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      func(args);
    }, timeout);
  };
};

export const debounceDelayTimeOut = (
  callBack: (args?: any) => void,
  delay = 300,
) => {
  const timeout = setTimeout(() => {
    callBack();
  }, delay);
  return {
    clearTimeOut: () => clearTimeout(timeout),
  };
};
