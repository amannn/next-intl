type ParamValue = string | number | boolean;

type ReadFrom<Path> = Path extends `${string}[${infer Rest}` ? ReadUntil<Rest> : [];

type ReadUntil<Path> = Path extends `${infer Match}]${infer Rest}`
  ? [Match, ...ReadFrom<Rest>]
  : [];

type RemovePrefixes<Key> = Key extends `[...${infer Name}`
  ? Name
  : Key extends `...${infer Name}`
    ? Name
    : Key;

type StrictParams<Pathname> = Pathname extends `${string}[${string}`
  ? {
      [Key in ReadFrom<Pathname>[number] as RemovePrefixes<Key>]: Key extends `[...${string}`
        ? Array<ParamValue> | undefined
        : Key extends `...${string}`
          ? Array<ParamValue>
          : ParamValue;
    }
  : never;

/**
 * The pathname without its static parts, e.g. `[orgSlug][...rest]` for
 * `/[orgSlug]/docs/[...rest]`. Brackets are matched like in `StrictParams`,
 * therefore all pathnames with the same template accept the same `params`.
 */
export type ParamsTemplate<Pathname> = Pathname extends `${string}[${infer Rest}`
  ? Rest extends `${infer Segment}]${infer Next}`
    ? `[${Segment}]${ParamsTemplate<Next>}`
    : `[${Rest}`
  : '';

export default StrictParams;
