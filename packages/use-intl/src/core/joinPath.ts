export default function joinPath(parent: string | undefined, key: string) {
  return parent ? (key ? parent + '.' + key : parent) : key;
}
