// Read only the central index of one standalone ZIP. See reader/README.md.
(() => {
  'use strict';
  const MAX32 = 0xffffffff;
  const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  const u16 = (v, i) => v.getUint16(i, true);
  const u32 = (v, i) => v.getUint32(i, true);

  function check(ok, message = 'ZIP 목록 구조가 손상되었거나 지원하지 않는 형식입니다.') {
    if (!ok) throw new Error(message);
  }

  function u64(v, i) {
    const n = u32(v, i + 4) * 4294967296 + u32(v, i);
    check(Number.isSafeInteger(n), 'ZIP64 값이 정밀하게 읽을 수 있는 범위를 넘습니다.');
    return n;
  }

  async function range(file, start, length) {
    check(start >= 0 && length >= 0 && length <= file.size - start);
    const data = await file.slice(start, start + length).arrayBuffer();
    check(data.byteLength === length, 'ZIP 목록을 모두 읽지 못했습니다.');
    return new DataView(data);
  }

  async function footer(file) {
    check(Number.isSafeInteger(file.size) && file.size >= 22);
    let pos = file.size - 22;
    let v = await range(file, pos, 22);
    if (u32(v, 0) !== 0x06054b50 || u16(v, 20) !== 0) {
      // With a variable-length comment the end marker has no fixed offset.
      const start = Math.max(0, pos - 65535);
      const tail = await range(file, start, file.size - start);
      let found = false;
      for (let i = pos - start; i >= 0; --i) {
        if (u32(tail, i) !== 0x06054b50 || i + 22 + u16(tail, i + 20) !== tail.byteLength) continue;
        check(!found, 'ZIP 종료 레코드가 여러 개입니다.');
        found = true;
        pos = start + i;
        v = new DataView(tail.buffer, i, 22);
      }
      check(found, '독립 ZIP의 종료 레코드를 찾지 못했습니다.');
    }
    const split = '여러 볼륨으로 나뉜 ZIP은 지원하지 않습니다.';
    check(!u16(v, 4) && !u16(v, 6) && u16(v, 8) === u16(v, 10), split);
    let count = u16(v, 10), length = u32(v, 12), offset = u32(v, 16);
    if (offset + length !== pos || length === MAX32 || offset === MAX32) {
      const locator = await range(file, pos - 20, 20);
      check(u32(locator, 0) === 0x07064b50);
      check(!u32(locator, 4) && u32(locator, 16) === 1, split);
      const zpos = u64(locator, 8);
      check(zpos === pos - 76);
      const z = await range(file, zpos, 56);
      check(u32(z, 0) === 0x06064b50 && u64(z, 4) === 44);
      check(!u32(z, 16) && !u32(z, 20) && u64(z, 24) === u64(z, 32), split);
      check((count === 65535 || count === u64(z, 32)) &&
            (length === MAX32 || length === u64(z, 40)) &&
            (offset === MAX32 || offset === u64(z, 48)));
      count = u64(z, 32);
      length = u64(z, 40);
      offset = u64(z, 48);
      check(offset + length === zpos);
    }
    check(count <= 500000 && length <= 64 * 1024 * 1024, 'ZIP 목록이 50만 항목 또는 64 MiB를 넘습니다.');
    check(count * 46 <= length && (count > 0 || (length === 0 && offset === 0)));
    return { count, length, offset };
  }

  function decode(bytes) {
    try { return utf8.decode(bytes); }
    catch { throw new Error('올바른 UTF-8 ZIP 경로가 아닙니다.'); }
  }

  async function read(file) {
    const { count, length, offset } = await footer(file);
    if (!count) return [];
    const v = await range(file, offset, length);
    const rows = [];
    let p = 0;
    for (let i = 0; i < count; ++i) {
      check(p + 46 <= length && u32(v, p) === 0x02014b50);
      const flags = u16(v, p + 8);
      check(!(flags & 0x2000), '경로가 숨겨진 ZIP은 지원하지 않습니다.');
      const n = u16(v, p + 28);
      let q = p + 46 + n;
      const end = q + u16(v, p + 30);
      const next = end + u16(v, p + 32);
      check(n && next <= length);
      const raw = new Uint8Array(v.buffer, p + 46, n);
      check((flags & 0x800) || !raw.some(b => b >= 128), '문자 인코딩이 불명확합니다. UTF-8로 표시된 ZIP이 필요합니다.');
      const path = decode(raw);
      check(!path.includes('\0'), 'ZIP 경로에 NUL 문자가 있습니다.');
      let size = u32(v, p + 24), packed = u32(v, p + 20);
      let local = u32(v, p + 42), disk = u16(v, p + 34);
      let extended = false;
      while (q < end) {
        check(q + 4 <= end);
        const id = u16(v, q), stop = q + 4 + u16(v, q + 2);
        check(stop <= end);
        q += 4;
        if (id === 1) {
          check(!extended);
          extended = true;
          const take = () => {
            check(q + 8 <= stop);
            q += 8;
            return u64(v, q - 8);
          };
          if (size === MAX32) size = take();
          if (packed === MAX32) packed = take();
          if (local === MAX32) local = take();
          if (disk === 65535) {
            check(q + 4 <= stop);
            disk = u32(v, q);
            q += 4;
          }
          check(q === stop);
        } else if (id === 0x7075) {
          check(stop >= q + 5 && v.getUint8(q) === 1 &&
            decode(new Uint8Array(v.buffer, q + 5, stop - q - 5)) === path,
            'ZIP에 서로 다른 경로 표기가 있습니다.');
        }
        q = stop;
      }
      check(extended || (size !== MAX32 && packed !== MAX32 && local !== MAX32));
      check(!disk, '다른 볼륨을 가리키는 항목입니다.');
      check(local <= offset - 30 && packed <= offset - local - 30);
      const attrs = u32(v, p + 38);
      const dir = path.endsWith('/') || (attrs & 16) || (attrs >>> 28) === 4;
      if (!dir) rows.push({path, size, ordinal:i+1,
        crc32: flags & 1 ? null : u32(v,p+16).toString(16).padStart(8,'0')});
      p = next;
    }
    check(p === length);
    return rows;
  }

  window.ZipIndex = Object.freeze({ read });
})();
