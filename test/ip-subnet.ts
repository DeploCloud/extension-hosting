// A copy of the subnet rules of Deplo (`lib/infra/ip-subnet.ts` there), so the fake Deplo of these tests answers as the real one.
const IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

function parseHostAddress(
  raw: string,
): { kind: "ipv4" | "ipv6"; host: string } | null {
  const s = raw.trim().toLowerCase();
  const octets = IPV4.exec(s)?.slice(1).map(Number);
  if (octets)
    return octets.every((o) => o <= 255)
      ? { kind: "ipv4", host: octets.join(".") }
      : null;
  if (!s.includes(":") || !/^[0-9a-f:.]+$/.test(s)) return null;
  try {
    const host = new URL(`http://[${s}]/`).hostname.slice(1, -1);
    return { kind: "ipv6", host };
  } catch {
    return null;
  }
}

export interface Subnet {
  /** Without host bits: `203.0.113.0/29`. */
  cidr: string;
  family: "ipv4" | "ipv6";
  first: bigint;
  size: bigint;
}

// Wider ones are a typo, not a customer's.
const WIDEST = { ipv4: 16, ipv6: 32 };

function toNumber(address: string): { family: Subnet["family"]; n: bigint } {
  const p = parseHostAddress(address);
  if (p?.kind === "ipv4")
    return {
      family: "ipv4",
      n: p.host
        .split(".")
        .reduce((n, o) => (n << BigInt(8)) | BigInt(o), BigInt(0)),
    };
  if (p?.kind !== "ipv6") throw new Error(`${address} is not an address`);
  const [head, tail] = p.host
    .split("::")
    .map((half) => (half ? half.split(":") : []));
  const zeros = Array(8 - head.length - (tail?.length ?? 0)).fill("0");
  return {
    family: "ipv6",
    n: [...head, ...zeros, ...(tail ?? [])].reduce(
      (n, g) => (n << BigInt(16)) | BigInt(`0x${g}`),
      BigInt(0),
    ),
  };
}

function toAddress(family: Subnet["family"], n: bigint): string {
  const [parts, bits] = family === "ipv4" ? [4, BigInt(8)] : [8, BigInt(16)];
  const groups = Array.from(
    { length: parts },
    (_, i) =>
      (n >> (BigInt(parts - 1 - i) * bits)) & ((BigInt(1) << bits) - BigInt(1)),
  );
  if (family === "ipv4") return groups.join(".");
  return parseHostAddress(groups.map((g) => g.toString(16)).join(":"))!.host;
}

export function parseSubnet(raw: string): Subnet | null {
  const [, address, length] =
    /^([0-9a-f:.]+)\/(\d{1,3})$/i.exec(raw.trim()) ?? [];
  const kind = address && parseHostAddress(address)?.kind;
  if (!kind) return null;
  const total = kind === "ipv4" ? 32 : 128;
  const bits = Number(length);
  if (bits < WIDEST[kind] || bits > total) return null;
  const size = BigInt(1) << BigInt(total - bits);
  const { n } = toNumber(address);
  const first = n - (n % size);
  return {
    cidr: `${toAddress(kind, first)}/${bits}`,
    family: kind,
    first,
    size,
  };
}

export const addressAt = (s: Subnet, i: bigint) =>
  toAddress(s.family, s.first + i);

export function isInside(s: Subnet, address: string): boolean {
  const kind = parseHostAddress(address)?.kind;
  if (kind !== s.family) return false;
  const { n } = toNumber(address);
  return n >= s.first && n < s.first + s.size;
}

export const overlap = (a: Subnet, b: Subnet) =>
  a.family === b.family &&
  a.first < b.first + b.size &&
  b.first < a.first + a.size;

/** The first `count` addresses that are not in `not`, in order. */
export function freeIn(
  s: Subnet,
  not: ReadonlySet<string>,
  count: number,
): string[] {
  const free: string[] = [];
  for (let i = BigInt(0); i < s.size && free.length < count; i++) {
    const address = addressAt(s, i);
    if (!not.has(address)) free.push(address);
  }
  return free;
}
