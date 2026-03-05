export const Env = {
  isDev: () => process.env.NODE_ENV !== 'production',
  isProd: () => process.env.NODE_ENV === 'production',
  isStaging: () => process.env.NODE_ENV === 'staging',
};

export const envSwitch = <T>(
  devValue: T,
  prodValue?: T,
  fallbackValue?: T,
): T | undefined => {
  if (Env.isDev()) {
    return devValue;
  } else if (prodValue) {
    return prodValue;
  }
  return fallbackValue;
};
