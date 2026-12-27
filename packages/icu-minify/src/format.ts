import {
  type CompiledMessage,
  type CompiledNode,
  type DateTimeStyle,
  type DateTimeStyleOptions,
  type NumberStyle,
  type NumberStyleOptions,
  type PluralOptions,
  type SelectOptions,
  TYPE_DATE,
  TYPE_NUMBER,
  TYPE_PLURAL,
  TYPE_POUND,
  TYPE_SELECT,
  TYPE_SELECTORDINAL,
  TYPE_TIME
} from './types.ts';

// Re-export CompiledMessage type for consumers
export type {CompiledMessage} from './types.ts';

// Could potentially share this with `use-intl` if we had a shared package for both
export type FormatValues<RichTextElement = unknown> = Record<
  string,
  | string
  | number
  | bigint
  | boolean
  | Date
  | ((chunks: Array<string | RichTextElement>) => RichTextElement)
>;

export type Formats = {
  /** Applies to both `date` and `time` arguments and takes precedence over `date` and `time`. */
  dateTime?: Record<string, Intl.DateTimeFormatOptions>;
  /** Only applies to `date` arguments. */
  date?: Record<string, Intl.DateTimeFormatOptions>;
  /** Only applies to `time` arguments. */
  time?: Record<string, Intl.DateTimeFormatOptions>;
  number?: Record<string, Intl.NumberFormatOptions>;
};

export type FormatOptions = {
  formats?: Formats;
  formatters: {
    getDateTimeFormat(
      ...args: ConstructorParameters<typeof Intl.DateTimeFormat>
    ): Intl.DateTimeFormat;
    getNumberFormat(...args: ConstructorParameters<typeof Intl.NumberFormat>): Intl.NumberFormat;
    getPluralRules(...args: ConstructorParameters<typeof Intl.PluralRules>): Intl.PluralRules;
  };
  timeZone?: string;
};

export default function format<RichTextElement = string>(
  message: CompiledMessage,
  locale: string,
  values: FormatValues<RichTextElement> = {} as FormatValues<RichTextElement>,
  options: FormatOptions
): string | RichTextElement | Array<string | RichTextElement> {
  // Hot path for plain strings
  if (typeof message === 'string') {
    return message;
  }

  const result = optimizeResult(formatNodes(message, locale, values, options, undefined));
  // Empty strings are dropped while merging, but tag handlers still expect
  // `[]` for empty content (like `intl-messageformat`)
  return Array.isArray(result) && result.length === 0 ? '' : result;
}

type PluralContext = {
  value: number;
  locale: string;
};

function formatNodes<RichTextElement>(
  nodes: Array<CompiledNode>,
  locale: string,
  values: FormatValues<RichTextElement>,
  options: FormatOptions,
  pluralCtx: PluralContext | undefined
): Array<string | RichTextElement> {
  const result: Array<string | RichTextElement> = [];

  for (const node of nodes) {
    const formatted = formatNode(node, locale, values, options, pluralCtx);
    if (Array.isArray(formatted)) {
      result.push(...formatted);
    } else {
      result.push(formatted);
    }
  }

  return result;
}

function formatNode<RichTextElement>(
  node: CompiledNode,
  locale: string,
  values: FormatValues<RichTextElement>,
  options: FormatOptions,
  rawPluralCtx: PluralContext | undefined
): string | RichTextElement | Array<string | RichTextElement> {
  if (typeof node === 'string') {
    return node;
  }

  if (node === TYPE_POUND) {
    if (process.env.NODE_ENV !== 'production' && !rawPluralCtx) {
      throw new Error('# used outside of plural context');
    }
    const pluralCtx = rawPluralCtx as PluralContext;
    return options.formatters.getNumberFormat(pluralCtx.locale).format(pluralCtx.value);
  }

  const [name, type, ...rest] = node;

  // Simple argument: ["name"]
  if (type === undefined) {
    const value = getValue(values, name);
    if (process.env.NODE_ENV !== 'production') {
      if (typeof value === 'boolean') {
        throw new Error(
          `Invalid value for argument "${name}": Boolean values are not supported and should be converted to strings if needed.`
        );
      }
      if (value instanceof Date) {
        throw new Error(
          `Invalid value for argument "${name}": Date values are not supported for plain parameters. Use date formatting instead (e.g. {${name}, date}).`
        );
      }
    }
    return String(value);
  }

  // Tag: ["tagName", child1, child2, ...] - detected by non-number or pound marker
  if (typeof type !== 'number' || type === TYPE_POUND) {
    return formatTag(
      name,
      [type, ...rest] as Array<CompiledNode>,
      locale,
      values,
      options,
      rawPluralCtx
    );
  }

  // Typed nodes: ["name", TYPE, ...]
  switch (type) {
    case TYPE_SELECT:
      return formatSelect(name, rest[0] as SelectOptions, locale, values, options, rawPluralCtx);

    case TYPE_PLURAL:
      return formatPlural(
        name,
        rest[0] as PluralOptions,
        locale,
        values,
        options,
        'cardinal',
        rest[1] as number | undefined
      );

    case TYPE_SELECTORDINAL:
      return formatPlural(
        name,
        rest[0] as PluralOptions,
        locale,
        values,
        options,
        'ordinal',
        rest[1] as number | undefined
      );

    case TYPE_NUMBER:
      return formatNumberValue(name, rest[0] as NumberStyle | undefined, locale, values, options);

    case TYPE_DATE:
      return formatDateTimeValue(
        name,
        rest[0] as DateTimeStyle | undefined,
        locale,
        values,
        options,
        'date'
      );

    case TYPE_TIME:
      return formatDateTimeValue(
        name,
        rest[0] as DateTimeStyle | undefined,
        locale,
        values,
        options,
        'time'
      );

    default:
      if (process.env.NODE_ENV !== 'production') {
        throw new Error(`Unknown compiled node type: ${type}`);
      }
      return '';
  }
}

function getValue<RichTextElement>(
  values: FormatValues<RichTextElement>,
  name: string
): FormatValues<RichTextElement>[string] {
  if (process.env.NODE_ENV !== 'production' && !(name in values)) {
    throw new Error(`Missing value for argument "${name}"`);
  }
  return values[name];
}

function isNumeric(value: unknown) {
  return typeof value === 'number' || typeof value === 'bigint';
}

function formatSelect<RichTextElement>(
  name: string,
  options: SelectOptions,
  locale: string,
  values: FormatValues<RichTextElement>,
  formatOptions: FormatOptions,
  pluralCtx: PluralContext | undefined
): string | RichTextElement | Array<string | RichTextElement> {
  const value = String(getValue(values, name));
  // Precompiled messages are loaded via `JSON.parse`, which restores the
  // prototype that `compile` leaves out, so inherited keys must be skipped
  const branch: CompiledNode | undefined = {}.hasOwnProperty.call(options, value)
    ? options[value]
    : options.other;

  // oxlint-disable-next-line typescript/no-unnecessary-condition -- Messages can lack a branch the types assume to exist
  if (process.env.NODE_ENV !== 'production' && branch === undefined) {
    throw new Error(`No matching branch for select "${name}" with value "${value}"`);
  }

  return formatBranch(branch, locale, values, formatOptions, pluralCtx);
}

function formatPlural<RichTextElement>(
  name: string,
  options: PluralOptions,
  locale: string,
  values: FormatValues<RichTextElement>,
  formatOptions: FormatOptions,
  pluralType: Intl.PluralRulesOptions['type'],
  offset = 0
): string | RichTextElement | Array<string | RichTextElement> {
  const rawValue = getValue(values, name);

  if (process.env.NODE_ENV !== 'production' && !isNumeric(rawValue)) {
    throw new Error(`Expected number for plural argument "${name}", got ${typeof rawValue}`);
  }
  // `Intl.PluralRules` doesn't support bigint
  const value = Number(rawValue);

  // Exact matches ignore the offset, but `#` and the plural category use it
  const exactKey = `=${value}`;
  const pluralCtx = {value: value - offset, locale};

  if (exactKey in options) {
    return formatBranch(options[exactKey], locale, values, formatOptions, pluralCtx);
  }

  const category = formatOptions.formatters
    .getPluralRules(locale, {type: pluralType})
    .select(pluralCtx.value);
  const branch: CompiledNode | undefined = options[category] ?? options.other;

  // oxlint-disable-next-line typescript/no-unnecessary-condition -- Messages can lack a branch the types assume to exist
  if (process.env.NODE_ENV !== 'production' && branch === undefined) {
    throw new Error(`No matching branch for plural "${name}" with category "${category}"`);
  }

  return formatBranch(branch, locale, values, formatOptions, pluralCtx);
}

function formatBranch<RichTextElement>(
  branch: CompiledNode,
  locale: string,
  values: FormatValues<RichTextElement>,
  formatOptions: FormatOptions,
  pluralCtx: PluralContext | undefined
): string | RichTextElement | Array<string | RichTextElement> {
  if (typeof branch === 'string') {
    return branch;
  }
  if (branch === TYPE_POUND) {
    return formatNode(branch, locale, values, formatOptions, pluralCtx);
  }
  // Branch is an array - either a single complex node wrapped in array, or multiple nodes
  // formatNodes handles both correctly via formatNode's tag detection
  return formatNodes(branch as Array<CompiledNode>, locale, values, formatOptions, pluralCtx);
}

function formatNumberValue<RichTextElement>(
  name: string,
  style: NumberStyle | undefined,
  locale: string,
  values: FormatValues<RichTextElement>,
  formatOptions: FormatOptions
): string {
  const rawValue = getValue(values, name);
  if (process.env.NODE_ENV !== 'production' && !isNumeric(rawValue)) {
    throw new Error(`Expected number for argument "${name}", got ${typeof rawValue}`);
  }
  let value = rawValue as number | bigint;
  const opts = getNumberFormatOptions(style, formatOptions);
  // Not supported by `Intl.NumberFormat`
  if (opts?.scale) value = Number(value) * opts.scale;
  return formatOptions.formatters.getNumberFormat(locale, opts).format(value);
}

function formatDateTimeValue<RichTextElement>(
  name: string,
  style: DateTimeStyle | undefined,
  locale: string,
  values: FormatValues<RichTextElement>,
  formatOptions: FormatOptions,
  type: 'date' | 'time'
): string {
  const rawValue = getValue(values, name);
  if (process.env.NODE_ENV !== 'production' && !(rawValue instanceof Date)) {
    throw new Error(`Expected Date for argument "${name}", got ${typeof rawValue}`);
  }
  const date = rawValue as Date;
  const baseOpts = getDateTimeFormatOptions(style, type, formatOptions);

  // Global time zone is used as default, but format-specific one takes precedence
  const opts = {
    ...baseOpts,
    timeZone: baseOpts?.timeZone ?? formatOptions.timeZone
  };

  return formatOptions.formatters.getDateTimeFormat(locale, opts).format(date);
}

function getNumberFormatOptions(
  style: NumberStyle | undefined,
  formatOptions: FormatOptions
): NumberStyleOptions | undefined {
  if (!style) return undefined;

  if (typeof style === 'string') {
    if (formatOptions.formats?.number?.[style]) {
      return formatOptions.formats.number[style];
    }
    if (process.env.NODE_ENV !== 'production') {
      throw new Error(`Missing number format "${style}"`);
    }
    return undefined;
  }

  return style;
}

function getDateTimeFormatOptions(
  style: DateTimeStyle | undefined,
  type: 'date' | 'time',
  formatOptions: FormatOptions
): Intl.DateTimeFormatOptions | undefined {
  if (!style) return undefined;

  if (typeof style === 'string') {
    const formats = formatOptions.formats;
    const resolved = formats?.dateTime?.[style] ?? formats?.[type]?.[style];
    if (process.env.NODE_ENV !== 'production' && !resolved) {
      throw new Error(`Missing ${type} format "${style}"`);
    }
    return resolved;
  }

  return style as DateTimeStyleOptions;
}

function formatTag<RichTextElement>(
  name: string,
  children: Array<CompiledNode>,
  locale: string,
  values: FormatValues<RichTextElement>,
  formatOptions: FormatOptions,
  pluralCtx: PluralContext | undefined
): string | RichTextElement | Array<string | RichTextElement> {
  const rawHandler = getValue(values, name);

  if (process.env.NODE_ENV !== 'production' && typeof rawHandler !== 'function') {
    throw new Error(`Expected function for tag handler "${name}"`);
  }
  const handler = rawHandler as (chunks: Array<string | RichTextElement>) => RichTextElement;

  const formattedChildren = formatNodes(children, locale, values, formatOptions, pluralCtx);
  const optimized = optimizeResult(formattedChildren);
  const childArray = Array.isArray(optimized) ? optimized : [optimized];
  return handler(childArray);
}

function optimizeResult<RichTextElement>(
  result: Array<string | RichTextElement>
): string | RichTextElement | Array<string | RichTextElement> {
  if (result.length === 0) {
    return '';
  }

  const merged: Array<string | RichTextElement> = [];
  let currentString = '';

  for (const item of result) {
    if (typeof item === 'string') {
      currentString += item;
    } else {
      if (currentString) {
        merged.push(currentString);
        currentString = '';
      }
      merged.push(item);
    }
  }

  if (currentString) {
    merged.push(currentString);
  }

  if (merged.length === 1) {
    return merged[0];
  }

  return merged;
}
