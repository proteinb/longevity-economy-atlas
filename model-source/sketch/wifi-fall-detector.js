// 场景取自用户提供的 wifi-fall-detector.html，由站点共享引擎渲染。
export const makeScene = (S, M) => {
  const C = {
    floor: '#f3f0e8', wall: '#eef1f4', tile: '#dfe7ee', ceramic: '#fbfbf7', water: '#4d96ff', dev: '#e4e9f0',
    board: '#8ac926', ant: '#5c677d', signal: '#b5e48c', signalHot: '#8ac926', alarm: '#ff3b3b', skin: '#e3b8f0', cloth: '#c77dde',
    phone: '#3d4454', steel: '#a9b4c2'
  };

  /* ───────── 1. 几何常数 ───────── */
  const ROOM = { x0: -120, x1: 120, z0: -100, z1: 100, h: 150, t: 8 };
  const WALL_B = ROOM.z0, WALL_L = ROOM.x0;                       // 后墙内表面 z、左墙内表面 x
  const TX = [85, 112, WALL_B + 3], RX = [WALL_L + 3, 112, 55];   // 发射器、接收器中心（贴墙）
  const ANT_UP = 8, ANT_GAP = 6, ANT_TILT = 12, ANT_MID = 7;      // 两根天线：离设备中心高 6、左右各 4、外张 12°；信号起止点取天线中段
  const sT = ANT_MID * Math.sin(ANT_TILT * Math.PI / 180), cT = ANT_MID * Math.cos(ANT_TILT * Math.PI / 180);
  const TX_ANT = [TX[0] - ANT_GAP - sT, TX[1] + ANT_UP + cT, TX[2] + 1];   // 发射器左天线中段（和网格用同一组常数）
  const RX_ANT = [RX[0] + 1, RX[1] + ANT_UP + cT, RX[2] - ANT_GAP + sT];   // 接收器前天线中段
  const PROC = { x: WALL_L + 4.5, y: 66, z: 55, w: 9, h: 20, d: 26 };  // 数据处理器（挂在接收器下方）
  const PHONE = [175, 95, 70];                                      // 家属手机（画外，示意）
  const L_TH = 42, L_SH = 41, HIP_Y = 90, LIE_Y = 11;               // 腿长；站立髋高；躺地时骨盆中心高度
  const WALK = { x0: -70, x1: 15, z: 5 };                           // 从左走到房间中间
  const HEEL = [-6, -7.5], TOE = [18, -7.5];
  const NB = 16;                                                    // CSI 柱数（示意，代表子载波）

  /* ───────── 2. 人的动作模型（u 是整段时间） ───────── */
  const sm = M.smooth, TAU = M.TAU, clamp = M.clamp;
  const T = { in: 0.15, walk: 0.35, fall: 0.45, judge: 0.6, alarm: 0.72, help: 0.88, up: 0.96 };
  const fallK = (u) => Math.pow(clamp((u - T.walk) / (T.fall - T.walk), 0, 1), 1.6);   // 先慢后快（重力加速）
  const upK = (u) => sm(T.help, T.up, u);
  const lieK = (u) => clamp(fallK(u) - upK(u), 0, 1);               // 0 = 站，1 = 躺平
  const walkPh = (u) => 2.2 * clamp((u - T.in) / (T.walk - T.in), 0, 1);   // 走了几步（周期数）
  const walking = (u) => u > T.in && u < T.walk;
  const hipW = (g) => 6 + 14 * Math.cos(TAU * (g - 0.9));          // 老人步幅小：髋 -8°…+20°
  const kneeW = (g) => 5 + 45 * Math.max(0, Math.sin(TAU * (g - 0.55))) ** 2;
  function pose(u) {
    const k = lieK(u), g = walkPh(u), w = walking(u) ? 1 : 0, flail = Math.sin(Math.PI * clamp(k, 0, 1));
    const x = M.lerp(WALK.x0, WALK.x1, sm(T.in, T.walk, u)) - 18 * k;
    return {
      x, y: M.lerp(HIP_Y, LIE_Y, k), z: WALK.z, rot: 90 * k,
      hipR: w * hipW(g) + 35 * flail, hipL: w * hipW(g + 0.5) + 20 * flail,
      kneeR: w * kneeW(g) + 30 * flail, kneeL: w * kneeW(g + 0.5) + 45 * flail,
      armR: -w * 0.8 * (hipW(g) - 6) - 70 * flail, armL: -w * 0.8 * (hipW(g + 0.5) - 6) - 50 * flail,
      seen: u > T.in && u < 0.995 ? Math.min(sm(T.in, T.in + 0.02, u), 1 - sm(0.975, 0.995, u)) : 0
    };
  }
  // CSI：静态多径 + 人体造成的变化。activity = 波动强度
  const activity = (u) => (u < T.in ? 0.03 : u < T.walk ? 0.35 : u < T.fall ? 0.35 + 0.65 * Math.sin(Math.PI * clamp((u - T.walk) / (T.fall - T.walk), 0, 1)) : u < T.help ? 0.05 : u < T.up ? 0.5 : 0.25);
  const csi = (u, k) => {
    const base = 0.55 + 0.25 * Math.sin(k * 0.9 + 0.6) + 0.1 * Math.cos(k * 2.3);
    const lie = lieK(u) * 0.22 * Math.sin(k * 1.7 + 1.2);          // 躺下后多径变成一个“新的稳定状态”
    const a = activity(u), t = u * 260;
    const wig = a * (0.45 * Math.sin(t * 0.9 + k * 1.3) + 0.3 * Math.sin(t * 1.7 - k * 0.7));
    const breath = u > T.fall && u < T.help ? 0.03 * Math.sin(u * 22 * TAU / 3) : 0;   // 躺着时只剩呼吸的微小起伏
    return clamp(base + lie + wig + breath, 0.08, 1.25);
  };
  const stillSec = (u) => clamp((u - T.fall) * 22, 0, 99);        // 动画放慢：一段循环 22 s，静止时长按动画时间算
  const ALARM_AFTER = 4;                                            // 示意：静止约 4 s（动画时间）后确认
  const fallProb = (u) => (u < T.walk ? 0.02 : u < T.fall ? 0.3 : u < T.judge ? 0.55 + 0.25 * sm(T.fall, T.judge, u) : u < T.help ? 0.96 : 0.96 * (1 - sm(T.help, T.up, u)));
  const alarmOn = (u) => u > T.alarm && u < T.up + 0.01;

  /* ───────── 3. 形状 ───────── */
  const ell = (rx, ry, rz) => S.xf(S.sphere(1, { seg: 16, rings: 9 }), { scale: [rx, ry, rz] });
  const torsoMesh = S.xf(S.lathe([[0, -9], [13, -8], [16.5, 0], [15.5, 8], [14, 20], [16, 34], [17, 44], [15, 52], [6.5, 55], [0, 55.5]], { seg: 24 }), { scale: [0.62, 1, 1] });
  const thighMesh = S.xf(S.cyl(5.5, L_TH + 2, { r2: 8, seg: 16 }), { at: [0, -L_TH / 2 + 1, 0] });
  const shankMesh = S.merge(S.xf(S.cyl(3.6, L_SH, { r2: 5.2, seg: 14 }), { at: [0, -L_SH / 2, 0] }), S.xf(ell(5.4, 3, 5.4), { at: [0, -0.5, 0] }));
  const footMesh = S.merge(S.xf(S.box(20, 5.5, 9), { at: [5, -4.75, 0] }), S.xf(ell(3.2, 3.6, 4.4), { at: [-2.8, -3.9, 0] }), S.xf(ell(4, 2.8, 4.6), { at: [14, -4.7, 0] }));
  const armMesh = S.merge(S.xf(S.cyl(3.2, 28, { r2: 4.2, seg: 12 }), { at: [0, -14, 0] }), S.xf(S.cyl(2.4, 25, { r2: 3.1, seg: 12 }), { at: [2, -40, 0], rot: [0, 0, 8] }), S.xf(ell(3, 4.5, 1.8), { at: [4, -54.5, 0] }));
  const box = (w, h, d, o) => S.box(w, h, d, o);
  const antenna = S.merge(S.xf(S.cyl(0.8, 14, { seg: 10 }), { at: [0, 7, 0] }), S.xf(S.sphere(1.0, { seg: 10 }), { at: [0, 14, 0] }));
  const ring = (r) => S.torus(r, 0.35, { seg: 36, tseg: 5, axis: 'z' });
  const pathCurve = (a, b, mid) => [a, mid, b];

  /* ───────── 4. 部件 ───────── */
  const parts = [
    { id: 'floor', role: 'ground', mesh: S.box(ROOM.x1 - ROOM.x0 + 20, 2, ROOM.z1 - ROOM.z0 + 20, { sub: 4 }), at: [0, -1, 0], color: C.floor, hatch: false, pick: false, dim: false, name: '地面' },
    { id: 'wallB', mesh: S.box(ROOM.x1 - ROOM.x0 + ROOM.t, ROOM.h, ROOM.t, { sub: 4 }), at: [(ROOM.x0 + ROOM.x1 - ROOM.t) / 2, ROOM.h / 2, WALL_B - ROOM.t / 2], color: C.wall, hatch: false, pick: false, dim: false, name: '后墙' },
    { id: 'wallL', mesh: S.box(ROOM.t, ROOM.h, ROOM.z1 - ROOM.z0, { sub: 4 }), at: [WALL_L - ROOM.t / 2, ROOM.h / 2, 0], color: C.wall, hatch: false, pick: false, dim: false, name: '左墙' },
    { id: 'tiles', mesh: S.merge(...Array.from({ length: 11 }, (_, i) => S.xf(S.box(0.4, ROOM.h - 2, 0.2), { at: [ROOM.x0 + 20 * (i + 1), ROOM.h / 2, 0] })),
      ...Array.from({ length: 6 }, (_, i) => S.xf(S.box(ROOM.x1 - ROOM.x0, 0.4, 0.2), { at: [0, 25 * (i + 1), 0] }))), at: [0, 0, WALL_B + 0.1], color: C.tile, pick: false, dim: false, hatch: false, name: '墙砖缝' },
    // 卫生间里的东西（示意）
    { id: 'toilet', mesh: S.merge(S.xf(S.box(38, 30, 18), { at: [0, 55, -12] }), S.xf(S.lathe([[11, 0], [13, 8], [18, 32], [19, 40], [0, 40]], { seg: 20 }), { at: [0, 0, 14], scale: [1, 1, 1.25] })),
      at: [40, 0, WALL_B + 21], color: C.ceramic, dim: false, name: '马桶' },
    { id: 'basin', mesh: S.merge(S.xf(S.cyl(7, 62, { r2: 9, seg: 18 }), { at: [0, 31, 0] }), S.xf(S.cyl(24, 12, { r2: 27, seg: 24 }), { at: [0, 68, 0], scale: [1, 1, 0.75] })),
      at: [-55, 0, WALL_B + 22], color: C.ceramic, dim: false, name: '洗手台' },
    { id: 'mat', mesh: S.box(70, 0.6, 45), at: [-10, 0.3, 15], color: '#cfe3f7', hatch: false, dim: false, pick: false, name: '地垫' },
    { id: 'puddle', mesh: S.xf(S.cyl(1, 0.2, { seg: 22 }), { scale: [16, 1, 10] }), at: [25, 0.12, 22], color: C.water, hatch: false, dim: false, name: '地上的水', note: '卫生间地面湿滑，是老人跌倒的高发地点；也正因为要保护隐私，这里装不了摄像头。' },

    // 发射器（贴后墙，插电）
    { id: 'tx', role: 'shell', mesh: box(24, 16, 6, { sub: 2 }), at: TX, color: C.dev, label: 'Wi-Fi 发射器',
      anchor: [12, 0, 3], note: '持续发出 Wi-Fi 信号。索尼的方案用专门的发射器和接收器；通用方案里也常直接用家里的路由器当发射端。插电就开始工作。' },
    { id: 'txBoard', role: 'inside', in: 'tx', mesh: S.merge(box(20, 13, 0.4), S.xf(box(4, 4, 1), { at: [-3, 1, 0.7] })), at: [TX[0], TX[1], TX[2] - 0.8], color: C.board, name: '发射板' },
    { id: 'txAnt', mesh: S.merge(S.xf(antenna, { at: [-ANT_GAP, 0, 0], rot: [0, 0, ANT_TILT] }), S.xf(antenna, { at: [ANT_GAP, 0, 0], rot: [0, 0, -ANT_TILT] })), at: [TX[0], TX[1] + ANT_UP, TX[2] + 1], color: C.ant, name: '发射天线' },
    { id: 'plugTx', mesh: S.merge(box(5, 7, 3), S.tube([[0, -3.5, 0], [0, -16, 0.5], [0, -30, 0]], 0.4, { seg: 6 })), at: [TX[0], TX[1] - 11.5, WALL_B + 1.5], color: C.steel, pick: false, name: '电源' },
    ...[0, 1, 2].map((i) => ({ id: 'wave' + i, mesh: ring(6), at: [TX_ANT[0], TX_ANT[1] - 3, TX_ANT[2] + 2], color: C.signal, hatch: false, pick: false, dim: false, name: '无线信号' })),

    // 接收器 + 数据处理器（贴左墙）
    { id: 'rx', role: 'shell', mesh: box(6, 16, 24, { sub: 2 }), at: RX, color: C.dev, label: 'Wi-Fi 接收器', anchor: [3, 0, -12],
      note: '接收穿过房间的信号，把每一路子载波的幅度和相位（信道状态信息，CSI）交给数据处理器。' },
    { id: 'rxBoard', role: 'inside', in: 'rx', mesh: S.merge(box(0.4, 13, 20), S.xf(box(1, 4, 4), { at: [0.7, 1, 3] })), at: [RX[0] - 0.8, RX[1], RX[2]], color: C.board, name: '接收板' },
    { id: 'rxAnt', mesh: S.merge(S.xf(antenna, { at: [0, 0, -ANT_GAP], rot: [ANT_TILT, 0, 0] }), S.xf(antenna, { at: [0, 0, ANT_GAP], rot: [-ANT_TILT, 0, 0] })), at: [RX[0] + 1, RX[1] + ANT_UP, RX[2]], color: C.ant, name: '接收天线' },
    { id: 'cable', mesh: S.tube(S.curve([[RX[0], RX[1] - 8, RX[2] + 7], [RX[0] + 1.5, RX[1] - 18, RX[2] + 9], [PROC.x, PROC.y + PROC.h / 2, PROC.z + 7]], 4), 0.45, { seg: 6 }), color: C.steel, pick: false, name: '数据线' },
    { id: 'proc', role: 'shell', mesh: box(PROC.w, PROC.h, PROC.d, { sub: 2 }), at: [PROC.x, PROC.y, PROC.z], color: C.dev, label: '数据处理器（AI）', anchor: [PROC.w / 2, -PROC.h / 2, 0],
      note: '在本地跑深度学习模型：从 CSI 的变化里认出“人体动作特征”，判断是不是跌倒。只处理信号，不产生任何图像。' },
    { id: 'chip', role: 'inside', in: 'proc', mesh: S.merge(box(0.4, 16, 22), S.xf(box(1.4, 5, 5), { at: [0.9, 2, -4] }), S.xf(box(0.9, 3, 4), { at: [0.6, -4, 5] })), at: [PROC.x - 1.5, PROC.y, PROC.z], color: C.board, glow: 'active', name: 'AI 芯片' },
    { id: 'screen', mesh: box(0.3, 13, 22), at: [PROC.x + PROC.w / 2 + 0.15, PROC.y + 1, PROC.z], color: '#f7fbef', hatch: false, decal: [1, 0, 0], bias: 0.5, label: 'CSI 波形（示意）', anchor: [0.15, 6.5, 0],
      note: '每根柱子代表一路子载波的信号幅度。空房间时几乎不动；人一走动就起伏；跌倒时剧烈波动，随后“定”在一个和站立时不同的新状态。' },
    ...Array.from({ length: NB }, (_, k) => ({ id: 'bar' + k, parent: 'screen', mesh: S.xf(box(0.4, 1, 0.8), { at: [0, 0.5, 0] }), at: [0.3, -6, -9.4 + k * 1.25], color: C.signalHot, hatch: false, pick: false, bias: 2, name: 'CSI 柱' })),
    { id: 'lamp', mesh: S.merge(S.cyl(3.2, 1, { seg: 18 }), S.xf(S.sphere(2.8, { seg: 14, rings: 7 }), { at: [0, 0.8, 0], scale: [1, 0.8, 1] })), at: [PROC.x, PROC.y + PROC.h / 2 + 0.5, PROC.z - 6], color: C.alarm, glow: 'active',
      label: '现场声光报警', anchor: [0, 2.5, 0], note: '确认跌倒后现场亮红灯、响铃，同时推送通知。索尼展台上用一块屏幕实时显示报警。' },

    // 家属手机（画外，示意）
    { id: 'phone', mesh: S.merge(box(8, 16, 0.9, { sub: 2 }), S.xf(box(7, 14, 0.2), { at: [0, 0, 0.5] })), at: PHONE, rot: [0, -30, 0], color: C.phone, label: '家属手机（示意）', anchor: [4, 8, 0],
      note: '通过 App 或小程序收到报警。索尼说两种方式都支持。' },
    { id: 'alert', parent: 'phone', mesh: box(6.4, 5, 0.2), at: [0, 2.5, 0.62], color: C.alarm, hatch: false, pick: false, dim: false, name: '报警通知' },

    // 老人（示意）：骨盆为根，大腿 / 小腿 / 脚 / 躯干 / 头 / 手臂
    { id: 'pelvis', mesh: S.xf(ell(9, 7, 14), { at: [0, 2, 0] }), at: [WALK.x0, HIP_Y, WALK.z], color: C.cloth, dim: false, label: '老人（示意）', anchor: [0, 30, 0],
      note: '单人场景。索尼把滑倒和缓慢跌倒列为检测场景，实际效果取决于环境和部署条件。' },
    { id: 'torso', parent: 'pelvis', mesh: torsoMesh, color: C.cloth, dim: false, name: '躯干' },
    { id: 'head', parent: 'torso', mesh: S.merge(S.xf(S.cyl(4.6, 6, { seg: 12 }), { at: [0, 57, 0] }), S.xf(ell(9, 11, 8.5), { at: [1, 69, 0] })), color: C.skin, dim: false, name: '头' },
    ...[1, -1].flatMap((sd) => {
      const k = sd > 0 ? 'R' : 'L';
      return [
        { id: 'arm' + k, parent: 'torso', mesh: S.xf(armMesh, { rot: [-sd * 8, 0, 0] }), at: [0, 50, sd * 19.5], color: C.skin, dim: false, name: '手臂' },
        { id: 'thigh' + k, parent: 'pelvis', mesh: thighMesh, at: [0, 0, sd * 8.5], color: C.cloth, dim: false, name: '大腿' },
        { id: 'shank' + k, parent: 'thigh' + k, mesh: shankMesh, at: [0, -L_TH, 0], color: C.skin, dim: false, name: '小腿' },
        { id: 'foot' + k, parent: 'shank' + k, mesh: footMesh, at: [0, -L_SH, 0], color: '#5c677d', dim: false, name: '脚' }
      ];
    })
  ];
  // 一键爆炸（E）：两面墙带着各自的设备往外滑开，设备再一层层打开（外壳 → 电路板 → 天线）；地面、洁具、人不动
  const WB = -60, WL = -60;                                         // 后墙往后、左墙往左各滑开 60 cm
  const EXPLODE = {
    wallB: [0, 0, WB], tiles: [0, 0, WB], wallL: [WL, 0, 0],
    plugTx: [0, -10, WB + 6], txBoard: [0, 0, WB + 18], tx: [0, 0, WB + 36], txAnt: [0, 14, WB + 36],
    wave0: [0, 14, WB + 36], wave1: [0, 14, WB + 36], wave2: [0, 14, WB + 36],
    rxBoard: [WL + 18, 0, 0], rx: [WL + 36, 0, 0], rxAnt: [WL + 36, 14, 0], cable: [WL + 14, 0, 0],
    chip: [WL + 20, -6, 0], proc: [WL + 40, -6, 0], screen: [WL + 56, -6, 0], lamp: [WL + 40, 8, 0]
  };
  parts.forEach((p) => { if (EXPLODE[p.id]) p.explode = EXPLODE[p.id]; });

  /* ───────── 5. 零件清单（Truth first） ───────── */
  const MANIFEST = {
    wallB: { on: 'floor' }, wallL: { on: 'floor' }, tiles: { on: 'wallB' }, toilet: { on: ['floor', 'wallB'] }, basin: { on: ['floor', 'wallB'] },
    mat: { on: 'floor' }, puddle: { on: 'floor' },
    tx: { on: 'wallB' }, txBoard: { on: 'tx' }, txAnt: { on: 'tx' }, plugTx: { on: ['wallB', 'tx'] },
    wave0: { on: 'free' }, wave1: { on: 'free' }, wave2: { on: 'free' },
    rx: { on: 'wallL' }, rxBoard: { on: 'rx' }, rxAnt: { on: 'rx' },
    cable: { on: 'wallL', connects: ['rx', 'proc'] }, proc: { on: 'wallL' }, chip: { on: 'proc' }, screen: { on: 'proc' }, lamp: { on: 'proc' },
    phone: { on: 'free' },
    pelvis: { on: 'free' }   // 人自己走；身体各段默认挂在父级上
  };

  /* ───────── 6. 粒子流：直射、墙面反射、人体反射；报警推送 ───────── */
  const torsoPt = (u) => {   // 人体胸口附近的世界坐标（反射点）
    const p = pose(u), a = p.rot * M.D2R, r = 32;
    return [p.x - r * Math.sin(a), p.y + r * Math.cos(a) + 2, p.z];
  };
  const flows = [
    { id: 'direct', role: 'part', from: 'txAnt', to: 'rxAnt', tol: 1.5, color: C.signal, count: 14, speed: 1.2, size: 0.9, path: [TX_ANT, RX_ANT] },
    { id: 'bounceB', role: 'part', from: 'txAnt', to: 'rxAnt', tol: 1.5, color: C.signal, count: 12, speed: 1.0, size: 0.8, path: [TX_ANT, [-20, 80, WALL_B + 1], RX_ANT] },
    { id: 'bounceF', role: 'part', from: 'txAnt', to: 'rxAnt', tol: 1.5, color: C.signal, count: 12, speed: 1.0, size: 0.8, path: [TX_ANT, [10, 0.5, 40], RX_ANT] },
    { id: 'body', role: 'part', from: 'txAnt', to: 'rxAnt', tol: 1.5, color: '#d39be8', count: 18, speed: 1.3, size: 1.0, path: (u) => pathCurve(TX_ANT, RX_ANT, torsoPt(u)) },
    { id: 'csiData', role: 'part', from: 'rx', to: 'proc', color: C.signalHot, count: 8, speed: 2, size: 0.6, path: [[RX[0] + 1, RX[1] - 8, RX[2] + 7], [RX[0] + 2.5, RX[1] - 18, RX[2] + 9], [PROC.x + 1, PROC.y + PROC.h / 2, PROC.z + 7]] },
    { id: 'notify', role: 'part', from: 'proc', to: 'phone', tol: 2, color: C.signalHot, count: 22, speed: 1.4, size: 1.1, path: [[PROC.x + 3, PROC.y + 4, PROC.z], [20, 150, 60], [PHONE[0], PHONE[1], PHONE[2]]] }
  ];

  /* ───────── 7. 步骤 ───────── */
  const steps = [
    { name: '插电：建立 Wi-Fi 链路', from: 0, to: T.in, color: C.signal, active: ['tx', 'txAnt', 'rx', 'rxAnt'], flows: ['direct', 'bounceB', 'bounceF'],
      view: { yaw: -32, pitch: 16, zoom: 1.5, focus: [-5, 95, -20] },
      text: '发射器和接收器插上电就开始工作。信号从发射器出发，一部分直接到接收器，一部分在墙面、地面反射后再到达——这叫“多径”。空房间里，这些路径不变，接收到的信号（CSI）几乎是平的。' },
    { name: '有人走动', from: T.in, to: T.walk, color: '#d39be8', active: ['pelvis', 'screen'], flows: ['direct', 'bounceB', 'bounceF', 'body', 'csiData'],
      view: { yaw: -28, pitch: 16, zoom: 1.15, focus: [-10, 70, 10] },
      text: '人一进来，身体就成了新的反射面，而且一直在动：多出来的那条路径忽长忽短，CSI 跟着起伏。正常走动、洗手、转身都是这种“中等起伏”。' },
    { name: '跌倒瞬间', from: T.walk, to: T.fall, color: C.alarm, active: ['pelvis', 'screen'], flows: ['body', 'csiData'],
      view: { yaw: -40, pitch: 14, zoom: 1.6, focus: [0, 45, 10] },
      text: '滑倒的一两秒里，身体从站着快速变成躺着，CSI 出现剧烈、大幅的波动——比走路猛得多。' },
    { name: '躺地不动', from: T.fall, to: T.judge, color: C.signal, active: ['screen', 'pelvis'], flows: ['body', 'csiData'],
      view: { yaw: -48, pitch: 20, zoom: 1.45, focus: [-55, 45, 30] },
      text: '跌倒之后人躺在地上，信号从剧烈波动转为平稳，但稳在一个和站着时不同的新状态，只剩呼吸带来的微小起伏。研究里正是用这种“剧烈波动 → 静止”的转换来找可疑片段。' },
    { name: 'AI 判定', from: T.judge, to: T.alarm, color: C.board, active: ['proc', 'chip', 'screen'], flows: ['csiData'],
      view: { yaw: -72, pitch: 10, zoom: 4, focus: [WALL_L + 8, 82, 55] },
      text: '坐下、躺到床上也会“波动 → 静止”。数据处理器用深度学习比对动作特征，尝试区分跌倒与相似动作，并观察之后的活动变化。' },
    { name: '报警', from: T.alarm, to: T.help, color: C.alarm, active: ['lamp', 'phone', 'alert'], flows: ['notify'],
      view: { yaw: -25, pitch: 20, zoom: 1.0, focus: [30, 80, 20] },
      text: '确认跌倒：现场红灯亮、响铃，同时推送到家属或护理员的手机（App / 小程序）。等待多久才报警是示意值，索尼没有公布。' },
    { name: '人员到场 · 复位', from: T.help, to: 1, color: C.skin, active: ['pelvis'], flows: ['direct', 'body'],
      view: { yaw: -32, pitch: 22, zoom: 1.15, focus: [0, 70, -10] },
      text: '通知发出后由照护者到场确认情况，图中随后演示复位。真实场所需要根据设备说明评估覆盖与安装条件。' }
  ];

  return {
    manifest: MANIFEST,
    title: 'Wi-Fi 跌倒检测：信号怎样变成报警',
    subtitle: '发射器 + 接收器 + 数据处理器 · 信道状态信息（CSI）+ 深度学习 · 不拍图像、不用佩戴 · 参考索尼 2026 进博会发布',
    view: { yaw: -32, pitch: 22, zoom: 1.15, focus: [0, 70, -10] },
    xray: false, cycle: 22, labels: 'step',
    hint: '拖动旋转 · 点部件看说明 · X 透视看设备里面 · E 一键爆炸',
    closeups: [
      { name: 'tx', focus: TX, step: 1, zoom: 4, yaw: -10, pitch: 10 },
      { name: 'rx-proc', focus: [WALL_L + 6, 85, 55], step: 5, zoom: 3.5, yaw: -80, pitch: 10 },
      { name: 'screen', focus: [PROC.x + 5, PROC.y, PROC.z], step: 3, at: 0.6, zoom: 5, yaw: -90, pitch: 4 },
      { name: 'lying', focus: [-20, 10, 5], step: 4, zoom: 2.5, yaw: -20, pitch: 30 },
      { name: 'phone', focus: PHONE, step: 6, zoom: 4, yaw: -30, pitch: 6 }
    ],
    parts, flows, steps,
    animate(u, api) {
      const p = pose(u);
      api.set('pelvis', { pos: [p.x - WALK.x0, p.y - HIP_Y, 0], rot: [0, 0, p.rot], opacity: p.seen, visible: p.seen > 0.01 });
      for (const [k, h, kn, ar] of [['R', p.hipR, p.kneeR, p.armR], ['L', p.hipL, p.kneeL, p.armL]]) {
        api.set('thigh' + k, { rot: [0, 0, h], opacity: p.seen });
        api.set('shank' + k, { rot: [0, 0, -kn], opacity: p.seen });
        api.set('foot' + k, { rot: [0, 0, kn - h - 0.0], opacity: p.seen });
        api.set('arm' + k, { rot: [0, 0, ar], opacity: p.seen });
      }
      api.set('torso', { opacity: p.seen }); api.set('head', { opacity: p.seen });
      for (let i = 0; i < 3; i++) {
        const t = M.frac(u * 30 + i / 3);
        api.set('wave' + i, { scale: 1 + t * 2.2, opacity: 0.85 * (1 - t) });
      }
      for (let k = 0; k < NB; k++) api.set('bar' + k, { scale: [1, 9 * csi(u, k), 1] });
      const on = alarmOn(u), blink = on && Math.sin(u * 22 * TAU * 2) > -0.2;
      api.set('lamp', { scale: blink ? 1.15 : 1 });
      api.set('alert', { opacity: on ? 1 : 0, visible: on });
    },
    readout(u) {
      const st = u < T.in ? '空房间' : u < T.walk ? '有人走动' : u < T.fall ? '剧烈波动！' : u < T.alarm ? `静止 ${stillSec(u).toFixed(1)} s` : u < T.help ? '已报警' : '解除';
      return `CSI 波动 ${activity(u).toFixed(2)} · ${st} · 跌倒可能性（示意）${Math.round(fallProb(u) * 100)}%`;
    },
    caption: '参考索尼中国的无线感知跌倒检测系统发布资料，以及 Anti-Fall 的 Wi-Fi 跌倒检测研究。图中设备位置、CSI 柱形、判断读数和告警时序均为示意。'
  };
};
