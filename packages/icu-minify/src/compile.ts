import {
  type DateElement,
  type DateTimeSkeleton,
  type MessageFormatElement,
  type NumberElement,
  type NumberSkeleton,
  parse,
  type PluralElement as PluralElementBase,
  type SelectElement,
  type TagElement,
  type TimeElement,
  TYPE
} from '@formatjs/icu-messageformat-parser';
import {
  type CompiledMessage,
  type CompiledNode,
  type DateTimeStyleOptions,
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

export default function compile(message: string): CompiledMessage {
  const ast = parse(message);
  const compiled = compileNodes(ast);

  if (compiled.length === 0) {
    return '';
  }
  if (compiled.length === 1 && typeof compiled[0] === 'string') {
    return compiled[0];
  }

  return compiled;
}

function compileNodes(nodes: Array<MessageFormatElement>): Array<CompiledNode> {
  const result: Array<CompiledNode> = [];

  for (const node of nodes) {
    const compiled = compileNode(node);
    if (
      typeof compiled === 'string' &&
      result.length > 0 &&
      typeof result[result.length - 1] === 'string'
    ) {
      (result[result.length - 1] as string) += compiled;
    } else {
      result.push(compiled);
    }
  }

  return result;
}

function compileNodesToNode(nodes: Array<MessageFormatElement>): CompiledNode {
  const compiled = compileNodes(nodes);

  if (compiled.length === 0) {
    return '';
  }
  if (compiled.length === 1) {
    const node = compiled[0];
    // Only unwrap strings and pound signs, not array-based nodes (tags, typed nodes)
    // This preserves structure for formatBranch to correctly identify single nodes vs arrays
    if (typeof node === 'string' || node === TYPE_POUND) {
      return node;
    }
  }
  return compiled as unknown as CompiledNode;
}

function compileNode(node: MessageFormatElement): CompiledNode {
  switch (node.type) {
    case TYPE.literal:
      return node.value;

    case TYPE.argument:
      return [node.value];

    case TYPE.number:
      return compileNumber(node);

    case TYPE.date:
      return compileDate(node);

    case TYPE.time:
      return compileTime(node);

    case TYPE.select:
      return compileSelect(node);

    case TYPE.plural:
      return compilePlural(node);

    case TYPE.pound:
      return TYPE_POUND;

    case TYPE.tag:
      return compileTag(node);

    default:
      throw new Error(`Unknown AST node type: ${(node as {type: number}).type}`);
  }
}

function compileNumber(node: NumberElement): CompiledNode {
  const result: CompiledNode = [node.value, TYPE_NUMBER];

  const style = compileNumberStyle(node.style);
  if (style !== undefined) {
    result.push(style);
  }

  return result;
}

function compileNumberStyle(
  style: NumberElement['style']
): string | NumberStyleOptions | undefined {
  if (!style) {
    return undefined;
  }

  if (typeof style === 'string') {
    return style;
  }

  if ('parsedOptions' in style) {
    const opts = (style as NumberSkeleton).parsedOptions;
    return Object.keys(opts).length > 0 ? (opts as NumberStyleOptions) : undefined;
  }

  return undefined;
}

function compileDate(node: DateElement): CompiledNode {
  const result: CompiledNode = [node.value, TYPE_DATE];

  const style = compileDateTimeStyle(node.style);
  if (style !== undefined) {
    result.push(style);
  }

  return result;
}

function compileTime(node: TimeElement): CompiledNode {
  // Like `intl-messageformat`, `{value, time}` uses the `medium` style
  return [node.value, TYPE_TIME, compileDateTimeStyle(node.style) ?? 'medium'];
}

function compileDateTimeStyle(
  style: DateElement['style']
): string | DateTimeStyleOptions | undefined {
  if (!style) {
    return undefined;
  }

  if (typeof style === 'string') {
    return style;
  }

  if ('parsedOptions' in style) {
    const {parsedOptions, pattern} = style as DateTimeSkeleton;
    const opts = parsedOptions as DateTimeStyleOptions;

    // The parser only resolves these if it knows the locale. Leaving out
    // `hourCycle` for `j` makes `Intl` use the one of the locale.
    const localeHour = /j+|J+/.exec(pattern.replace(/'[^']*'/g, ''))?.[0];
    if (localeHour) {
      opts.hour = localeHour.length % 2 ? 'numeric' : '2-digit';
      if (localeHour.startsWith('J')) opts.hourCycle = 'h23';
    }

    return Object.keys(opts).length > 0 ? opts : undefined;
  }

  return undefined;
}

function compileSelect(node: SelectElement): CompiledNode {
  const options = Object.create(null) as SelectOptions;

  for (const [key, option] of Object.entries(node.options)) {
    options[key] = compileNodesToNode(option.value);
  }

  return [node.value, TYPE_SELECT, options];
}

function compilePlural(node: PluralElementBase): CompiledNode {
  const options = Object.create(null) as PluralOptions;

  for (const [key, option] of Object.entries(node.options)) {
    options[key] = compileNodesToNode(option.value);
  }

  const type = node.pluralType === 'ordinal' ? TYPE_SELECTORDINAL : TYPE_PLURAL;
  return node.offset ? [node.value, type, options, node.offset] : [node.value, type, options];
}

function compileTag(node: TagElement): CompiledNode {
  const children = compileNodes(node.children);
  const result: Array<unknown> = [node.value];

  // Tags have no type number - detected at runtime by typeof node[1] !== 'number'
  // Empty tags get an empty string child to distinguish from simple arguments
  if (children.length === 0) {
    result.push('');
  } else {
    result.push(...children);
  }

  return result as CompiledNode;
}
