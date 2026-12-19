async function read(name) {
  const response = await fetch('/poetry/' + name + '.json');
  if (!response.ok) throw new Error('无法读取本地诗词');
  return response.json();
}

export async function localPoem(uuid) {
  const sizes = await read('sizes');
  const saved = /^local:(\d+):(\d+):(\d+)$/.exec(uuid);
  let part = 0;
  let row = Math.floor(Math.random() * sizes.reduce((a, b) => a + b, 0));
  if (saved) {
    part = Number(saved[1]);
    row = Number(saved[2]);
  } else {
    while (row >= sizes[part]) row -= sizes[part++];
  }
  const poems = await read(part);
  for (let n = 0; n < poems.length; n++) {
    const [from, who, lines] = poems[row];
    const candidates = lines.filter(line => typeof line === 'string' &&
      /^[\p{Script=Han}，。、！？；：]{6,24}$/u.test(line));
    if (candidates.length && from.length <= 28) {
      const index = saved ? Number(saved[3]) : Math.floor(Math.random() * candidates.length);
      if (!candidates[index]) break;
      return { uuid: 'local:' + part + ':' + row + ':' + index,
        title: candidates[index], from, who };
    }
    if (saved) break;
    row = (row + 1) % poems.length;
  }
  throw new Error('未找到合适的诗句');
}
