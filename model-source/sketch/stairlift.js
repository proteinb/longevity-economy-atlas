// 场景取自用户提供的 stairlift.html，由站点共享引擎渲染。
export const makeScene = (S, M) => {
  const C = {
    floor: '#f3f0e8', wall: '#eef1f4', stair: '#e9dcc3', rail: '#c7ced6', rack: '#a9b4c2', cover: '#e4e9f0', seat: '#fff1c1',
    gear: '#ffd166', slate: '#5c677d', steel: '#a9b4c2', signal: '#8ac926', skin: '#e3b8f0', cloth: '#c77dde', belt: '#3d4454',
    box: '#c08552', batt: '#4a5568'
  };

  /* ───────── 1. 几何常数（接触点、接口都从这里算） ───────── */
  const RISE = 17.5, RUN = 26, NSTEP = 10;                          // 10 级踏步，最上一级就是平台
  const TOP_X = (NSTEP - 1) * RUN, TOP_Y = NSTEP * RISE;            // 平台边缘 x = 234，平台高 175
  const TAN = RISE / RUN, TH = Math.atan(TAN), CO = Math.cos(TH), SI = Math.sin(TH), DEG = TH / M.D2R;
  const d2 = (a) => [a * CO, a * SI], n2 = (b) => [-b * SI, b * CO];   // 沿导轨方向 / 垂直导轨方向（机身坐标里的 x、y）
  const Z0 = -46, Z1 = 44;                                          // 楼梯宽 90：墙面 z = -46
  const RAIL = { off: 24, h: 5, w: 6, z: -33, x0: -56, x1: 222 };   // 导轨中心线比踏步前沿连线高 24；截面 5 × 6
  const railY = (x) => RISE + RAIL.off + x * TAN;                   // 导轨中心线
  const X_BOT = -40, X_TOP = 200.6;                                 // 机身在最下 / 最上停靠点（脚踏板顶面比平台高约 4）
  const RACK = { root: RAIL.h / 2 + 0.6, tip: RAIL.h / 2 + 1.8, pitch: 2.5, z0: -36, z1: -33.5 };   // 齿条在导轨顶面靠墙一侧
  const PIN = { teeth: 12, tooth: 1.2 }; PIN.rp = (PIN.teeth * RACK.pitch) / M.TAU; PIN.r = PIN.rp + 0.6;   // 小齿轮：节圆半径 4.77
  const PIN_N = RACK.root + PIN.r + 0.1;                            // 小齿轮中心离导轨中心线的垂直距离
  const GOV = { teeth: 8, tooth: 1.2, along: -9.5 }; GOV.rp = (GOV.teeth * RACK.pitch) / M.TAU; GOV.r = GOV.rp + 0.6;
  const GOV_N = RACK.root + GOV.r + 0.1;
  const ROLL = { r: 2, along: 9, z: -31.75, len: 2.5 };             // 4 只导向滚轮，夹住导轨上下两面（靠楼梯一侧）
  const BODY = { x: 18, y0: -11.5, y1: 22, z0: -42, z1: -23 };      // 机身罩壳
  const FOOT = { x: 15, y0: 1, y1: 2.5, z1: 31 };                   // 脚踏板
  const SEAT = { y: 38, z: -28 };                                   // 转椅转轴（机身坐标）
  const HIP = [0, 13, -1], L_TH = 40, L_SH = 41, FOOT_H = 7.5;      // 人（座椅坐标）：髋、腿长；脚底正好落在脚踏板顶面
  const OBST = { x0: 112, x1: 126, h: 24, z0: -10, z1: 12, step: 4 };   // 演示用障碍物，放在第 5 级踏步上
  const X_HIT = OBST.x0 - FOOT.x - 0.8;                             // 脚踏板前缘的安全边碰到障碍时机身的位置
  const POST_Z = RAIL.z - RAIL.w / 2 - 0.8 - 1.5;                    // 立杆在导轨靠墙一侧
  const POSTS = [[-46.5, 0], ...[0, 2, 4, 6, 8].map((i) => [(i + 0.5) * RUN, (i + 1) * RISE])];   // [x, 落脚面高度]：地面 1 根 + 踏步 5 根
  const V_REAL = 0.12;                                              // m/s，示意（标准上限 0.15）

  /* ───────── 2. 运动模型 ───────── */
  const sm = M.smooth;
  const T = { sit: 0.10, belt: 0.18, go: 0.21, hit: 0.42, clear: 0.52, top: 0.74, off: 0.86 };
  const px = (u) => X_BOT + (X_HIT - X_BOT) * sm(T.go, T.hit - 0.005, u) + (X_TOP - X_HIT) * sm(T.clear + 0.01, T.top - 0.02, u) - (X_TOP - X_BOT) * sm(0.89, 0.985, u);
  const carr = (u) => [px(u), railY(px(u))];                        // 机身参考点（在导轨中心线上）
  const swivel = (u) => 90 * (sm(0.75, 0.80, u) - sm(0.862, 0.885, u));
  const personA = (u) => Math.min(sm(0.01, 0.05, u), 1 - sm(0.825, 0.855, u));
  const beltA = (u) => Math.min(sm(0.115, 0.15, u), 1 - sm(0.805, 0.82, u));
  const obstA = (u) => 1 - sm(0.47, 0.505, u);
  const moving = (u) => Math.abs(px(u + 0.002) - px(u - 0.002)) > 0.05;
  const pct = (u) => Math.round((100 * (px(u) - X_BOT)) / (X_TOP - X_BOT));

  /* ───────── 3. 形状 ───────── */
  const box = (x0, x1, y0, y1, z0, z1, o) => S.xf(S.box(x1 - x0, y1 - y0, z1 - z0, o), { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  const ell = (rx, ry, rz) => S.xf(S.sphere(1, { seg: 16, rings: 9 }), { scale: [rx, ry, rz] });
  const stairOutline = [[0, 0]];
  for (let i = 0; i < NSTEP; i++) { stairOutline.push([i * RUN, (i + 1) * RISE]); stairOutline.push([(i + 1) * RUN, (i + 1) * RISE]); }
  stairOutline.pop(); stairOutline.push([300, TOP_Y], [300, 0]);
  const s0 = RAIL.x0 / CO, s1 = RAIL.x1 / CO;                       // 导轨两端（沿导轨的坐标）
  const rackOutline = (() => {
    const p = [[s0 + 4, RAIL.h / 2]]; let s = s0 + 4;
    while (s + RACK.pitch <= s1 - 4) { p.push([s + 0.3, RACK.root], [s + 0.9, RACK.tip], [s + 1.6, RACK.tip], [s + 2.2, RACK.root]); s += RACK.pitch; }
    p.push([s, RACK.root], [s, RAIL.h / 2]); return p.reverse();
  })();
  const pinC = n2(PIN_N), govC = [d2(GOV.along)[0] + n2(GOV_N)[0], d2(GOV.along)[1] + n2(GOV_N)[1]];
  const rollC = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => [d2(a * ROLL.along)[0] + n2(b * (RAIL.h / 2 + ROLL.r))[0], d2(a * ROLL.along)[1] + n2(b * (RAIL.h / 2 + ROLL.r))[1]]);
  const gearZ = (RACK.z0 + RACK.z1) / 2;
  const MOT_Z = -27.2;
  const sgC = [d2(-14.5)[0] + n2(RAIL.h / 2 + 2.6)[0], d2(-14.5)[1] + n2(RAIL.h / 2 + 2.6)[1]];   // 安全钳楔块

  /* ───────── 4. 部件 ───────── */
  const inC = { role: 'inside', in: 'cover', parent: 'chassis' };
  const P_ = (id, o, ...extra) => Object.assign({ id }, ...extra, o);
  const person = { parent: 'seat', group: 'person', dim: false, hatch: false }, legs = { glass: true };   // 透视时腿变半透明，不挡驱动箱
  const armPath = (sd) => S.curve([[sd * 19, HIP[1] + 47, HIP[2]], [sd * 22, HIP[1] + 30, HIP[2] + 1], [sd * 23.5, 33, 3], [sd * 23.5, 33, 19]], 5);
  const parts = [
    P_('floor', { role: 'ground', mesh: S.box(370, 1, 104), at: [105, -0.5, -1], color: C.floor, hatch: false, pick: false, dim: false, name: '地面' }),
    P_('wall', { role: 'ground', mesh: S.prism([[-90, 0], [300, 0], [300, TOP_Y + 170], [TOP_X, TOP_Y + 170], [0, RISE + 170], [-90, RISE + 170]], 3), at: [0, 0, Z0 - 1.5], color: C.wall, hatch: false, pick: false, dim: false, name: '墙' }),
    P_('stairs', { role: 'ground', mesh: S.prism(stairOutline, Z1 - Z0), at: [0, 0, (Z0 + Z1) / 2], color: C.stair, dim: false, pick: false, name: '楼梯' }),
    P_('obstacle', { mesh: box(OBST.x0, OBST.x1, 0, OBST.h, OBST.z0, OBST.z1), at: [0, (OBST.step + 1) * RISE, 0], color: C.box, dim: false, label: '楼梯上的杂物', anchor: [(OBST.x0 + OBST.x1) / 2, OBST.h, 0],
      note: '演示用：一只落在楼梯上的箱子。现实里常见的是鞋、玩具、宠物。' }),

    // 导轨固定在踏步上（不用动墙）
    // 立杆：整台设备的承重件。底板用锚栓固定在踏步上，上端用侧夹板夹住导轨靠墙的一面（滚轮走另一面，互不干涉）
    P_('posts', { mesh: S.merge(...POSTS.flatMap(([x, y0]) => [box(x - 1.5, x + 1.5, y0 + 0.8, railY(x) + 1, POST_Z - 1.5, POST_Z + 1.5), box(x - 5, x + 5, y0, y0 + 0.8, POST_Z - 4, POST_Z + 4)])),
      color: C.steel, group: 'support', label: '立杆（导轨支脚）', anchor: [POSTS[2][0], POSTS[2][1] + 14, POST_Z + 1.5],
      note: '支撑导轨、机身和人全部重量的核心件，隔一两级踏步立一根。施工要点：每根都要垂直，高度逐根调到让导轨成一条直线、坡度和楼梯一致；位置要让开踏步边缘和墙脚的管线。（常见做法，具体以厂家安装手册为准）' }),
    P_('anchors', { mesh: S.merge(...POSTS.flatMap(([x, y0]) => [[-3.6, -2.8], [-3.6, 2.8], [3.6, -2.8], [3.6, 2.8]].map(([dx, dz]) => S.merge(S.xf(S.cyl(0.9, 0.7, { seg: 8 }), { at: [x + dx, y0 + 1.15, POST_Z + dz] }), S.xf(S.cyl(0.4, 6, { seg: 6 }), { at: [x + dx, y0 - 2.2, POST_Z + dz] }))))),
      color: C.gear, group: 'support', label: '锚栓', anchor: [POSTS[2][0] + 3.6, POSTS[2][1] + 1.5, POST_Z + 2.8],
      note: '安装时最大的难点：把底板牢牢固定在踏步上。混凝土踏步打膨胀螺栓或化学锚栓，要避开钢筋和预埋水电管；木楼梯要拧进龙骨或先加固；石材、瓷砖面层容易崩裂，要先开孔再受力；空心或松动的踏步不能直接装。装完要逐颗复紧，并做满载试运行。（常见做法，具体以厂家安装手册和现场勘测为准）' }),
    P_('clamps', { mesh: S.merge(...POSTS.map(([x]) => S.xf(S.xf(S.box(7, RAIL.h, 0.8), { rot: [0, 0, DEG] }), { at: [x, railY(x), RAIL.z - RAIL.w / 2 - 0.4] }))), color: C.slate, group: 'support', name: '导轨夹板',
      note: '把导轨夹在立杆上。逐个调平后拧紧，导轨接缝处要平顺，机身经过时才不会“咯噔”。' }),
    P_('rail', { mesh: S.xf(S.box(s1 - s0, RAIL.h, RAIL.w), { at: [(s0 + s1) / 2, 0, 0] }), at: [0, railY(0), RAIL.z], rot: [0, 0, DEG], color: C.rail, label: '导轨', anchor: [150, RAIL.h / 2, 3],
      note: '铝合金导轨用支脚固定在踏步上，不用在墙上打承重孔。直楼梯用直轨；有转弯的楼梯要量尺定做弯轨。Stannah 600 的导轨倾角最大 52°。' }),
    P_('rack', { mesh: S.prism(rackOutline, RACK.z1 - RACK.z0), at: [0, railY(0), gearZ], rot: [0, 0, DEG], color: C.rack, hatch: false, label: '齿条', anchor: [110, RACK.tip, 0],
      note: '一排齿固定在导轨上。机身里的小齿轮咬着它一齿一齿往上“爬”——不靠摩擦，所以不会打滑往下溜。' }),

    // 机身：底板是根，跟着导轨走
    P_('chassis', { mesh: S.merge(box(-BODY.x + 1, BODY.x - 1, BODY.y0 + 1, BODY.y1 - 1, BODY.z0, BODY.z0 + 0.8),
      box(pinC[0] - 3, pinC[0] + 3, pinC[1] + 6, pinC[1] + 8, BODY.z0 + 0.8, MOT_Z - 2.2)),
      at: [X_BOT, railY(X_BOT), 0], color: C.steel, pick: false, name: '机身底板' }),
    P_('cover', { role: 'shell', parent: 'chassis', mesh: box(-BODY.x, BODY.x, BODY.y0, BODY.y1, BODY.z0, BODY.z1, { sub: 2 }), color: C.cover, label: '机身（驱动箱）', anchor: [BODY.x, 10, BODY.z1],
      note: '电机、减速箱、电池、主控板和两套机械保险都装在这只箱子里。点“透视”或“一键爆炸”看里面（内部布局是示意）。' }),
    P_('rollers', { mesh: S.merge(...rollC.map(([x, y]) => S.xf(S.cyl(ROLL.r, ROLL.len, { axis: 'z', seg: 14 }), { at: [x, y, ROLL.z] })),
      box(-14, 14, -10, 14.5, ROLL.z + ROLL.len / 2, ROLL.z + ROLL.len / 2 + 0.6)), color: C.slate, name: '导向滚轮', note: '四只滚轮上下夹住导轨，机身只能沿导轨走，不会晃、不会脱轨。' }, inC),
    P_('pinion', { mesh: S.gear(PIN.teeth, PIN.r, RACK.z1 - RACK.z0, { tooth: PIN.tooth }), at: [pinC[0], pinC[1], gearZ], color: C.gear, group: 'drive', label: '驱动小齿轮', anchor: [0, PIN.r, 0],
      note: '电机经减速箱带动它，它咬着齿条把机身推上去。' }, inC),
    P_('shaft', { mesh: S.cyl(0.8, 7.5, { axis: 'z', seg: 10 }), at: [pinC[0], pinC[1], (gearZ + MOT_Z) / 2], color: C.slate, pick: false, name: '输出轴' }, inC),
    P_('gearbox', { mesh: S.box(9, 13, 4.4), at: [pinC[0], pinC[1] + 2, MOT_Z], color: C.steel, group: 'drive', name: '减速箱', note: '蜗轮蜗杆减速：把电机的高转速变成大力、慢速；蜗杆本身还有自锁作用。（示意）' }, inC),
    P_('motor', { mesh: S.merge(S.cyl(3, 13, { axis: 'x', seg: 18 }), ...[-3, 0, 3].map((x) => S.xf(S.cyl(3.2, 0.5, { axis: 'x', seg: 18 }), { at: [x, 0, 0] }))), at: [pinC[0] + 11, pinC[1] + 1, MOT_Z], color: C.slate, group: 'drive',
      label: '电机 + 减速箱', anchor: [0, 3, 0], note: '图中用蓄电池为电机供电。实际停电时的可用范围取决于电池状态和设备说明。' }, inC),
    P_('brake', { mesh: S.merge(S.cyl(3.4, 1.6, { axis: 'x', seg: 18 }), S.xf(S.cyl(1.2, 1, { axis: 'x', seg: 10 }), { at: [1.2, 0, 0] })), at: [pinC[0] + 18.4, pinC[1] + 1, MOT_Z], color: C.gear, glow: 'active',
      label: '电磁制动器', anchor: [0, 3.4, 0], note: '第一道刹车：通电松开、断电抱死。松开开关、安全边被碰、断电，电机一停它就抱住电机轴。（行业通用，示意）' }, inC),
    P_('battery', { mesh: S.merge(box(-16, -9, 16, 21, -41.2, -30), box(-8, -1, 16, 21, -41.2, -30), box(-14, -12, 21, 21.6, -36, -34), box(-6, -4, 21, 21.6, -36, -34)), color: C.batt, label: '蓄电池',
      anchor: [-8.5, 21, -33], note: '两节电池串成 24 V，停在充电点时自动充电。停电时靠它照常运行。' }, inC),
    P_('board', { mesh: S.merge(box(3, 16, 13, 21, -40.6, -40), box(6, 10, 15, 19, -40, -39)), color: C.signal, glow: 'active', label: '主控板', anchor: [9.5, 21, -40.3],
      note: '所有安全开关串在一起：座椅感应、安全带、转椅锁、安全边、钥匙——任何一个不满足，它都不给电机通电。' }, inC),
    P_('govGear', { mesh: S.gear(GOV.teeth, GOV.r, RACK.z1 - RACK.z0, { tooth: GOV.tooth }), at: [govC[0], govC[1], gearZ], color: C.gear, group: 'gov', name: '限速器齿轮' }, inC),
    P_('governor', { parent: 'govGear', role: 'inside', in: 'cover', mesh: S.merge(S.cyl(3.2, 1.6, { axis: 'z', seg: 18 }), ...[0, 180].map((a) => S.xf(S.box(1.6, 1.3, 1.8), { at: [2.1 * Math.cos(a * M.D2R), 2.1 * Math.sin(a * M.D2R), 0], rot: [0, 0, a] }))),
      at: [0, 0, RACK.z0 - 1.5 - gearZ], color: C.slate, group: 'gov', label: '限速器', anchor: [0, 3.2, 0],
      note: '第二道保险的“眼睛”：一只独立的小齿轮跟着齿条转，带动离心块。下行速度一旦超过设定值，离心块甩开，触发安全钳。纯机械，不靠电。（示意）' }),
    P_('safetyGear', { mesh: S.xf(S.merge(S.box(5, 2.6, RAIL.w + 1), S.xf(S.box(2, 1.2, RAIL.w + 1), { at: [-2.5, -1.6, 0] })), { rot: [0, 0, DEG] }), at: [sgC[0], sgC[1], RAIL.z], color: C.gear, glow: 'active', group: 'gov',
      label: '安全钳', anchor: [0, 1.3, 0], note: '第二道保险的“手”：被限速器触发后，楔块夹死导轨，把机身停在原地。装置形状及触发过程为示意。' }, inC),
    P_('key', { parent: 'chassis', mesh: S.merge(S.cyl(1.4, 1.2, { axis: 'z', seg: 14 }), S.xf(S.box(0.5, 2.2, 1.6), { at: [0, 0, 1.2] })), at: [11, 16, BODY.z1 + 0.6], color: C.signal, label: '钥匙开关', anchor: [0, 1.4, 0.6],
      note: '钥匙要插到底才能用；拔掉钥匙，孩子或别人就开不动它。' }),

    // 脚踏板 + 安全边
    P_('footrest', { parent: 'chassis', mesh: box(-FOOT.x, FOOT.x, FOOT.y0, FOOT.y1, BODY.z1, FOOT.z1), color: C.cover, glass: true, label: '脚踏板', anchor: [0, FOOT.y1, FOOT.z1],
      note: '防滑踏板。不用时和座椅、扶手一起折起来，给走楼梯的人让路。' }),
    P_('edges', { parent: 'footrest', mesh: S.merge(box(FOOT.x, FOOT.x + 0.8, FOOT.y0 - 1.6, FOOT.y1, BODY.z1, FOOT.z1), box(-FOOT.x - 0.8, -FOOT.x, FOOT.y0 - 1.6, FOOT.y1, BODY.z1, FOOT.z1),
      box(-FOOT.x, FOOT.x, FOOT.y0 - 1.6, FOOT.y0, FOOT.z1 - 0.8, FOOT.z1), box(BODY.x, BODY.x + 0.6, BODY.y0, BODY.y0 + 12, BODY.z0 + 2, BODY.z1), box(-BODY.x - 0.6, -BODY.x, BODY.y0, BODY.y0 + 12, BODY.z0 + 2, BODY.z1)),
      color: C.signal, glow: 'active', label: '安全边', anchor: [FOOT.x + 0.8, FOOT.y0, 10],
      note: '脚踏板四周和机身两侧一圈会动的边条。碰到任何东西被压进去，就切断电机、停车；把东西拿开才能继续往那个方向走。' }),

    // 座椅（会转）
    P_('post', { parent: 'chassis', mesh: S.cyl(3, SEAT.y - BODY.y1, { seg: 14 }), at: [0, (SEAT.y + BODY.y1) / 2, SEAT.z], color: C.steel, pick: false, name: '座椅立柱' }),
    P_('seat', { parent: 'chassis', role: 'shell', mesh: box(-21, 21, 0, 6, -14, 20, { sub: 2 }), at: [0, SEAT.y, SEAT.z], color: C.seat, label: '转椅', anchor: [21, 3, 10],
      note: '到了楼上，座椅朝平台方向转 90° 并锁住：你背对楼梯、脚踩平台下车，椅背正好挡在楼梯口。手动转椅只能朝平台方向转；座椅没回到行驶位并锁好，机器不走。' }),
    P_('seatSensor', { parent: 'seat', role: 'inside', in: 'seat', mesh: box(-12, 12, 2, 3.4, -6, 12), color: C.signal, glow: 'active', label: '座椅感应', anchor: [12, 3, 3],
      note: '坐垫里的压力感应。人没坐稳，按扶手开关它不走（用遥控器召唤空椅不受这个限制）。' }),
    P_('back', { parent: 'seat', mesh: S.merge(box(-20, 20, 6, 54, -17, -13, { sub: 2 }), box(-3, 3, 0, 8, -16, -13)), color: C.seat, name: '靠背' }),
    P_('arms', { parent: 'seat', mesh: S.merge(...[-1, 1].flatMap((sd) => [box(sd * 23.5 - 2, sd * 23.5 + 2, 27, 30, -15, 19), box(sd * 23.5 - 1.2, sd * 23.5 + 1.2, 3, 27, -15, -11)])), color: C.seat, name: '扶手',
      note: '下楼一侧的扶手没放下来，机器也不走（手册的故障表里有这一项）。' }),
    P_('toggle', { parent: 'seat', mesh: S.merge(S.cyl(0.7, 3.5, { seg: 8 }), S.xf(S.sphere(1.1, { seg: 10 }), { at: [0, 2, 0] })), at: [23.5, 31.7, 17], color: C.signal, glow: 'active', label: '扶手开关', anchor: [0, 2.5, 0],
      note: '往要去的方向一直按住才走：先延时几秒让你准备好，再缓缓起步；手一松马上停。' }),
    P_('belt', { parent: 'seat', mesh: S.tube(S.curve([[-22.5, HIP[1] + 2, -11.5], [-14, HIP[1] + 8, HIP[2] + 7], [0, HIP[1] + 9.5, HIP[2] + 11.5], [14, HIP[1] + 8, HIP[2] + 7], [22.5, HIP[1] + 2, -11.5]], 5), 1.0, { seg: 6 }),
      color: C.belt, dim: false, label: '联锁安全带', anchor: [0, HIP[1] + 9.5, HIP[2] + 12.5], note: '单手就能扣上的腰带。选配“联锁”款：卡扣里有开关，不扣好机器不走。' }),
    P_('buckle', { parent: 'belt', mesh: box(19.5, 23, HIP[1], HIP[1] + 4, -12, -7), color: C.signal, glow: 'active', dim: false, name: '安全带卡扣开关' }),

    // 使用者（示意，坐姿；跟着座椅转）
    P_('torso', { mesh: S.xf(S.lathe([[0, -9], [13, -8], [16.5, 0], [15.5, 8], [14, 20], [16, 34], [17, 44], [15, 52], [6.5, 55], [0, 55.5]], { seg: 22 }), { scale: [1, 1, 0.62] }), at: HIP, color: C.cloth, label: '使用者（示意）', anchor: [0, 40, 10],
      note: '额定载重 160 kg，只坐一个人。上下车时最容易出事：一定等座椅锁定后再起身。' }, person),
    P_('head', { mesh: S.merge(S.xf(S.cyl(4.6, 6, { seg: 12 }), { at: [0, 57, 0] }), S.xf(ell(9, 11, 8.5), { at: [0, 69, 1] })), at: HIP, color: C.skin, name: '头' }, person),
    P_('thighs', { mesh: S.merge(...[-1, 1].map((sd) => S.xf(S.cyl(6.5, L_TH + 4, { axis: 'z', r2: 5.6, seg: 14 }), { at: [sd * 8.5, HIP[1], HIP[2] + L_TH / 2] }))), color: C.cloth, name: '大腿' }, person, legs),
    P_('shanks', { mesh: S.merge(...[-1, 1].map((sd) => S.xf(S.cyl(3.8, L_SH, { r2: 5.2, seg: 12 }), { at: [sd * 8.5, HIP[1] - L_SH / 2, HIP[2] + L_TH] }))), color: C.skin, name: '小腿' }, person, legs),
    P_('feet', { mesh: S.merge(...[-1, 1].map((sd) => box(sd * 8.5 - 4.5, sd * 8.5 + 4.5, HIP[1] - L_SH - FOOT_H, HIP[1] - L_SH - 1.5, HIP[2] + L_TH - 6, HIP[2] + L_TH + 18))), color: C.slate, name: '脚' }, person, legs),
    P_('armsP', { mesh: S.merge(...[-1, 1].map((sd) => S.tube(armPath(sd), 3, { seg: 8 }))), color: C.skin, name: '手臂' }, person)
  ];

  /* ───────── 一键爆炸（E）：罩壳朝外拉开露出驱动；座椅整体往上，靠背、扶手再分开；脚踏板往前；导轨连同机身整体抬起，露出立杆、夹板和锚栓；人、楼梯不动 ───────── */
  const EXPLODE = {
    posts: [0, 14, 0], anchors: [0, 27, 0], clamps: [0, 31, 0], rail: [0, 46, 0], rack: [0, 58, 0], chassis: [0, 46, 0],
    cover: [0, 0, 58], key: [0, 0, 62], footrest: [0, -4, 36], edges: [0, -8, 14],
    motor: [10, 0, 26], brake: [20, 0, 26], gearbox: [0, 0, 16], shaft: [0, 0, 8], battery: [-14, 30, 14], board: [16, 34, 6],
    governor: [-16, 12, 0], safetyGear: [-18, -10, 12],
    post: [0, 16, 0], seat: [0, 44, 0], seatSensor: [0, -12, 0], back: [0, 18, -10], arms: [0, 10, 0], toggle: [8, 16, 0]
  };
  parts.forEach((p) => { if (EXPLODE[p.id]) p.explode = EXPLODE[p.id]; });

  /* ───────── 5. 零件清单（Truth first） ───────── */
  const tipDown = n2(-(PIN.r));                                     // 小齿轮最低的齿尖（朝导轨）
  const MANIFEST = {
    wall: { on: 'floor' }, stairs: { on: 'floor' }, obstacle: { on: 'stairs' },
    posts: { on: ['stairs', 'floor'] }, anchors: { on: 'posts' }, clamps: { on: 'posts' }, rail: { on: 'clamps' }, rack: { on: 'rail' },
    // 机身始终贴着导轨：参考点正上方就是导轨顶面（RAIL.h / 2，和导轨网格同一组常数）
    chassis: { on: 'rollers', drive: { by: 'rail', at: [n2(RAIL.h / 2)[0], n2(RAIL.h / 2)[1], RAIL.z + 2], tol: 0.3 } },
    cover: { on: 'chassis' }, rollers: { on: 'rail' }, pinion: { on: 'rack' },
    // 输出轴轴心往导轨方向一个齿顶半径，正好落在齿条齿根面上（间隙 0.1）
    shaft: { on: 'gearbox', drive: { by: 'rack', at: [tipDown[0], tipDown[1], gearZ - (gearZ + MOT_Z) / 2], tol: 0.4 } },
    gearbox: { on: 'chassis' }, motor: { on: 'gearbox' }, brake: { on: 'motor' }, battery: { on: 'chassis' }, board: { on: 'chassis' },
    govGear: { on: 'rack' }, governor: { on: 'govGear' }, safetyGear: { on: 'rail' }, key: { on: 'cover' },
    footrest: { on: 'cover' }, edges: { on: 'footrest' }, post: { on: 'cover' }, seat: { on: 'post' }, seatSensor: { on: 'seat' },
    back: { on: 'seat' }, arms: { on: 'seat' }, toggle: { on: 'arms' }, belt: { on: 'arms' }, buckle: { on: 'belt' },
    torso: { on: 'seat' }, head: { on: 'torso' }, thighs: { on: 'seat' }, shanks: { on: 'thighs' }, feet: { on: 'shanks' }, armsP: { on: 'torso' }
  };

  /* ───────── 6. 粒子流（机身坐标，跟着机身走） ───────── */
  const flows = [
    { id: 'sig', role: 'part', parent: 'chassis', from: 'post', to: 'board', tol: 1, color: C.signal, count: 12, speed: 2, size: 0.7,
      path: [[0, SEAT.y - 1, SEAT.z], [0, BODY.y1 - 1, SEAT.z], [6, 19, -36], [9.5, 17, -39.8]] },
    { id: 'pwr', role: 'inside', in: 'cover', parent: 'chassis', from: 'battery', to: 'motor', tol: 1, color: '#ffd166', count: 10, speed: 2, size: 0.7,
      path: [[-4.5, 16.5, -31], [-1, 15, -28], [pinC[0] + 9, pinC[1] + 3.5, MOT_Z]] }
  ];

  /* ───────── 7. 步骤 + 按钮 ───────── */
  const at = (u, dy = 45, dz = -5) => [carr(u)[0], carr(u)[1] + dy, dz];
  const steps = [
    { name: '坐下', from: 0, to: T.sit, color: C.skin, active: ['seatSensor', 'key', 'person'], flows: ['sig'], view: { yaw: -28, pitch: 12, zoom: 2.3, focus: at(0.05) },
      text: '钥匙插到底，放下座椅、扶手和脚踏板，坐稳。坐垫里的感应片确认“有人坐好了”——没坐稳，扶手开关按了也不走。' },
    { name: '扣安全带', from: T.sit, to: T.belt, color: C.signal, active: ['belt', 'buckle', 'board'], flows: ['sig'], view: { yaw: -28, pitch: 12, zoom: 2.6, focus: at(0.14, 55) },
      text: '单手把腰带拉过来扣上。选配的联锁安全带，卡扣里有一只开关：不扣好，主控板不给电机通电。' },
    { name: '按住开关上行', from: T.belt, to: T.hit, color: C.gear, active: ['toggle', 'drive', 'rack'], flows: ['pwr'], view: { yaw: -30, pitch: 14, zoom: 1.7, focus: [50, 80, -5] },
      text: '朝上楼方向一直按住扶手开关：延时几秒后缓缓起步。小齿轮咬着齿条往上爬，图中速度为模拟值。手一松，电磁制动器立刻抱死。' },
    { name: '碰到杂物：自动停', from: T.hit, to: T.clear, color: '#ff3b3b', active: ['edges', 'brake', 'obstacle'], view: { yaw: -42, pitch: 16, zoom: 2.4, focus: [X_HIT + 14, railY(X_HIT) + 8, 4] },
      text: '脚踏板前缘的安全边碰到楼梯上的箱子，被压进去的一瞬间切断电机、抱住制动器。把东西拿开，才能继续往上走。' },
    { name: '继续上行到顶', from: T.clear, to: T.top, color: C.gear, active: ['drive', 'gov', 'rack'], flows: ['pwr'], view: { yaw: -30, pitch: 14, zoom: 1.7, focus: [150, 150, -5] },
      text: '障碍清除后继续上行。一路上限速器的小齿轮都跟着转：万一传动失效、速度失控，离心块甩开，安全钳夹死导轨——这套保险纯机械，不靠电。' },
    { name: '转椅 · 下车', from: T.top, to: T.off, color: C.seat, active: ['seat', 'back', 'person'], view: { yaw: -50, pitch: 20, zoom: 2.0, focus: [X_TOP + 14, TOP_Y + 55, -5] },
      text: '到顶后，把座椅朝平台方向转 90° 并锁住：脚直接踩到平台，椅背挡在楼梯口。等座椅锁定、再解开安全带起身。' },
    { name: '遥控送回楼下', from: T.off, to: 1, color: C.steel, active: ['support', 'battery', 'rail'], view: { yaw: -30, pitch: 14, zoom: 1.45, focus: [85, 95, 0] },
      text: '座椅转回行驶位，用墙上的遥控器把空椅送回楼下（楼上楼下各一只，两个人共用也方便）。到停靠点自动充电，停电时的可用范围取决于电池状态。整套设备的重量都压在立杆和锚栓上——这是安装时最要紧的地方。' }
  ];
  const buttons = [
    { id: 'sit', label: '坐下', steps: [1] },
    { id: 'belt', label: '扣安全带', steps: [2], hint: '先坐稳：座椅感应没有信号' },
    { id: 'up', label: '按住上行', steps: [3], hint: '走不了：安全带没扣好（联锁）' },
    { id: 'clear', label: '拿开杂物 · 继续', steps: [4, 5], hint: '还没出发：先按「按住上行」' },
    { id: 'off', label: '转椅下车', steps: [6], hint: '还没到顶，不能转椅' },
    { id: 'send', label: '遥控送回', steps: [7], hint: '人还在椅子上：先「转椅下车」' }
  ];

  return {
    manifest: MANIFEST,
    title: '楼梯升降椅：沿着导轨上下楼',
    subtitle: '以附件引用的 Stannah 600 + Starla 为参考 · 演示导轨驱动、遇阻停车和到站转椅',
    view: { yaw: -30, pitch: 14, zoom: 1.45, focus: [85, 95, 0] },
    xray: true, cycle: 30, labels: 'step',
    mode: 'buttons', buttons, order: 'strict',
    intro: '按下面的按钮，体验一次上楼。试试跳过“扣安全带”直接按“按住上行”——它不会走。',
    hint: '拖动旋转 · 点部件看说明 · X 透视 · E 一键爆炸 · M 切换自动循环',
    closeups: [
      { name: 'drive', focus: [carr(0.3)[0] - 4, carr(0.3)[1] + 4, -30], step: 3, at: 0.5, zoom: 5, yaw: -8, pitch: 6, xr: 1 },
      { name: 'governor', focus: [carr(0.6)[0] - 10, carr(0.6)[1], -34], step: 5, at: 0.36, zoom: 6, yaw: -10, pitch: 4, xr: 1 },
      { name: 'obstacle', focus: [X_HIT + 16, railY(X_HIT) + 4, 6], step: 4, at: 0.3, zoom: 4, yaw: -60, pitch: 10 },
      { name: 'seat', focus: at(0.14, 52), step: 2, at: 0.8, zoom: 3.5, yaw: -20, pitch: 14 },
      { name: 'top', focus: [X_TOP + 20, TOP_Y + 30, 0], step: 6, at: 0.6, zoom: 2.6, yaw: -65, pitch: 18 },
      { name: 'post', focus: [POSTS[2][0], POSTS[2][1] + 14, POST_Z], step: 7, at: 0.9, zoom: 5, yaw: -35, pitch: 18 },
      { name: 'post-back', focus: [POSTS[4][0], POSTS[4][1] + 14, POST_Z], step: 7, at: 0.9, zoom: 4, yaw: 150, pitch: 20 }
    ],
    parts, flows, steps,
    animate(u, api) {
      const x = px(u), sdist = (x - X_BOT) / CO;
      api.set('chassis', { pos: [x - X_BOT, (x - X_BOT) * TAN, 0] });
      api.set('pinion', { rot: [0, 0, -(sdist / PIN.rp) / M.D2R] });
      api.set('govGear', { rot: [0, 0, -(sdist / GOV.rp) / M.D2R] });
      api.set('seat', { rot: [0, swivel(u), 0] });
      const pa = personA(u), ba = Math.min(pa, beltA(u));
      for (const id of ['torso', 'head', 'thighs', 'shanks', 'feet', 'armsP']) api.set(id, { opacity: pa, visible: pa > 0.01 });
      api.set('belt', { opacity: ba, visible: ba > 0.01 }); api.set('buckle', { opacity: ba, visible: ba > 0.01 });
      const oa = obstA(u); api.set('obstacle', { opacity: oa, visible: oa > 0.01 });
      const hit = u > T.hit - 0.004 && u < 0.5;
      api.set('edges', { scale: hit ? [1.04, 1.3, 1] : 1 });
      api.flow('pwr', moving(u) ? 1 : 0);
    },
    readout(u) {
      const mv = moving(u), sw = swivel(u), hit = u > T.hit - 0.004 && u < 0.5;
      return `位置 ${pct(u)}% · ${mv ? `运行 ${V_REAL} m/s` : '停'} · 座椅感应 ${personA(u) > 0.5 ? '✓' : '✗'} · 安全带 ${beltA(u) > 0.5 && personA(u) > 0.5 ? '✓' : '✗'} · 安全边 ${hit ? '触发' : '正常'} · 座椅 ${sw > 89 ? '已转向平台' : sw > 1 ? '转动中' : '行驶位'}`;
    },
    caption: '附件以 Stannah 600 + Starla 为参考。驱动箱内部、锚固方式、速度及联锁时序均为模拟示意。实际型号的功能与安装条件应由供应商和专业安装人员确认。'
  };
};
