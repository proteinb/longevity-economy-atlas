// 场景取自用户提供的 lift-recliner.html，单位为厘米。
export const makeScene = (S, M) => {
  const C = { floor: '#f3f0e8', wall: '#ffffff', fabric: '#eadfcb', cushion: '#f6eddb', steel: '#a9b4c2', slate: '#5c677d', link: '#ffd166', tube: '#c7ced6', signal: '#8ac926',
    batt: '#4a5568', skin: '#e3b8f0', cloth: '#c77dde', ball: '#ff9f43', walker: '#9fb3c8', dark: '#3d4454', mark: '#b5e48c' };

  /* ───────── 1. 几何常数（x, y 平面内；接触点都从这里算） ───────── */
  // 抬升四连杆：底座铰点 A、B → 上框铰点 A1、B1。A1 抬高 17、后移 4 时，上框前倾 26°
  const A = [-13, 9.8], A1 = [26, 10], A2 = [22, 27], B = [-20.62, 21.34], B1 = [18, 14];
  const hyp = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), D = M.D2R;
  const LA = hyp(A, A1), LB = hyp(B, B1), LC = hyp(A1, B1), a0 = ang(A, A1), a1 = ang(A, A2);
  const C0 = [-28, 8], D1 = [10, 20];                                // 抬升推杆：尾铰点（底座后横梁）、头铰点（上框）
  const P = [-24, 42], LEV = 15, REC = 35;                           // 靠背转轴、下方拨杆长、最大后仰角
  const E = [16, 26];                                                // 靠背推杆尾铰点（上框）
  const H = [27, 36], CR = 7;                                        // 搁脚板铰点、曲柄长
  const Q = (b) => { const a = (-90 - REC / 2 + b) * D; return [P[0] + LEV * Math.cos(a), P[1] + LEV * Math.sin(a)]; };   // 拨杆末端
  const CR0 = -130 * D, R0 = [H[0] + CR * Math.cos(CR0), H[1] + CR * Math.sin(CR0)], LR = hyp(Q(0), R0);                  // 连杆长度固定
  const WALL = -118.5, BACKX = -42.5;                                // 椅背最后面到墙 = 76
  const ZP = 21.2, ZA = 23, ZB = 19.4, ZR = 16.5;                    // 支耳、两组连杆、拨杆所在的平面
  const W0 = [-26, 30.5], W1 = [-31.5, 11], COIL = hyp(W0, W1);        // 手控器弹簧线：上框出线点、控制盒接口
  const TH = 43, SH = 41, ANK = [43, 8];                             // 人：大腿、小腿、脚踝

  /* ───────── 2. 运动模型 ───────── */
  const sm = M.smooth, lerp = M.lerp, mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const T = { sit: 0.13, down: 0.26, lie: 0.41, out: 0.57, up: 0.72, go: 0.85 };
  const lift = (u) => 1 - sm(0.16, 0.245, u) + sm(0.59, 0.70, u);
  const recl = (u) => sm(0.28, 0.385, u) - sm(0.485, 0.55, u);
  const mains = (u) => (u > 0.425 && u < 0.56 ? 0 : 1);
  // 两圆求交：离 p 为 r1、离 q 为 r2 的点（s 选哪一侧）
  const meet = (p, r1, q, r2, s) => { const d = hyp(p, q), x = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - x * x)), e = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; return [p[0] + x * e[0] - s * h * e[1], p[1] + x * e[1] + s * h * e[0]]; };
  const pose = (u) => { const a = lerp(a0, a1, lift(u)), p = [A[0] + LA * Math.cos(a), A[1] + LA * Math.sin(a)], b = meet(p, LC, B, LB, -1); return { a, p, b, t: ang(p, b) - ang(A1, B1) }; };   // t = 上框转角（负 = 前倾）
  const norm = (t) => Math.atan2(Math.sin(t), Math.cos(t));
  const toW = (u, q) => { const k = pose(u), r = rot([q[0] - A1[0], q[1] - A1[1]], k.t); return [k.p[0] + r[0], k.p[1] + r[1]]; };   // 椅子坐标（放平时）→ 世界
  const tilt = (u) => -norm(pose(u).t) / D, beta = (u) => REC * recl(u);
  const legA = (b) => { const r = meet(H, CR, Q(b), LR, -1), r2 = meet(H, CR, Q(b), LR, 1), t = (v) => norm(ang(H, v) - CR0); return Math.abs(t(r)) < Math.abs(t(r2)) || t(r2) < -0.01 ? t(r) : t(r2); };
  // 人：站着 → 挨着坐垫 → 跟着椅子走 → 站起
  const standing = (u) => 1 - sm(0.125, 0.155, u) + sm(0.735, 0.785, u);
  const walk = (u) => 22 * (1 - sm(0.02, 0.09, u)) + 26 * sm(0.80, 0.845, u);
  const hipSeat = (u) => toW(u, [-6 + 4 * lift(u) - 4 * recl(u), 57]);
  const ankle = (u) => [ANK[0] + walk(u), ANK[1]];
  const hip = (u) => mix(hipSeat(u), [40 + walk(u), 91], standing(u));
  const person = (u) => {
    const h = hip(u), an = ankle(u), d = Math.min(hyp(h, an), TH + SH - 0.05), dir = ang(h, an), c = Math.acos(M.clamp((TH * TH + d * d - SH * SH) / (2 * TH * d), -1, 1));
    const th0 = dir + c, k0 = [h[0] + TH * Math.cos(th0), h[1] + TH * Math.sin(th0)], sh0 = ang(k0, an);
    const g = legA(beta(u)), w = sm(0, 0.5, recl(u)), e = toW(u, H), o = rot([14.5, 0], g + pose(u).t), l = rot([0, -1], g + pose(u).t);   // 小腿搁在搁脚板上方
    const v = [h[0] - e[0] - o[0], h[1] - e[1] - o[1]], m = v[0] * l[0] + v[1] * l[1], q = v[0] * v[0] + v[1] * v[1] - TH * TH, s = m + Math.sqrt(Math.max(0, m * m - q));
    const k1 = [e[0] + o[0] + l[0] * s, e[1] + o[1] + l[1] * s], th1 = ang(h, k1), sh1 = Math.atan2(l[1], l[0]);
    return { h, th: lerp(th0, th1, w), sh: lerp(sh0, sh1, w), foot: w * (sh1 + Math.PI / 2), tor: lerp((10 + beta(u) - tilt(u)) * D, 0, standing(u)) };
  };
  const armA = (u) => { const t = (10 + beta(u)) * D, o = rot([0, 46], t), sy = 57 + o[1] - 66.5, L = Math.hypot(24, 39); return (-Math.asin(M.clamp(sy / L, -1, 1)) - t - Math.atan2(-39, 24)) * (1 - standing(u)); };   // 坐着时手落在扶手面上
  const personA = (u) => Math.min(sm(0.005, 0.04, u), 1 - sm(0.825, 0.85, u));
  const walkerX = (u) => walk(u) + 46 * (sm(0.16, 0.20, u) - sm(0.60, 0.66, u));
  const ballA = (u) => sm(0.875, 0.89, u) * (1 - sm(0.965, 0.985, u));
  const ballX = (u) => 62 - 76 * sm(0.875, 0.915, u) + 76 * sm(0.945, 0.985, u);

  /* ───────── 3. 形状助手 ───────── */
  const bx = (x0, x1, y0, y1, z0, z1, o) => S.xf(S.box(x1 - x0, y1 - y0, z1 - z0, o), { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  const pin = (p, len, r = 1.1, z = 0) => S.xf(S.cyl(r, len, { axis: 'z', seg: 12 }), { at: [p[0], p[1], z] });
  const two = (f) => S.merge(f(1), f(-1));
  const bar = (L, z, w = 3, t = 1.6) => two((s) => S.xf(S.prism(S.rrect(L + w, w, w / 2 - 0.1), t), { at: [L / 2, 0, s * z] }));          // 两端带圆头的连杆，左右各一
  const plate = (pts, z, t = 1.6) => two((s) => S.xf(S.prism(pts, t), { at: [0, 0, s * z] }));
  const ell = (rx, ry, rz) => S.xf(S.sphere(1, { seg: 16, rings: 9 }), { scale: [rx, ry, rz] });
  const O = [-A1[0], -A1[1], 0], rel = (p, z = 0) => [p[0] - A1[0], p[1] - A1[1], z];
  const actuator = (tube, motZ) => S.merge(S.xf(S.cyl(2.4, tube, { axis: 'x', inner: 1.5, seg: 16 }), { at: [tube / 2 + 2, 0, 0] }), bx(-1.5, 6, -3, 3, -3, 3), S.xf(S.cyl(3, 11, { axis: 'z', seg: 18 }), { at: [3, 0, motZ] }), pin([0, 0], 8, 1.3));
  const rodMesh = (L) => S.merge(S.xf(S.cyl(1.3, L, { axis: 'x', seg: 12 }), { at: [-L / 2, 0, 0] }), pin([0, 0], 6, 1.8));
  const inF = { parent: 'frame' }, per = { dim: false, hatch: false, group: 'person' };

  /* ───────── 4. 部件（椅子按“放平”时的坐标建模，再挂到上框） ───────── */
  const parts = [
    { id: 'floor', role: 'ground', mesh: S.box(236, 1, 130), at: [-4, -0.5, 0], color: C.floor, hatch: false, pick: false, dim: false, name: '地面' },
    { id: 'wall', role: 'ground', mesh: S.box(3, 96, 130), at: [WALL - 1.5, 48, 0], color: C.wall, hatch: false, pick: false, dim: false, name: '墙' },
    { id: 'gap', mesh: S.merge(bx(WALL, BACKX, 0, 0.5, 42, 49), bx(WALL, WALL + 2.5, 0, 0.6, 36, 55), bx(BACKX - 2.5, BACKX, 0, 0.6, 36, 55)), color: C.mark, hatch: false, dim: false, label: '离墙 76 cm', anchor: [(WALL + BACKX) / 2, 0.5, 45.5],
      note: '椅背往后躺需要地方。这份手册要求坐姿时椅背离最近的墙或家具 76 cm（30 英寸），不同型号不一样，也有贴墙款。买之前先量。' },
    { id: 'outlet', mesh: bx(0, 1, -5, 5, -4, 4), at: [WALL, 28, 30], color: C.cushion, pick: false, dim: false, name: '墙上插座' },

    // 供电（都在椅子后面的地上，不跟着椅子动）
    { id: 'psu', mesh: S.merge(bx(-8, 8, 0, 6, -5, 5), bx(-3, 3, 6, 6.6, -1, 1)), at: [-66, 0, 24], color: C.slate, glow: 'active', label: '变压器', anchor: [0, 6, 5],
      note: '把 220 V 变成低压直流（手册写 24 / 39 V），椅子里只走低压。外壳开裂就停用：美国 2017 年公告过一起召回，就是因为电源外壳裂开、露出带电部件。不要接插线板延长线。' },
    { id: 'battery', mesh: S.merge(bx(-6, 6, 0, 6, -4, 4), ...[-2.8, 2.8].map((x) => bx(x - 2.2, x + 2.2, 6, 8, -2, 2))), at: [-66, 0, 8], color: C.batt, glow: 'active', label: '停电备用电池', anchor: [0, 8, 0],
      note: '手册所述的标准款使用 2 节 9 V 电池，只够停电时把躺倒的椅子放平一次：用过就换，没用过也要每半年换。它不是用来照常使用的。另有锂电池款可以多用一阵。' },
    { id: 'cordAC', mesh: S.tube(S.curve([[WALL + 1, 28, 30], [WALL + 7, 20, 30], [WALL + 10, 1.5, 29], [-90, 0.9, 26], [-74, 3, 24]], 5), 0.7, { seg: 6 }), color: C.dark, hatch: false, pick: false, name: '电源线' },
    { id: 'cordDC', mesh: S.tube(S.curve([[-58, 3, 24], [-50, 1, 20], [-42, 1.2, 0], [-37, 4, -9], [-34, 7.5, -10]], 5), 0.7, { seg: 6 }), color: C.dark, hatch: false, pick: false, name: '低压线' },
    { id: 'cordBat', mesh: S.tube(S.curve([[-60, 3, 8], [-52, 1, 4], [-44, 1, -8], [-38, 4, -14], [-34, 7, -14]], 5), 0.6, { seg: 6 }), color: C.dark, hatch: false, pick: false, name: '电池线' },
    { id: 'box', mesh: S.merge(bx(-34, -28.6, 5, 10, -17, -7), bx(-33, -30, 10, 11, -14, -10)), color: C.signal, glow: 'active', label: '控制盒', anchor: [-31, 11, -12], note: '手控器、变压器、电池、两台推杆都接到这里。松开按键，它就断开电机。（布局示意）' },

    // 底座：唯一不动的部分
    { id: 'base', mesh: S.merge(two((s) => bx(-33, 23, 2, 5, s * ZP - 1.6, s * ZP + 1.6)), bx(-29.5, -26.5, 2, 5, -ZP, ZP), bx(20, 23, 2, 5, -ZP, ZP),
      ...[3.9, -3.9].map((z) => bx(C0[0] - 1.6, C0[0] + 1.6, 4, C0[1] + 1.6, z - 0.6, z + 0.6)), ...[-31, 21].flatMap((x) => [-ZP, ZP].map((z) => S.xf(S.cyl(2.4, 2, { seg: 12 }), { at: [x, 1, z] })))),
      color: C.slate, dim: false, label: '底座', anchor: [23, 4, ZP], note: '唯一贴地不动的部分。人和椅子往前倾时全靠它稳住，所以四只脚都要踩实，别放在厚地毯边缘，也别垫高。' },
    { id: 'ears', mesh: S.merge(plate([[-25, 5], [-9, 5], [-10.5, 12], [-18, 23.5], [-23.5, 23.5]], ZP), two((s) => S.merge(pin(A, 4.4, 1.2, s * 22.4), pin(B, 4.4, 1.2, s * 20.2)))), color: C.slate, glass: true, name: '底座支耳', note: '焊在底座上，连杆绕着它上面的销轴转。' },
    // 抬升连杆
    { id: 'linkA', mesh: bar(LA, ZA), at: [A[0], A[1], 0], color: C.link, group: 'links', label: '抬升连杆', anchor: [LA * 0.55, 1.5, ZA + 0.8],
      note: '左右各两根，长短不一样：推杆一推，椅子不是直直往上，而是边升边往前倾，把人送到脚的上方。连杆合拢的地方最容易夹手。' },
    { id: 'linkB', mesh: bar(LB, ZB), at: [B[0], B[1], 0], color: C.link, group: 'links', name: '抬升连杆（后）' },
    { id: 'lift', mesh: actuator(24, 9), at: [C0[0], C0[1], 0], color: C.slate, glow: 'active', group: 'liftAct', label: '抬升推杆', anchor: [14, 2.4, 0],
      note: '电机带动丝杆，把推杆一点点顶出去，力气大、速度慢。连续工作最多 2 分钟，就要歇 18 分钟（手册）；过热会自己停。' },
    { id: 'liftRod', parent: 'lift', mesh: rodMesh(25), at: [hyp(C0, D1), 0, 0], color: C.tube, group: 'liftAct', name: '推杆（伸出部分）' },

    // 上框：带着整张椅子动
    { id: 'frame', mesh: S.xf(S.merge(two((s) => bx(-28, 28, 32, 35, s * ZP - 1.4, s * ZP + 1.4)), bx(-28, -25, 32, 35, -ZP, ZP), bx(23.5, 26.5, 32, 35, -ZP, ZP),
      plate([[14, 12], [20, 10.5], [24, 7.5], [28.5, 7.5], [28.5, 32], [6, 32], [6.5, 17.5], [14, 17.5]], ZP), plate([[-27.5, 35], [-20.5, 35], [-21, 44.5], [-27, 44.5]], ZP),
      pin(D1, 2 * ZP, 1.1), pin(E, 2 * ZP, 1.1), two((s) => S.merge(pin(A1, 4.4, 1.2, s * 22.4), pin(B1, 4.4, 1.2, s * 20.2), pin(P, 4, 1.4, s * 20), pin(H, 4.4, 1.2, s * 19.4), bx(25.5, 28.5, 32, 37.5, s * ZP - 0.8, s * ZP + 0.8)))), { at: O }),
      at: [A1[0], A1[1], 0], color: C.steel, glass: true, label: '上框', anchor: rel([0, 35], ZP + 1.4), note: '坐垫、靠背、扶手都装在它上面。抬升时整张椅子一起动，所以扶手也会跟着升高。' },
    { id: 'armR', role: 'shell', ...inF, mesh: S.xf(S.merge(bx(-36, 31, 9, 58, 25.5, 36, { sub: 2 }), bx(-36, 32, 58, 64, 24.5, 37, { sub: 2 })), { at: O }), color: C.fabric, label: '扶手', anchor: rel([-20, 64], 31),
      note: '起身时可以扶着保持平衡，但不要把全身重量压上去：手册明确写了，它不是用来承重的。' },
    { id: 'armL', role: 'shell', ...inF, mesh: S.xf(S.merge(bx(-36, 31, 9, 58, -36, -25.5, { sub: 2 }), bx(-36, 32, 58, 64, -37, -24.5, { sub: 2 })), { at: O }), color: C.fabric, name: '左扶手' },
    { id: 'seat', ...inF, mesh: S.xf(S.merge(bx(-19, 26.5, 35, 37, -24, 24), S.xf(S.prism(S.rrect(45, 10, 3), 48), { at: [4, 42, 0] })), { at: O }), color: C.cushion, label: '坐垫', anchor: rel([20, 47], 20), note: '坐满、坐正中。坐下时不要一屁股跌进去，那会冲击连杆和推杆。' },
    { id: 'back', ...inF, mesh: S.merge(S.xf(S.merge(S.xf(S.prism(S.rrect(62, 11, 4), 47), { rot: [0, 0, 90], at: [0, 36, 0] }), S.xf(S.prism(S.rrect(20, 7, 3), 38), { rot: [0, 0, 90], at: [5, 56, 0] })), { rot: [0, 0, 10] }), two((s) => bx(-2, 2, -2, 8, s * 19 - 0.8, s * 19 + 0.8))), at: rel(P), color: C.cushion, label: '靠背', anchor: [-12, 66, 10], note: '绕下面的转轴往后倒。躺的时候搁脚板会一起抬起来。' },
    { id: 'lever', parent: 'back', mesh: S.merge(two((s) => S.xf(S.xf(S.prism(S.rrect(LEV + 3, 3, 1.4), 1.4), { at: [LEV / 2, 0, 0] }), { rot: [0, 0, -90 - REC / 2], at: [0, 0, s * ZR] })), pin([0, 0], 40, 1.1), pin([Q(0)[0] - P[0], Q(0)[1] - P[1]], 2 * ZR + 2, 1.1)), at: [0, 0, 0], color: C.link, group: 'recLink', name: '靠背拨杆' },
    { id: 'rec', ...inF, mesh: actuator(21, -9), at: rel(E), color: C.slate, glow: 'active', group: 'recAct', label: '躺靠推杆', anchor: [12, 2.4, 0], note: '第二台电机，专管躺：往回收，拉着靠背下面的拨杆，靠背就往后倒。双电机款才有这一台；单电机款用同一台先躺后抬。' },
    { id: 'recRod', parent: 'rec', mesh: rodMesh(22), at: [hyp(E, Q(0)), 0, 0], color: C.tube, group: 'recAct', name: '躺靠推杆（伸出部分）' },
    { id: 'tie', ...inF, mesh: bar(LR, ZR + 1.8, 2.4, 1.2), at: rel(Q(0)), color: C.link, group: 'recLink', label: '联动拉杆', anchor: [LR * 0.6, 1.2, ZR + 2.4], note: '一头连着靠背拨杆，一头连着搁脚板曲柄：靠背往后倒，它就往前顶，把搁脚板撑起来。（示意）' },
    { id: 'legrest', ...inF, mesh: S.merge(bx(0.8, 6, -26, 1, -23, 23, { sub: 2 }), two((s) => S.xf(S.xf(S.prism(S.rrect(CR + 2.6, 2.6, 1.2), 1.2), { at: [CR / 2, 0, 0] }), { rot: [0, 0, CR0 / D], at: [0, 0, s * ZR] })), pin([0, 0], 2 * 19, 1.1)), at: rel(H), color: C.fabric, label: '搁脚板', anchor: [6, -12, 15],
      note: '不要坐在或站在上面。它和坐垫之间的空隙要留意：美国召回过多款躺椅，就是因为这道缝太宽（约 13 cm 以上），孩子的头可能卡进去。' },
    { id: 'remote', parent: 'armR', mesh: S.merge(bx(8, 22, 64, 65.8, 28, 33)), at: O, color: C.dark, label: '手控器', anchor: [15, 65.8, 31], note: '按住才动，松手就停。用完锁住或拔下来，免得孩子按着玩。' },
    { id: 'keys', parent: 'remote', mesh: S.merge(S.xf(S.cyl(1.4, 0.8, { seg: 12 }), { at: [12, 66, 30.5] }), S.xf(S.cyl(1.4, 0.8, { seg: 12 }), { at: [17.5, 66, 30.5] })), color: C.signal, glow: 'active', pick: false, decal: [0, 1, 0], bias: 2, name: '按键' },
    { id: 'remCord', parent: 'armR', mesh: S.tube(S.curve([[8, 64.9, 30.5], [3, 65, 32], [0, 63.5, 37.6], [-3, 48, 37], [-10, 32, 36.8], [-17, 33.5, 30], [-24, 31, 10], [W0[0], W0[1], -12]], 5), 0.6, { seg: 6 }), at: O, color: C.dark, hatch: false, pick: false, name: '手控器线' },
    { id: 'coil', mesh: S.spring(1.3, 0.35, 9, COIL, { axis: 'x' }), at: [W1[0], W1[1], -12], color: C.dark, hatch: false, pick: false, name: '弹簧线' },

    // 使用者（示意）
    { ...per, id: 'torso', mesh: S.xf(S.lathe([[0, -9], [13, -8], [16, 0], [15, 8], [14, 20], [15.5, 34], [16.5, 44], [14.5, 51], [6, 54], [0, 54.5]], { seg: 20 }), { scale: [0.62, 1, 1] }), color: C.cloth, label: '使用者（示意）', anchor: [9, 36, 4], note: '先按住升到能轻松站起的高度，松手，脚踩稳了再离开椅子。' },
    { ...per, id: 'head', parent: 'torso', mesh: S.merge(S.xf(S.cyl(4.6, 6, { seg: 12 }), { at: [0, 56, 0] }), S.xf(ell(8.5, 11, 9), { at: [1, 68, 0] })), color: C.skin, name: '头' },
    { ...per, id: 'arms', parent: 'torso', mesh: two((s) => S.tube(S.curve([[0, 0, s * 16], [-3, -13, s * 21], [-1, -26, s * 25], [12, -35, s * 28], [24, -39, s * 29]], 4), 2.9, { seg: 8 })), at: [0, 46, 0], color: C.skin, name: '手臂' },
    { ...per, id: 'thigh', mesh: two((s) => S.xf(S.cyl(6.6, TH + 3, { axis: 'x', r2: 5.4, seg: 14 }), { at: [TH / 2, 0, s * 9] })), color: C.cloth, name: '大腿' },
    { ...per, id: 'shank', parent: 'thigh', mesh: two((s) => S.merge(S.xf(S.cyl(5, SH, { axis: 'x', r2: 3.6, seg: 12 }), { at: [SH / 2, 0, s * 9] }), S.xf(S.sphere(5.3, { seg: 12, rings: 7 }), { at: [0, 0, s * 9] }))), at: [TH, 0, 0], color: C.skin, name: '小腿' },
    { ...per, id: 'foot', parent: 'shank', mesh: two((s) => bx(-7, 18, -ANK[1], -2, s * 9 - 4.5, s * 9 + 4.5)), at: [SH, 0, 0], color: C.slate, name: '脚' },
    { id: 'walker', mesh: S.merge(...[1, -1].flatMap((s) => [S.tube(S.curve([[50, 2, s * 31], [56, 60, s * 30], [60, 92, s * 29], [70, 92, s * 29], [74, 60, s * 30], [80, 2, s * 31]], 4), 1.3, { seg: 8 }), S.xf(S.cyl(2, 11, { axis: 'x', seg: 10 }), { at: [65, 92.5, s * 29] }), S.xf(S.cyl(2.2, 2.4, { seg: 10 }), { at: [50, 1.2, s * 31] }), S.xf(S.cyl(2.2, 2.4, { seg: 10 }), { at: [80, 1.2, s * 31] })]),
      S.xf(S.cyl(1.2, 60, { axis: 'z', seg: 10 }), { at: [74, 60, 0] })), color: C.walker, glass: true, dim: false, label: '助行器', anchor: [74, 60, 20], note: '椅子只负责把人送到半站，最后一步要自己站稳。手册建议配合助行器，或者有人在旁边。' },
    { id: 'ball', mesh: S.merge(S.sphere(7, { seg: 16, rings: 10 })), at: [0, 7, 34], color: C.ball, dim: false, label: '滚到椅下的皮球', anchor: [0, 7, 0], note: '演示用。球滚到哪里，孩子就可能爬到哪里；宠物也爱钻进去。' }
  ];

  /* ───────── 一键爆炸（E）：椅子整体抬离底座；两侧扶手往外、靠背往后、坐垫往上、搁脚板往前；两台推杆和连杆各自分开 ───────── */
  const EXPLODE = { linkA: [0, 10, 34], linkB: [0, 16, 20], lift: [0, 20, 0], liftRod: [14, 0, 0], frame: [0, 34, 0], armR: [0, 6, 46], armL: [0, 6, -46], seat: [0, 20, 0], back: [-36, 6, 0], lever: [0, -10, 0],
    rec: [0, -8, 0], recRod: [14, 0, 0], tie: [0, -4, 16], legrest: [20, 0, 0], torso: [46, 0, 0], thigh: [46, 0, 0], walker: [46, 0, 0], ears: [0, 5, 0], coil: [-8, 12, -14], remote: [0, 14, 0], box: [-8, 12, -14], battery: [0, 10, 0] };
  parts.forEach((p) => { if (EXPLODE[p.id]) p.explode = EXPLODE[p.id]; });

  /* ───────── 5. 零件清单（Truth first） ───────── */
  const MANIFEST = {
    wall: { on: 'floor' }, gap: { on: 'floor' }, outlet: { on: 'wall' }, psu: { on: 'floor' }, battery: { on: 'floor' }, box: { on: 'base' }, base: { on: 'floor' }, ears: { on: 'base' }, coil: { on: 'box', drive: { by: 'remCord', at: [COIL, 0, 0], tol: 1 } },
    cordAC: { on: 'floor', connects: ['outlet', 'psu'] }, cordDC: { on: 'floor', connects: ['psu', 'box'] }, cordBat: { on: 'floor', connects: ['battery', 'box'] },
    // 连杆两头必须一直套在销轴上：底座端不动，上框端跟着上框走
    linkA: { on: 'ears', drive: { by: 'frame', at: [LA, 0, ZA], tol: 0.3 } }, linkB: { on: 'ears', drive: { by: 'frame', at: [LB, 0, ZB], tol: 0.3 } },
    lift: { on: 'base' }, liftRod: { on: 'lift', drive: { by: 'frame', at: [0, 0, 0], tol: 0.3 } }, frame: { on: 'links' },
    armR: { on: 'frame', tol: 3 }, armL: { on: 'frame', tol: 3 },   // 扶手木架和上框之间留 3 cm 走连杆，由坐垫下的横木连接（未画）
    seat: { on: 'frame' }, back: { on: 'frame' }, lever: { on: 'back' }, rec: { on: 'frame' },
    recRod: { on: 'rec', drive: { by: 'lever', at: [0, 0, 0], tol: 0.3 } }, tie: { on: 'lever', drive: { by: 'legrest', at: [LR, 0, ZR + 0.6], tol: 0.6 } }, legrest: { on: 'frame' },
    remote: { on: 'armR' }, keys: { on: 'remote' }, remCord: { on: 'armR', connects: ['remote', 'coil'] },
    torso: { on: ['seat', 'thigh'] }, head: { on: 'torso' }, arms: { on: 'torso' }, thigh: { on: ['seat', 'shank'] }, shank: { on: 'thigh' }, foot: { on: 'shank' }, walker: { on: 'floor' }, ball: { on: 'floor' }
  };

  /* ───────── 6. 粒子流 ───────── */
  const w3 = (u, q, z) => { const p = toW(u, q); return [p[0], p[1], z]; };
  const flows = [
    { id: 'ac', role: 'part', from: 'outlet', to: 'psu', color: C.signal, count: 14, speed: 2, size: 0.9, path: [[WALL + 1, 28, 30], [WALL + 8, 12, 30], [WALL + 12, 2, 28], [-74, 3.5, 24]] },
    { id: 'dc', role: 'part', from: 'psu', to: 'box', color: C.signal, count: 10, speed: 2, size: 0.9, path: [[-58, 4, 23], [-48, 2.5, 12], [-34, 8, -9]] },
    { id: 'bat', role: 'part', from: 'battery', to: 'box', color: C.link, count: 10, speed: 2, size: 1, path: [[-60, 5, 8], [-48, 3, -4], [-34, 8, -13]] },
    { id: 'sig', role: 'part', from: 'remote', to: 'box', tol: 3, color: C.signal, count: 18, speed: 2.4, size: 0.8, path: (u) => [w3(u, [12, 65, 0], 30), w3(u, [0, 62, 0], 37.6), w3(u, [-10, 32, 0], 36.8), w3(u, [W0[0], W0[1], 0], -12), [W1[0], W1[1] - 1, -12]] },
    { id: 'toLift', role: 'part', from: 'box', to: 'lift', color: C.signal, count: 6, speed: 2, size: 0.8, path: [[-30, 10, -9], [-28, 11, -2], [-26, 9, 5]] },
    { id: 'toRec', role: 'part', from: 'box', to: 'rec', tol: 3, color: C.signal, count: 10, speed: 2, size: 0.8, path: (u) => [[-30, 10, -12], [-24, 22, -12], w3(u, [14, 26, 0], -8)] }
  ];

  /* ───────── 7. 步骤 + 按钮 ───────── */
  const wide = { yaw: -32, pitch: 14, zoom: 1.5, focus: [-8, 62, 0] };
  const steps = [
    { name: '先升起来等你', from: 0, to: T.sit, color: C.link, active: ['person', 'links', 'seat', 'walker'], view: { yaw: -28, pitch: 12, zoom: 1.75, focus: [10, 72, 0] },
      text: '坐之前先把椅子升高。人慢慢往后退，直到小腿后面碰到椅子，再扶稳，坐到坐垫正中。别从高处一屁股跌进去。' },
    { name: '慢慢降下来', from: T.sit, to: T.down, color: C.slate, active: ['keys', 'liftAct', 'links', 'box'], flows: ['sig', 'toLift'], view: { yaw: -24, pitch: 10, zoom: 1.6, focus: [4, 66, 0] },
      text: '按住“降”，抬升推杆慢慢收回，两组连杆折叠起来，椅子带着人一起落到底座上。松手就停。' },
    { name: '躺一会儿', from: T.down, to: T.lie, color: C.cushion, active: ['recAct', 'recLink', 'back', 'legrest', 'gap'], flows: ['toRec'], view: { yaw: -22, pitch: 12, zoom: 1.65, focus: [-20, 55, 0] },
      text: '第二台推杆往回收，拉着靠背后仰；靠背下面的拨杆同时把联动拉杆往前顶，搁脚板就抬起来了。椅背后面要留够地方，这份手册写的是 76 cm。' },
    { name: '停电了怎么办', from: T.lie, to: T.out, color: C.link, active: ['battery', 'psu', 'box', 'recAct'], flows: ['bat', 'toRec'], view: { yaw: -20, pitch: 18, zoom: 1.7, focus: [-32, 46, 0] },
      text: '人躺着的时候停电，最怕起不来。手册所述标准款的 2 节 9 V 电池，只够把椅子从躺姿放平一次，不能照常使用。用过就换；没用过，也要每半年换一次。' },
    { name: '按住，送你起身', from: T.out, to: T.up, color: C.link, active: ['liftAct', 'links', 'frame', 'person'], flows: ['sig', 'toLift'], view: { yaw: -26, pitch: 10, zoom: 1.8, focus: [6, 66, 0] },
      text: '市电恢复后，推杆顶出，整张椅子边升边往前倾，把身体重心送到脚的上方。升到能轻松站起来的高度就松手，不一定要升到顶。有研究测过类似的助起坐垫：膝和髋省力了，脚踝反而更吃力，所以脚要先踩稳。' },
    { name: '站稳了再走', from: T.up, to: T.go, color: C.skin, active: ['person', 'walker', 'armR'], view: { yaw: -30, pitch: 12, zoom: 1.7, focus: [22, 76, 0] },
      text: '椅子只送到半站，最后一步靠自己。手扶助行器，或者有人在旁边；扶手可以扶一下，别把全身重量压上去。站起来先停一停，不头晕再迈步。' },
    { name: '降下前看一眼椅下', from: T.go, to: 1, color: C.ball, active: ['ball', 'links', 'base', 'keys'], view: { yaw: -28, pitch: 8, zoom: 1.8, focus: [0, 50, 10] },
      text: '椅子升起来，底下就空出一大块。孩子、宠物、毯子、电线都可能在里面，落下来就会被连杆夹住。降之前先看一眼，用完把手控器锁住或拔掉。' }
  ];
  const buttons = [
    { id: 'sit', label: '退到椅前', steps: [1] },
    { id: 'down', label: '按住降下', steps: [2], hint: '人还没坐好：先「退到椅前」' },
    { id: 'lie', label: '躺一会儿', steps: [3], hint: '椅子还在高处：先「按住降下」' },
    { id: 'out', label: '停电了！', steps: [4], hint: '先「躺一会儿」，再看停电时怎么办' },
    { id: 'up', label: '按住起身', steps: [5], hint: '还躺着，不能直接抬：先放平' },
    { id: 'go', label: '站稳再走', steps: [6], hint: '椅子还没把你送起来：先「按住起身」' },
    { id: 'look', label: '看一眼椅下', steps: [7], hint: '人还没离开椅子' }
  ];

  return {
    manifest: MANIFEST,
    title: '电动助起沙发：把人稳稳送起来',
    subtitle: '也叫助站椅（lift chair）· 固定底座 + 抬升连杆 + 两台推杆 · 安全要点参考 Pride Mobility 手册，外形与内部布局为原创示意',
    view: wide, xray: true, cycle: 60, labels: 'step', stepPinsOnly: true, mode: 'buttons', buttons, order: 'strict',
    intro: '按下面的按钮，陪一位老人坐下、躺一会儿、再站起来。', hint: '拖动旋转 · 点部件看说明 · X 透视 · E 一键爆炸 · M 切换自动循环',
    closeups: [
      { name: 'links-up', focus: [-2, 24, 0], step: 1, at: 0.7, zoom: 3.6, yaw: -18, pitch: 8 },
      { name: 'links-down', focus: [0, 24, 0], step: 3, at: 0.02, zoom: 3.6, yaw: -18, pitch: 8 },
      { name: 'recline', focus: [0, 42, 0], step: 3, at: 0.95, zoom: 2.8, yaw: -10, pitch: 8 },
      { name: 'power', focus: [-56, 8, 8], step: 4, at: 0.6, zoom: 4, yaw: 20, pitch: 28 },
      { name: 'stand', focus: [20, 60, 0], step: 5, at: 0.95, zoom: 2.4, yaw: -8, pitch: 6 },
      { name: 'under', focus: [-14, 20, 10], step: 7, at: 0.45, zoom: 3.4, yaw: -35, pitch: 6 }
    ],
    mobileViews: [
      { yaw: -28, pitch: 12, zoom: 1.8, focus: [10, 72, 0] },
      { yaw: -24, pitch: 12, zoom: 2.5, focus: [0, 42, 0] },
      { yaw: -12, pitch: 12, zoom: 1.65, focus: [-12, 54, 0] },
      { yaw: 20, pitch: 28, zoom: 3.3, focus: [-50, 20, 8] },
      { yaw: -18, pitch: 10, zoom: 2.1, focus: [6, 65, 0] },
      { yaw: -30, pitch: 12, zoom: 1.85, focus: [22, 76, 0] },
      { yaw: -35, pitch: 6, zoom: 3.2, focus: [-14, 20, 10] }
    ],
    parts, flows, steps,
    animate(u, api) {
      const k = pose(u), b = beta(u), deg = (r) => r / D, q = Q(b), g = legA(b);
      api.set('frame', { pos: [k.p[0] - A1[0], k.p[1] - A1[1], 0], rot: [0, 0, deg(norm(k.t))] });
      api.set('linkA', { rot: [0, 0, deg(k.a)] }); api.set('linkB', { rot: [0, 0, deg(ang(B, k.b))] });
      const d = toW(u, D1); api.set('lift', { rot: [0, 0, deg(ang(C0, d))] }); api.set('liftRod', { pos: [hyp(C0, d) - hyp(C0, D1), 0, 0] });
      api.set('back', { rot: [0, 0, b] });
      api.set('rec', { rot: [0, 0, deg(ang(E, q))] }); api.set('recRod', { pos: [hyp(E, q) - hyp(E, Q(0)), 0, 0] });
      const r = [H[0] + CR * Math.cos(CR0 + g), H[1] + CR * Math.sin(CR0 + g)];
      api.set('tie', { pos: [q[0] - Q(0)[0], q[1] - Q(0)[1], 0], rot: [0, 0, deg(ang(q, r))] }); api.set('legrest', { rot: [0, 0, deg(g)] });
      const m = person(u), pa = personA(u), vis = pa > 0.02;
      api.set('torso', { pos: [m.h[0], m.h[1], 0], rot: [0, 0, deg(m.tor)], opacity: pa, visible: vis });
      api.set('thigh', { pos: [m.h[0], m.h[1], 0], rot: [0, 0, deg(m.th)], opacity: pa, visible: vis });
      api.set('shank', { rot: [0, 0, deg(m.sh - m.th)], opacity: pa, visible: vis }); api.set('foot', { rot: [0, 0, deg(m.foot - m.sh)], opacity: pa, visible: vis });
      api.set('head', { opacity: pa, visible: vis }); api.set('arms', { rot: [0, 0, deg(armA(u))], opacity: pa, visible: vis });
      const c0 = toW(u, W0); api.set('coil', { rot: [0, 0, deg(ang(W1, c0))], scale: [hyp(W1, c0) / COIL, 1, 1] });
      api.set('walker', { pos: [walkerX(u), 0, 0], opacity: pa, visible: vis });
      const ba = ballA(u); api.set('ball', { pos: [ballX(u), 0, 0], rot: [0, 0, -ballX(u) / 7 / D], opacity: ba, visible: ba > 0.02 });
      api.flow('bat', u > 0.47 && u < 0.555 ? 1 : 0); api.flow('toRec', (u > 0.275 && u < 0.39) || (u > 0.475 && u < 0.555) ? 1 : 0);
    },
    readout(u) {
      const f = toW(u, [27, 47]), power = mains(u) ? '市电' : u > 0.475 ? '停电 · 9 V 电池放平中' : '停电';
      return `前倾 ${Math.abs(tilt(u)).toFixed(0)}° · 靠背后仰 ${beta(u).toFixed(0)}° · 坐垫前沿高 ${f[1].toFixed(0)} cm · 供电 ${power}`;
    },
    caption: '依据：产品手册（Pride Mobility 助起沙发：离墙 76 cm、停电时 9 V 电池只够放平一次、工作 2 分钟停 18 分钟、扶手不承重、连杆夹伤警示）；专利（US 5466046、5061010、4946222：底座 + 连杆 + 推杆的抬升原理）；研究（PMC8074617，28 名健康老人，测的是助起坐垫）；美国 CPSC 召回公告。' +
      '模拟假设：尺寸、前倾 26°、后仰 35°、推杆行程和内部布局都是示意；动画加快。是否适合使用，请问医生或康复师：它要求使用者自己能站稳、会按手控器。'
  };
};
