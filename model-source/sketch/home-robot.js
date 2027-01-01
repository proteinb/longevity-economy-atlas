// 场景取自用户提供的 home-robot.html，单位为厘米。
export const makeScene = (S, M) => {
  const C = { floor: '#f3f0e8', body: '#e8eef5', joint: '#5c677d', steel: '#a9b4c2', arm: '#8fb4d9', hand: '#ffd9b0', signal: '#8ac926',
    gear: '#ffd166', batt: '#4a5568', washer: '#f4f4f0', drum: '#b8c2cf', water: '#4d96ff', towel: '#ff9f43', shirt: '#9b8fd1', pants: '#6a7db3', sock: '#f2c14e', sofa: '#e6dccb', basket: '#d9b382', ray: '#b5e48c', dark: '#3d4454' };

  /* ───────── 1. 几何常数 ───────── */
  const X = { start: -22, sofa: -130, chair: -55, dock: -5, back: -22 };   // 底盘停靠点（都在 z = 0 的通道上）
  const BASE = { r: 26, y0: 5, y1: 28 }, WHEEL = { r: 8, z: 19 };
  const HIP = [-12, 42], WL = 45;                                    // 腰关节（相对底盘中心）、腰杆长
  const SHY = 30, SHZ = 24, L1 = 32, L2 = 30, GRIP = 17;             // 肩高（相对腰杆顶）、肩半宽、大臂、小臂、腕到指尖
  const TOR = { y0: -6, y1: 36, x: 10, z: 15 }, NECK = 36, HEAD_Y = 52;
  const W = { x0: 66, x1: 124, z: 30, y0: 30, y1: 114, cy: 80, hole: 19, drum: 25 };   // 洗衣机（垫高底座 30）
  const BK = { r: 13, h: 22, y: 73, fwd: 32 };                       // 手提篮：中心高 73，在肩前方 32
  const PICK = [48, 20];                                             // 抓取点（机器人坐标：前 48、右 20）
  const SEAT = { sofa: 44, table: 42, chair: 45 };                   // 三处台面高度，都在膝盖以上
  const SOCK = [-88, 0, 46];
  const DOOR = { hz: W.hole + 3, r: W.hole + 3, open: 160 };         // 机门铰链在 z = +22，开到 160°

  /* ───────── 2. 运动模型 ───────── */
  const T = { hear: 0.08, sofa: 0.24, table: 0.36, chair: 0.53, load: 0.80, shut: 0.90 };
  const sm = M.smooth, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const line = (keys) => (u) => { if (u <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (u <= keys[i][0]) return keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * sm(keys[i - 1][0], keys[i][0], u); return keys[keys.length - 1][1]; };
  // 差速底盘：只会沿车头方向开、或原地转身，所以“开”和“转”从不同时发生
  const baseX = line([[0.085, X.start], [0.135, X.sofa], [0.385, X.sofa], [0.415, X.chair], [0.555, X.chair], [0.585, X.dock], [0.80, X.dock], [0.825, X.back]]);
  const head = line([[0.24, 180], [0.265, 90], [0.36, 90], [0.385, 0], [0.415, 0], [0.44, 90], [0.53, 90], [0.555, 0], [0.955, 0], [0.99, 180]]);   // 180 = 朝沙发，90 = 朝茶几 / 椅子，0 = 朝洗衣机
  const fwd = (u) => (u < 0.3 ? X.start - baseX(u) : X.start - 2 * X.sofa + baseX(u));     // 累计前进距离 → 轮子转角
  const waist = line([[0.135, 8], [0.155, 46], [0.225, 46], [0.24, 12], [0.265, 12], [0.285, 46], [0.345, 46], [0.36, 12], [0.44, 12], [0.455, 46], [0.515, 46], [0.53, 12], [0.585, 12], [0.605, 46], [0.89, 46], [0.91, 8]]);
  const toW = (u, p) => { const a = head(u) * M.D2R, c = Math.cos(a), k = Math.sin(a); return [baseX(u) + c * p[0] + k * p[2], p[1], -k * p[0] + c * p[2]]; };
  const toL = (u, p) => { const a = head(u) * M.D2R, c = Math.cos(a), k = Math.sin(a), x = p[0] - baseX(u); return [c * x - k * p[2], p[1], k * x + c * p[2]]; };
  const hipL = (u) => [HIP[0] + WL * Math.sin(waist(u) * M.D2R), HIP[1] + WL * Math.cos(waist(u) * M.D2R), 0];
  const shoulder = (u, s) => { const h = hipL(u); return [h[0], h[1] + SHY, s * SHZ]; };   // 机器人坐标
  const home = (s) => (u) => { const p = shoulder(u, s); return [p[0] + 30, p[1] - 30, p[2]]; };
  const at = (...p) => () => p;
  const track = (keys) => (u) => {
    if (u <= keys[0][0]) return keys[0][1](u);
    for (let i = 1; i < keys.length; i++) if (u <= keys[i][0]) return mix(keys[i - 1][1](u), keys[i][1](u), sm(keys[i - 1][0], keys[i][0], u));
    return keys[keys.length - 1][1](u);
  };
  // —— 机门 ——
  const doorA = line([[0.845, DOOR.open], [0.885, 0], [0.955, 0], [0.985, DOOR.open]]);
  const doorPt = (u) => { const d = doorA(u), a = d * M.D2R, r = 26 + 16 * d / DOOR.open; return toL(u, [W.x0 - r * Math.sin(a) - 3.5 * Math.cos(a), W.cy, DOOR.hz - r * Math.cos(a) + 3.5 * Math.sin(a)]); };
  // —— 手提篮：左手捏着侧提手；右手往里放时在身前，往洗衣机里送时让到左边 ——
  const GET = [0.605, 0.665, 0.725];                                 // 从篮里取第 i 件的起始时刻
  const bz = line([[0.60, -4], ...GET.flatMap((a) => [[a, -4], [a + 0.016, -4], [a + 0.03, -27], [a + 0.046, -27]]), [0.772, -27], [0.90, -27], [0.92, -4]].filter((k, i, A) => !i || k[0] > A[i - 1][0]));
  const bf = line([[0.80, BK.fwd], [0.825, 20], [0.90, 20], [0.92, BK.fwd]]);
  const basketL = (u) => [shoulder(u, 1)[0] + bf(u), BK.y, bz(u)];
  const tipL = (u) => { const b = basketL(u); return [b[0], BK.y + BK.h / 2 - 1, b[2] - BK.r - 2.5]; };
  // —— 三件衣服：在哪、几点抓、放篮里哪个位置 ——
  const spot = (x, a, y) => { const c = Math.cos(a * M.D2R), k = Math.sin(a * M.D2R); return [x + c * PICK[0] + k * PICK[1], y, -k * PICK[0] + c * PICK[1]]; };
  const ITEMS = [
    { id: 'towel', t: 0.15, y: SEAT.sofa, at: spot(X.sofa, 180, SEAT.sofa), slot: [-4, -4, -4], drum: [84, 0] },
    { id: 'shirt', t: 0.275, y: SEAT.table, at: spot(X.sofa, 90, SEAT.table), slot: [4.5, -4, -2], drum: [97, 24] },
    { id: 'pants', t: 0.445, y: SEAT.chair, at: spot(X.chair, 90, SEAT.chair), slot: [0, 2, 5], drum: [106, -20] }
  ];
  const inBasket = (i) => (u) => { const b = basketL(u), s = ITEMS[i].slot; return [b[0] + s[0], b[1] + s[1], b[2] + s[2]]; };
  const over = (dy) => (u) => { const b = basketL(u); return [b[0], BK.y + dy, b[2] + 5]; };
  const mouth = at(52, 94, 2), inside = (u) => toL(u, [82, W.cy + 2, 0]);
  const order = [2, 1, 0];                                           // 后放进去的在最上面，先拿出来
  const kR = [[0.14, home(1)]], kP = [[0.14, -20]], kG = [[0.14, 0.2]];
  ITEMS.forEach(({ t, y }) => {
    kR.push([t, home(1)], [t + 0.015, at(PICK[0], y + 30, PICK[1])], [t + 0.03, at(PICK[0], y + 4, PICK[1])], [t + 0.036, at(PICK[0], y + 4, PICK[1])], [t + 0.05, at(PICK[0], 98, PICK[1])], [t + 0.065, over(20)], [t + 0.07, over(20)], [t + 0.084, home(1)]);
    kP.push([t, -20], [t + 0.015, -85], [t + 0.05, -80], [t + 0.07, -75], [t + 0.084, -20]);
    kG.push([t, 0.2], [t + 0.012, 1], [t + 0.03, 1], [t + 0.036, 0], [t + 0.065, 0], [t + 0.07, 1], [t + 0.084, 0.2]);
  });
  GET.forEach((a, n) => { const i = order[n];
    kR.push([a - 0.004, over(24)], [a + 0.008, inBasket(i)], [a + 0.012, inBasket(i)], [a + 0.022, over(26)], [a + 0.032, mouth], [a + 0.042, inside], [a + 0.045, inside], [a + 0.053, mouth]);
    kP.push([a - 0.004, -75], [a + 0.022, -75], [a + 0.032, -10], [a + 0.053, -10]);
    kG.push([a - 0.004, 1], [a + 0.008, 1], [a + 0.012, 0], [a + 0.042, 0], [a + 0.045, 1], [a + 0.053, 1]);
  });
  kR.push([0.795, home(1)], [0.825, (u) => toL(u, [46, W.cy + 2, 68])], [0.84, doorPt], [0.886, doorPt], [0.91, home(1)]);
  kP.push([0.795, -20], [0.825, 0], [0.886, 0], [0.91, -20]); kG.push([0.795, 0.2]);
  const tipR = track(kR), pitR = line(kP), gripR = line(kG), pitL = () => 0;
  const tick = ITEMS.map((I, i) => { const a = GET[order.indexOf(i)]; return { grab: I.t + 0.033, drop: I.t + 0.067, get: a + 0.010, put: a + 0.043 }; });
  const held = (u) => tick.findIndex((k) => (u >= k.grab && u < k.drop) || (u >= k.get && u < k.put));
  const inDrum = (i, u) => { const [x, a0] = ITEMS[i].drum, w = sm(0.905, 0.915, u) * (1 - sm(0.94, 0.95, u)), a = (a0 * 1.2 + w * 38 * Math.sin(u * 420 + i)) * M.D2R; return [x, W.cy - 16 * Math.cos(a), 16 * Math.sin(a)]; };
  const ball = (i, u) => { const k = tick[i], T0 = (x) => toW(x, tipR(x));
    if (u < k.grab) return [ITEMS[i].at[0], ITEMS[i].y + 4, ITEMS[i].at[2]];
    if (u < k.drop) return T0(u);
    if (u < k.get) return mix(T0(Math.min(u, k.drop)), toW(u, inBasket(i)(u)), sm(k.drop, k.drop + 0.008, u));
    if (u < k.put) return T0(u);
    return mix(T0(k.put), inDrum(i, u), sm(k.put, k.put + 0.008, u)); };
  const ballA = (i, u) => sm(tick[i].grab - 0.004, tick[i].grab, u) * (1 - sm(0.948, 0.955, u));
  const flatA = (i, u) => 1 - sm(tick[i].grab - 0.003, tick[i].grab + 0.003, u) + sm(0.96, 0.975, u);
  const spin = (u) => 1080 * sm(0.90, 0.95, u);
  // 逆运动学：指尖 + 手的俯仰 → 肩偏航、肩俯仰、肘、腕（肘朝下，像人）
  function ik(u, s) {
    const P = shoulder(u, s), t = s > 0 ? tipR(u) : tipL(u), ph = (s > 0 ? pitR(u) : pitL()) * M.D2R;
    const dx = t[0] - P[0], dz = t[2] - P[2], r = Math.hypot(dx, dz) - GRIP * Math.cos(ph), h = t[1] - GRIP * Math.sin(ph) - P[1];
    const d = Math.hypot(r, h), c = M.clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1), q2 = Math.acos(c);
    const q1 = Math.atan2(h, r) - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2)), g = 1 / M.D2R;
    return { yaw: Math.atan2(-dz, dx) * g, q1: q1 * g, q2: q2 * g, wr: (ph - q1 - q2) * g, d };
  }

  /* ───────── 3. 形状 ───────── */
  const B = (x0, x1, y0, y1, z0, z1, o) => S.xf(S.box(x1 - x0, y1 - y0, z1 - z0, o), { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  const limb = (L, r0, r1) => S.merge(S.xf(S.cyl(r0, L, { axis: 'x', r2: r1, seg: 16 }), { at: [L / 2, 0, 0] }), S.sphere(r0 + 0.8, { seg: 14, rings: 8 }));
  const palm = S.merge(S.sphere(3.6, { seg: 14, rings: 8 }), B(1, 9, -1.8, 1.8, -4, 4));
  const finger = (L, z) => S.merge(S.xf(S.cyl(0.95, L, { axis: 'x', seg: 8 }), { at: [L / 2, 0, z] }), S.xf(S.sphere(1, { seg: 8, rings: 5 }), { at: [L, 0, z] }));
  const fingers = S.merge(finger(7.4, -3.2), finger(8.4, -1.1), finger(8.2, 1.1), finger(6.8, 3.2)), thumb = finger(7.4, 0);
  const clothMesh = (r, h) => S.lathe([[0, -h * 0.62], [r * 0.62, -h * 0.55], [r, -h * 0.2], [r * 0.82, h * 0.1], [r * 0.55, h * 0.34], [0, h * 0.38]], { seg: 11 });
  const flat = (pts, k, rot) => S.xf(S.prism(pts.map(([a, b]) => [a * k, b * k]), 1.2), { rot: [90, 0, 0] });      // 摊平的衣服：外形拉伸 1.2 cm，放平
  const SHIRT = [[-9, -14], [9, -14], [9, 5], [16, 1], [19, 8], [9, 15], [4, 15], [0, 12], [-4, 15], [-9, 15], [-19, 8], [-16, 1], [-9, 5]];
  const PANTS = [[-10, 16], [10, 16], [13, -17], [4, -17], [0, 6], [-4, -17], [-13, -17]];
  const SOCKP = [[-3, 10], [3, 10], [3, -1], [11, -4], [11, -9], [-1, -9], [-4, -3]];
  const frontPanel = S.xf(S.prism([[-W.z, W.y0], [W.z, W.y0], [W.z, W.y1], [-W.z, W.y1]], 1.6, { holes: [S.circle2(W.hole, 28).map(([a, b]) => [a, b + W.cy])] }), { rot: [0, 90, 0], at: [W.x0 + 0.8, 0, 0] });
  const washerBody = S.merge(B(W.x0 + 1.6, W.x1, W.y1 - 1.6, W.y1, -W.z, W.z, { sub: 2 }), B(W.x0 + 1.6, W.x1, W.y0, W.y0 + 1.6, -W.z, W.z, { sub: 2 }), B(W.x1 - 1.6, W.x1, W.y0 + 1.6, W.y1 - 1.6, -W.z, W.z, { sub: 2 }),
    B(W.x0 + 1.6, W.x1 - 1.6, W.y0 + 1.6, W.y1 - 1.6, W.z - 1.6, W.z, { sub: 2 }), B(W.x0 + 1.6, W.x1 - 1.6, W.y0 + 1.6, W.y1 - 1.6, -W.z, -W.z + 1.6, { sub: 2 }));

  /* ───────── 4. 部件 ───────── */
  const inB = { role: 'inside', in: 'base', parent: 'base' }, inT = { role: 'inside', in: 'torso', parent: 'torso' }, inH = { role: 'inside', in: 'head', parent: 'head' };
  const ACT = { r: 5.6, z0: TOR.z, z1: SHZ - 4 };
  const parts = [
    { id: 'floor', role: 'ground', mesh: S.box(374, 1, 170), at: [-48, -0.5, -10], color: C.floor, hatch: false, pick: false, dim: false, name: '地面' },
    // 家里的东西
    { id: 'plinth', mesh: B(W.x0 + 1, W.x1, 0, W.y0, -W.z, W.z), color: C.steel, dim: false, name: '洗衣机垫高底座' },
    { id: 'washer', role: 'shell', mesh: washerBody, color: C.washer, label: '洗衣机', anchor: [W.x1 - 10, W.y1, 0], note: '滚筒洗衣机（示意）。放在垫高底座上，机器人不用弯太低。' },
    { id: 'front', role: 'shell', mesh: frontPanel, color: C.washer, name: '洗衣机前面板' },
    { id: 'panel', mesh: B(W.x0 - 1, W.x0, W.y1 - 12, W.y1 - 4, -20, 20), color: C.signal, glow: 'active', label: '家电联动', anchor: [-0.5 + W.x0, W.y1 - 8, 12],
      note: '家电和机器人连在同一个智能家居平台上，机器人直接发指令启动程序，不用去按按钮。' },
    { id: 'drum', role: 'inside', in: 'washer', mesh: S.merge(S.cyl(W.drum, 40, { axis: 'x', inner: W.drum - 1, seg: 26 }), ...[0, 120, 240].map((a) => S.xf(S.box(36, 4, 2), { at: [0, (W.drum - 3) * Math.cos(a * M.D2R), (W.drum - 3) * Math.sin(a * M.D2R)], rot: [a, 0, 0] }))),
      at: [95, W.cy, 0], color: C.drum, name: '滚筒' },
    { id: 'drumAxle', role: 'inside', in: 'washer', mesh: S.merge(S.xf(S.cyl(3, 9, { axis: 'x', seg: 12 }), { at: [118.5, W.cy, 0] }), S.xf(S.cyl(W.drum - 1, 1, { axis: 'x', seg: 26 }), { at: [114.5, W.cy, 0] })), color: C.joint, pick: false, name: '滚筒轴' },
    { id: 'water', role: 'inside', in: 'washer', mesh: B(77, 112, W.cy - W.drum + 1.5, W.cy - 13, -16, 16), color: C.water, hatch: false, name: '洗涤水' },
    { id: 'door', mesh: S.merge(S.xf(S.cyl(DOOR.r, 2, { axis: 'x', inner: 15, seg: 28 }), { at: [-1, 0, -DOOR.r] }), S.xf(S.cyl(15, 1, { axis: 'x', seg: 24 }), { at: [-1, 0, -DOOR.r] }), S.cyl(1, 8, { seg: 8 })), at: [W.x0, W.cy, DOOR.hz], color: '#c9dcea', label: '机门', anchor: [-2, 12, -DOOR.r] },
    { id: 'sofa', mesh: S.merge(B(-212, -164, 8, SEAT.sofa, -62, 30), B(-226, -212, 8, 82, -62, 30), B(-226, -166, 8, 56, -74, -62), B(-226, -166, 8, 56, 30, 42), ...[-218, -174].flatMap((x) => [-66, 34].map((z) => B(x - 2, x + 2, 0, 8, z - 2, z + 2)))), color: C.sofa, dim: false, label: '沙发', anchor: [-219, 82, 10] },
    { id: 'table', mesh: S.merge(B(-142, -84, SEAT.table - 3, SEAT.table, -76, -34), ...[-138, -88].flatMap((x) => [-72, -38].map((z) => B(x - 2, x + 2, 0, SEAT.table - 3, z - 2, z + 2)))), color: C.basket, dim: false, label: '茶几', anchor: [-142, SEAT.table, -50] },
    { id: 'chair', mesh: S.merge(B(-57, -13, SEAT.chair - 4, SEAT.chair, -76, -34), B(-57, -13, 62, 84, -80, -76), ...[-55, -15].flatMap((x) => [B(x - 2, x + 2, 0, 84, -80, -76), B(x - 2, x + 2, 0, SEAT.chair - 4, -39, -35)])), color: C.basket, dim: false, label: '椅子', anchor: [-15, 84, -78] },
    ...[['towel', S.box(30, 1.2, 20, { sub: 2 }), '毛巾', '布料软、每次形状都不一样，对机器人来说比拿杯子难得多。'], ['shirt', flat(SHIRT, 0.95), 'T 恤', '摊开、揉成一团、翻了面，样子都不同，要先认出“这是一件衣服”，再决定捏哪里。'], ['pants', flat(PANTS, 0.95), '裤子', '又长又软，提起来会拖着，容易挂住椅子。']].flatMap(([id, mesh, label, note], i) => [
      { id: id + 'Flat', mesh, at: [ITEMS[i].at[0], ITEMS[i].y + 0.6, ITEMS[i].at[2]], color: C[id], group: id, hatch: false, dim: false, label, anchor: [0, 0.6, 0], note },
      { id, mesh: clothMesh(6.4, 12), color: C[id], group: id, hatch: false, dim: false, name: label + '（收起来）' }]),
    { id: 'sock', mesh: flat(SOCKP, 1), at: [SOCK[0], 0.6, SOCK[2]], color: C.sock, hatch: false, dim: false, label: '地上的袜子', anchor: [0, 0.6, 0], note: '它捡不了：厂商写明只能拿到膝盖以上高度的东西。掉在地上的，还得人来捡。' },
    { id: 'basket', mesh: S.merge(S.cyl(BK.r - 2, BK.h, { r2: BK.r, inner: BK.r - 3.2, inner2: BK.r - 1.2, seg: 22 }), S.xf(S.cyl(BK.r - 2.6, 1, { seg: 22 }), { at: [0, -BK.h / 2 + 0.5, 0] }), B(-5, 5, BK.h / 2 - 2, BK.h / 2, -BK.r - 4.5, -BK.r + 0.8)), color: C.basket, glass: true, dim: false, label: '手提篮', anchor: [0, 4, BK.r],
      note: '左手提着走，右手往里放：一趟收完，不用每件都跑一次洗衣机。（示意）' },

    // 底盘
    { id: 'base', role: 'shell', mesh: S.lathe([[BASE.r - 2, BASE.y0], [BASE.r, BASE.y0 + 3], [BASE.r, BASE.y1 - 6], [BASE.r - 5, BASE.y1], [0, BASE.y1]], { seg: 30 }), color: C.body, label: '轮式底盘', anchor: [-BASE.r, 16, 0],
      note: '用轮子不用腿：重心低，小孩或宠物撞一下也不容易倒，成本也低。代价是上不了楼梯、过不了高门槛。' },
    ...[1, -1].map((s) => ({ ...inB, id: s > 0 ? 'wheelR' : 'wheelL', mesh: S.cyl(WHEEL.r, 4, { axis: 'z', seg: 20 }), at: [0, WHEEL.r, s * WHEEL.z], color: C.dark, group: 'drive', label: s > 0 ? '驱动轮' : undefined, name: '驱动轮', anchor: [0, 0, 2], note: '左右两只轮子各有一个电机：同速走直线，一正一反就原地转身。（示意）' })),
    { ...inB, id: 'wheelMotor', mesh: S.xf(S.cyl(3.6, 2 * WHEEL.z - 4, { axis: 'z', seg: 14 }), { at: [0, WHEEL.r, 0] }), color: C.joint, group: 'drive', name: '轮毂电机' },
    { ...inB, id: 'casters', mesh: S.merge(...[-1, 1].map((s) => S.merge(S.xf(S.sphere(3, { seg: 10, rings: 7 }), { at: [s * 19, 3, 0] }), B(s * 19 - 1.5, s * 19 + 1.5, 5, 13, -1.5, 1.5)))), color: C.steel, name: '万向轮' },
    { ...inB, id: 'deck', mesh: S.xf(S.cyl(21, 1.2, { seg: 24 }), { at: [0, 13, 0] }), color: C.steel, hatch: false, pick: false, name: '底盘骨架' },
    { ...inB, id: 'battery', mesh: B(-16, 6, 13.6, 23, -11, 11), color: C.batt, label: '电池', anchor: [-16, 20, 6], note: '最重的部件放在最低处，压住重心。容量和续航厂商未公布。' },
    { ...inB, id: 'navBoard', mesh: S.merge(B(10, 17, 13.6, 14.4, -9, 9), B(12, 15, 14.4, 16, -3, 3)), color: C.signal, group: 'nav', name: '导航控制板' },
    { id: 'lidar', parent: 'base', mesh: S.merge(B(BASE.r - 1, BASE.r + 1.4, 17, 21, -9, 9)), color: C.signal, glow: 'active', group: 'nav', label: '导航传感器', anchor: [BASE.r + 1.4, 19, 5], note: '和扫地机器人同源的技术：边走边测距、建地图、绕开家具和人。' },

    // 腰：前倾降低高度
    { id: 'pedestal', parent: 'base', mesh: S.merge(B(HIP[0] - 6, HIP[0] + 6, BASE.y1 - 0.5, HIP[1], -9, -5), B(HIP[0] - 6, HIP[0] + 6, BASE.y1 - 0.5, HIP[1], 5, 9), S.xf(S.cyl(5, 20, { axis: 'z', seg: 18 }), { at: [HIP[0], HIP[1], 0] })), color: C.joint, group: 'waist', label: '腰关节', anchor: [HIP[0], HIP[1], 10],
      note: '躯干靠前倾来降低高度，再由上面的关节把上身扳直。这样能从台面一直够到膝盖高度。' },
    { id: 'waist', parent: 'base', mesh: S.merge(B(-4.5, 4.5, 0, WL, -4.5, 4.5), S.xf(S.cyl(4.6, 14, { axis: 'z', seg: 16 }), { at: [0, WL, 0] })), at: [HIP[0], HIP[1], 0], color: C.steel, group: 'waist', name: '腰杆' },
    { id: 'torso', role: 'shell', parent: 'waist', mesh: B(-TOR.x, TOR.x, TOR.y0, TOR.y1, -TOR.z, TOR.z, { sub: 2 }), at: [0, WL, 0], color: C.body, label: '躯干', anchor: [-TOR.x, 14, 0], note: '两条手臂和头都装在它上面。' },
    { ...inT, id: 'spine', mesh: S.merge(B(-5, 1, TOR.y0 + 0.5, TOR.y1 - 0.5, -4, 4), B(-4, 0, SHY - 3, SHY + 3, -TOR.z + 0.4, TOR.z - 0.4)), color: C.steel, hatch: false, name: '躯干骨架' },
    { ...inT, id: 'motion', mesh: S.merge(B(5, 5.8, 2, 24, -11, 11), B(5.8, 7.4, 10, 16, -3, 3), B(1, 5, 12, 14, -2, 2)), color: C.signal, glow: 'active', label: '运动控制板', anchor: [7.4, 14, 3], note: '把“要做什么动作”拆成每个关节每一刻该转多少、用多大力。（示意）' },

    // 头
    { id: 'neck', parent: 'torso', mesh: S.xf(S.cyl(3.4, HEAD_Y - 9 - NECK + 1, { seg: 14 }), { at: [0, (NECK + HEAD_Y - 8) / 2, 0] }), color: C.joint, pick: false, name: '脖子' },
    { id: 'head', role: 'shell', parent: 'torso', mesh: S.xf(S.prism(S.rrect(20, 18, 4), 26), {}), at: [0, HEAD_Y, 0], color: C.body, label: '头（大脑 + 感官）', anchor: [-6, 9, 0], note: '芯片、屏幕、扬声器、摄像头和传感器都在这里，也是全屋家电的控制中心。' },
    { ...inH, id: 'chip', mesh: S.merge(B(-6, 5, -8.6, -7.8, -9, 9), B(-3, 2, -7.8, -6, -3.5, 3.5)), color: C.signal, glow: 'active', label: 'AI 芯片', anchor: [0, -6, 3],
      note: '跑两个模型：VLM 把画面变成“理解”（这是毛巾，在篮子里），VLA 把理解变成动作（伸手、捏住、放进滚筒）。' },
    { id: 'face', parent: 'head', mesh: S.merge(B(10, 10.8, -6, 2, -9, 9)), color: C.dark, name: '屏幕（表情）', note: '用表情和语音跟人交流。', decal: [1, 0, 0], bias: 1 },
    { id: 'eyes', parent: 'head', mesh: S.merge(...[-4, 4].map((z) => S.xf(S.cyl(1.6, 0.6, { axis: 'x', seg: 14 }), { at: [11, -2, z] }))), color: C.signal, glow: 'active', pick: false, decal: [1, 0, 0], bias: 2, name: '表情' },
    { id: 'camera', parent: 'head', mesh: S.merge(B(9.8, 11.4, 2.8, 5.2, -6, 6), ...[-3.5, 3.5].map((z) => S.xf(S.cyl(0.9, 0.8, { axis: 'x', seg: 12 }), { at: [11.7, 4, z] }))), color: C.joint, glow: 'active', label: '摄像头', anchor: [12, 4, 3.5],
      note: '它靠摄像头看家里的一切，所以隐私要先问清楚：画面存在哪里、会不会上传、有没有人能远程看到。' },

    // 手臂
    ...[1, -1].flatMap((s) => { const k = s > 0 ? 'R' : 'L', n = s > 0 ? '右' : '左', zc = s * (ACT.z0 + ACT.z1) / 2; return [
      { id: 'act' + k, role: 'shell', parent: 'torso', mesh: S.cyl(ACT.r, ACT.z1 - ACT.z0, { axis: 'z', seg: 24 }), at: [0, SHY, zc], color: C.arm, label: s > 0 ? '关节执行器' : undefined, name: n + '肩关节执行器', anchor: [0, ACT.r, 0],
        note: '每个关节一套：电机 + 驱动器 + 减速器做成一体。胳膊、腰、轮子能动，靠的都是它。' },
      ...[['mot', S.cyl(4.4, 1.6, { axis: 'z', seg: 18 }), -1.3, C.joint, '电机'], ['red', S.gear(18, 4.6, 1.2, { tooth: 0.5, hole: 1.4 }), 0.5, C.gear, '减速器'], ['drv', S.cyl(4, 0.5, { axis: 'z', seg: 18 }), 1.8, C.signal, '驱动器']].map(([id, mesh, dz, color, nm]) =>
        ({ id: id + k, role: 'inside', in: 'act' + k, parent: 'torso', mesh, at: [0, SHY, zc + s * dz], color, group: 'actin', label: s > 0 ? nm : undefined, name: nm, anchor: [0, 4, 0] })),
      // 引擎的 rot 按 Z·Y·X 合成：“先左右转、再上下抬”要拆成两级父子零件，写在同一个零件上指尖会偏
      { id: 'yaw' + k, parent: 'torso', mesh: S.cyl(6, 11.5, { seg: 18 }), at: [0, SHY, s * SHZ], color: C.joint, group: 'arm' + k, name: n + '肩转座' },
      { id: 'upper' + k, parent: 'yaw' + k, mesh: limb(L1, 4.4, 3.6), at: [0, 0, 0], color: C.arm, group: 'arm' + k, label: s > 0 ? '7 自由度手臂' : undefined, name: n + '大臂', anchor: [L1 / 2, 4, 0],
        note: '肩、肘、腕合起来 7 个转动方向，和人的手臂一样多，所以同一个位置能换不同姿势去够。（图里简化成 4 个转动）' },
      { id: 'fore' + k, parent: 'upper' + k, mesh: limb(L2, 3.8, 2.8), at: [L1, 0, 0], color: C.arm, group: 'arm' + k, name: n + '小臂' },
      { id: 'palm' + k, parent: 'fore' + k, mesh: palm, at: [L2, 0, 0], color: C.hand, group: 'hand' + k, label: s > 0 ? '五指手' : undefined, name: n + '手掌', anchor: [5, 2, 0], note: '5 根手指各自有驱动，能捏、能抓、能推门。' },
      { id: 'fingers' + k, parent: 'palm' + k, mesh: fingers, at: [8.4, 1.6, 0], color: C.hand, crease: 70, lineScale: 0.7, group: 'hand' + k, name: n + '手四指' },
      { id: 'thumb' + k, parent: 'palm' + k, mesh: thumb, at: [8.4, -1.6, 0], color: C.hand, crease: 70, lineScale: 0.7, group: 'hand' + k, name: n + '手拇指' }
    ]; })
  ];

  /* ───────── 一键爆炸（E）：上身一层层抬起，头、手臂、手指分开；关节执行器沿轴线拆成电机 / 减速器 / 驱动器；底盘外壳上提露出电池和轮子 ───────── */
  const EXPLODE = { wheelR: [0, 0, 12], wheelL: [0, 0, -12], battery: [0, 6, 0], navBoard: [6, 6, 0], lidar: [16, 0, 0], pedestal: [0, 14, 0], waist: [0, 22, 0], torso: [0, 12, 0], spine: [-16, 0, 0], motion: [18, 0, 0],
    neck: [0, 6, 0], head: [0, 16, 0], chip: [0, -5, 0], face: [10, 0, 0], eyes: [15, 0, 0], camera: [10, 6, 0], base: [0, 0, 0], deck: [0, 3, 0],
    front: [-4, 0, 0], panel: [-12, 0, 0], door: [-8, 0, 0], drum: [0, 0, 0] };
  for (const [k, s] of [['R', 1], ['L', -1]]) Object.assign(EXPLODE, { ['mot' + k]: [0, 0, s * 5], ['red' + k]: [0, 0, s * 10], ['drv' + k]: [0, 0, s * 14], ['act' + k]: [0, 0, s * 20],
    ['yaw' + k]: [10, -14, s * 30], ['upper' + k]: [9, 0, 0], ['fore' + k]: [8, 0, 0], ['palm' + k]: [8, 0, 0], ['fingers' + k]: [5, 2, 0], ['thumb' + k]: [5, -2, 0] });
  parts.forEach((p) => { if (EXPLODE[p.id]) p.explode = EXPLODE[p.id]; });

  /* ───────── 5. 零件清单（Truth first） ───────── */
  const MANIFEST = {
    plinth: { on: 'floor' }, washer: { on: 'plinth' }, front: { on: 'washer' }, panel: { on: 'front' }, drumAxle: { on: 'washer' }, drum: { on: 'drumAxle' }, water: { on: 'drum' }, door: { on: 'front' },
    sofa: { on: 'floor' }, table: { on: 'floor' }, chair: { on: 'floor' }, sock: { on: 'floor' }, towelFlat: { on: 'sofa' }, shirtFlat: { on: 'table' }, pantsFlat: { on: 'chair' }, basket: { on: 'handL' },
    ...Object.fromEntries(ITEMS.map((I) => [I.id, { on: ['handR', 'basket', 'drum'] }])),   // 收起来的衣服：不在手里，就在篮里或滚筒里
    wheelR: { on: 'floor' }, wheelL: { on: 'floor' }, wheelMotor: { on: 'drive' }, casters: { on: 'floor' }, deck: { on: 'casters' }, base: { on: 'deck' }, battery: { on: 'deck' }, navBoard: { on: 'deck' }, lidar: { on: 'base' },
    pedestal: { on: 'base' }, waist: { on: 'pedestal' }, torso: { on: 'waist' }, spine: { on: 'torso' }, motion: { on: 'spine' }, neck: { on: 'torso' }, head: { on: 'neck' }, chip: { on: 'head' }, face: { on: 'head' }, eyes: { on: 'face' }, camera: { on: 'head' },
    ...Object.fromEntries(['R', 'L'].flatMap((k) => [['act' + k, { on: 'torso' }], ['mot' + k, { on: 'act' + k }], ['red' + k, { on: 'act' + k }], ['drv' + k, { on: 'act' + k }], ['yaw' + k, { on: 'act' + k }], ['upper' + k, { on: 'yaw' + k }],
      ['fore' + k, { on: 'upper' + k, drive: { by: 'upper' + k, at: [0, 0, 0], tol: 4 } }],   // 肘关节中心落在大臂末端（球头半径内）
      ['palm' + k, { on: 'fore' + k, drive: { by: 'fore' + k, at: [0, 0, 0], tol: 3 } }], ['fingers' + k, { on: 'palm' + k }], ['thumb' + k, { on: 'palm' + k }]]))
  };

  /* ───────── 6. 粒子流 ───────── */
  const cam = (u) => { const h = hipL(u); return toW(u, [h[0] + 12, h[1] + HEAD_Y + 4, 0]); };
  const see = [...ITEMS.map((I) => [I.at[0], I.y + 1, I.at[2]]), SOCK];
  const flows = [
    ...see.map((p, i) => ({ id: 'look' + i, role: 'part', to: 'camera', tol: 4, color: C.ray, count: 13, speed: 1.6, size: 0.9, path: (u) => [p, cam(u)] })),
    // 不画出来（没有步骤引用），只给空间核对用：逆运动学要去的位置，手必须真的在那里
    { id: 'reachR', to: 'handR', tol: 6.5, color: C.ray, count: 1, path: (u) => [toW(u, shoulder(u, 1)), toW(u, tipR(u))] },
    { id: 'reachL', to: 'handL', tol: 6.5, color: C.ray, count: 1, path: (u) => [toW(u, shoulder(u, -1)), toW(u, tipL(u))] },
    ...[-34, 0, 34].map((z, i) => ({ id: 'scan' + i, role: 'part', from: 'lidar', tol: 3, color: C.ray, count: 9, speed: 2, size: 0.8, path: (u) => [toW(u, [BASE.r + 1, 19, z / 5]), toW(u, [BASE.r + 42, 14, z])] })),
    { id: 'think', role: 'inside', in: 'torso', parent: 'torso', to: 'motion', tol: 2, color: C.signal, count: 9, speed: 2, size: 0.8, path: [[0, HEAD_Y - 7, 0], [0, 34, 0], [5.4, 22, 0]] },
    { id: 'link', role: 'part', to: 'panel', tol: 3, color: C.signal, count: 14, speed: 2, size: 1, path: (u) => { const c = cam(u); return [c, [(c[0] + W.x0) / 2, c[1] + 10, 4], [W.x0 - 0.5, W.y1 - 8, 8]]; } }
  ];

  /* ───────── 7. 步骤 + 按钮 ───────── */
  const wide = { yaw: 24, pitch: 20, zoom: 1.3, focus: [-50, 60, -10] };
  const scan = ['scan0', 'scan1', 'scan2'];
  const steps = [
    { name: '看一圈，找衣服', from: 0, to: T.hear, color: C.signal, active: ['chip', 'camera', 'towel', 'shirt', 'pants', 'sock'], flows: ['look0', 'look1', 'look2', 'look3', 'think'], view: { yaw: 20, pitch: 24, zoom: 1.45, focus: [-95, 62, -8] },
      text: '你说“把衣服收一收，洗了”。头里的芯片用视觉语言模型（VLM）看一圈：沙发上有毛巾，茶几上有 T 恤，椅子上有裤子，地上还有一只袜子。再由动作模型（VLA）排出先后。' },
    { name: '收沙发上的毛巾', from: T.hear, to: T.sofa, color: C.towel, active: ['drive', 'lidar', 'towel', 'handR', 'basket'], flows: scan, view: { yaw: -20, pitch: 18, zoom: 1.9, focus: [-155, 62, -8] },
      text: '底盘边走边测距，停在沙发前。腰关节前倾，上身降下来；右手捏住毛巾，放进左手提的篮子。' },
    { name: '收茶几上的 T 恤', from: T.sofa, to: T.table, color: C.shirt, active: ['waist', 'shirt', 'armR', 'basket'], view: { yaw: 60, pitch: 32, zoom: 2, focus: [-125, 62, -30] },
      text: '两只轮子一正一反，原地转身，不用倒车。T 恤摊开和揉成一团的样子完全不同，软的东西最难抓。' },
    { name: '收椅子上的裤子', from: T.table, to: T.chair, color: C.pants, active: ['drive', 'pants', 'handR', 'basket'], flows: scan, view: { yaw: 60, pitch: 24, zoom: 2, focus: [-55, 64, -30] },
      text: '转身、开过去、再转身。椅面也在膝盖以上，够得着。地上那只袜子，它路过也捡不了。' },
    { name: '逐件放进滚筒', from: T.chair, to: T.load, color: C.arm, active: ['armR', 'handR', 'basket', 'drum', 'actR'], flows: ['think'], view: { yaw: 14, pitch: 16, zoom: 1.9, focus: [42, 80, 0] },
      text: '右手从篮里一件一件拿出来，手腕放平，伸进圆门，松手。每次送进去时，左手把篮子往旁边让一让。' },
    { name: '关门 · 启动', from: T.load, to: T.shut, color: C.signal, active: ['armR', 'handR', 'door', 'panel'], flows: ['link'], view: { yaw: 24, pitch: 20, zoom: 1.8, focus: [38, 82, 10] },
      text: '先后退一步，给机门让出位置；右手顺着门的弧线把它推上，再通过智能家居平台给洗衣机发指令，直接启动程序。' },
    { name: '洗衣 · 袜子留给你', from: T.shut, to: 1, color: C.water, active: ['drum', 'water', 'washer', 'sock'], view: { yaw: 20, pitch: 20, zoom: 1.6, focus: [-30, 62, 0] },
      text: '滚筒转起来，机器人直起身待命，地上的袜子还在原处。要有心理准备：在 2026 年的展会上，这类机器人做这些动作还很慢，也会抓空。' }
  ];
  // 先交代移动路线，在手指接触衣物前切到近景。until 与动作共用归一化时间。
  const mobileViews = [
    { yaw: 15, pitch: 24, zoom: 1.8, focus: [-100, 65, -8] },
    { yaw: 157, pitch: 34, zoom: 4.3, focus: [-175, 74, -12],
      approach: { until: 0.124, yaw: 157, pitch: 27, zoom: 2.05, focus: [-104, 70, -10] } },
    { yaw: 220, pitch: 36, zoom: 4.4, focus: [-120, 74, -45] },
    { yaw: 234, pitch: 34, zoom: 4.2, focus: [-45, 74, -45],
      approach: { until: 0.418, yaw: 234, pitch: 28, zoom: 2.35, focus: [-86, 70, -20] } },
    { yaw: 14, pitch: 19, zoom: 3.7, focus: [45, 80, 0],
      approach: { until: 0.578, yaw: 14, pitch: 22, zoom: 2.2, focus: [8, 70, 0] } },
    { yaw: 24, pitch: 21, zoom: 3.2, focus: [38, 80, 15] },
    { yaw: 20, pitch: 24, zoom: 2.0, focus: [-15, 62, 0] }
  ];
  const buttons = [
    { id: 'ask', label: '“把衣服洗了”', steps: [1] },
    { id: 'sofa', label: '收沙发', steps: [2], hint: '还没告诉它要做什么' },
    { id: 'table', label: '收茶几', steps: [3], hint: '它按顺序来：先「收沙发」' },
    { id: 'chair', label: '收椅子', steps: [4], hint: '茶几上还有 T 恤：先「收茶几」' },
    { id: 'load', label: '放进滚筒', steps: [5], hint: '衣服还没收齐：先「收椅子」' },
    { id: 'start', label: '关门启动', steps: [6], hint: '滚筒还是空的：先「放进滚筒」' },
    { id: 'rest', label: '收臂待命', steps: [7], hint: '门还没关好：先「关门启动」' }
  ];

  return {
    manifest: MANIFEST,
    title: '家政机器人：把散落各处的衣服收起来，洗了',
    subtitle: '轮式底盘 + 可俯身的躯干 + 两条 7 自由度手臂 + 五指手 · 结构参考 LG CLOiD 的公开资料，外形为原创示意',
    view: wide, mobileViews, xray: true, cycle: 80, labels: 'step', stepPinsOnly: true, mode: 'buttons', buttons, order: 'strict',
    intro: '按下面的按钮，让它把散落的衣服一件件收起来洗。', hint: '拖动旋转 · 点部件看说明 · X 透视 · E 一键爆炸 · M 切换自动循环',
    closeups: [
      { name: 'sofa', focus: [ITEMS[0].at[0], 55, -10], step: 2, at: 0.65, zoom: 4, yaw: -25, pitch: 16 },
      { name: 'table', focus: [-115, 60, -35], step: 3, at: 0.58, zoom: 4, yaw: 60, pitch: 18 },
      { name: 'tobasket', focus: [-45, 78, -38], step: 4, at: 0.91, zoom: 4, yaw: 50, pitch: 25 },
      { name: 'drum', focus: [66, W.cy, 0], step: 5, at: 0.43, zoom: 3.6, yaw: 15, pitch: 16 },
      { name: 'door', focus: [45, W.cy, 10], step: 6, at: 0.62, zoom: 3.4, yaw: 25, pitch: 22 },
      { name: 'head', focus: [X.start, 138, 0], step: 1, zoom: 5, yaw: -130, pitch: 8 }
    ],
    parts, flows, steps,
    animate(u, api) {
      const w = waist(u), f = fwd(u), a = (head(u) - 180) * M.D2R;
      api.set('base', { pos: [baseX(u), 0, 0], rot: [0, head(u), 0] });
      api.set('wheelR', { rot: [0, 0, -(f + a * WHEEL.z) / WHEEL.r / M.D2R] }); api.set('wheelL', { rot: [0, 0, -(f - a * WHEEL.z) / WHEEL.r / M.D2R] });
      api.set('waist', { rot: [0, 0, -w] }); api.set('torso', { rot: [0, 0, w] });
      for (const [k, s] of [['R', 1], ['L', -1]]) {
        const J = ik(u, s), g = s > 0 ? gripR(u) : 0.12;
        api.set('yaw' + k, { rot: [0, J.yaw, 0] }); api.set('upper' + k, { rot: [0, 0, J.q1] }); api.set('fore' + k, { rot: [0, 0, J.q2] }); api.set('palm' + k, { rot: [0, 0, J.wr] });
        api.set('fingers' + k, { rot: [0, 0, -14 + 44 * g] }); api.set('thumb' + k, { rot: [0, 0, 14 - 44 * g] });
      }
      api.set('basket', { pos: toW(u, basketL(u)), rot: [0, head(u), 0] });
      ITEMS.forEach((I, i) => { const b = ballA(i, u), fl = flatA(i, u);
        api.set(I.id, { pos: ball(i, u), opacity: b, visible: b > 0.02 }); api.set(I.id + 'Flat', { opacity: fl, visible: fl > 0.02 }); });
      api.set('door', { rot: [0, doorA(u), 0] });
      api.set('drum', { rot: [spin(u), 0, 0] });
      const wa = sm(0.90, 0.912, u) * (1 - sm(0.94, 0.955, u)); api.set('water', { opacity: 0.55 * wa, visible: wa > 0.02 });
    },
    readout(u) {
      const n = held(u), got = tick.filter((k) => u >= k.drop && u < k.get).length, done = tick.filter((k) => u >= k.put).length;
      return `俯身 ${waist(u).toFixed(0)}° · 肩高 ${shoulder(u, 1)[1].toFixed(0)} cm · 右手 ${n >= 0 ? '抓着' + ['毛巾', 'T 恤', '裤子'][n] : '空'} · 篮里 ${got} 件 · 滚筒里 ${done} 件 · 地上 1 只袜子`;
    },
    caption: '依据：厂商发布（LG CLOiD，CES 2026 新闻稿：头部芯片 / 屏幕 / 摄像头、可倾斜躯干、每臂 7 自由度、五指手、轮式底盘、VLM + VLA、家电联动、只能拿膝盖以上的东西；尺寸、重量、价格未公布）；媒体实测（CES 2026 现场动作很慢、有一次没抓住钥匙）。' +
      '模拟假设：外形为原创，左手提篮、收衣服的顺序、尺寸、关节排法、内部布局都是示意；动画加快。选购前先问清楚：摄像头画面存在哪里、有没有人远程操作、碰到人会不会停。'
  };
};
