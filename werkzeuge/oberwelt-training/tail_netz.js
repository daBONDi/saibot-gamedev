
{ let T = 1000;
  globalThis.INST = globalThis.INST || [];
  globalThis.INST.push({ ev: c => eval(c), frames: n => { for (let i = 0; i < n; i++) { T += 33; schleife(T); } } });
}
