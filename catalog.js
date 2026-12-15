export const products=[
  {
    "id": "care-bed",
    "name": "护理床",
    "en": "NURSING BED",
    "tag": "卧室 · 日常照护",
    "line": "从床板到推杆，看懂一张床的动作。",
    "audience": "给准备了解电动护理床的家庭与照护者。",
    "boundary": "人物、尺寸与动作顺序都是模型设定，不作护理操作或医疗指导。",
    "posterStep": 2,
    "points": [
      {
        "title": "动作如何传递",
        "text": "核对真实型号的调节范围、负载和断电操作说明。图中推杆仅示意。",
        "part": "backAct",
        "step": 4
      },
      {
        "title": "手控是否好理解",
        "text": "试用按键、线缆位置和误触防护；不能由动画推断安全性。",
        "part": "pendant",
        "step": 2
      },
      {
        "title": "护栏与清洁细节",
        "text": "看护栏间隙、拆洗方式与材质资料，结合使用者评估。",
        "part": "railFL",
        "step": 4
      }
    ],
    "cautions": "护栏、倾斜体位、刹车和上下床均需依据具体产品说明及专业评估；勿照动画操作真实设备。",
    "assumptions": [
      "人形为视觉占位，不是生物力学模型。",
      "床高、角度、电压、速度与几何接触是示意算例。",
      "七按钮顺序和动画加速不是护理流程。"
    ],
    "sources": [
      {
        "title": "用户提供的护理床 HTML",
        "kind": "原始模型附件",
        "version": "2026-10-27 底稿",
        "date": "2026-10-27",
        "url": null,
        "scope": "未指定真实品牌型号",
        "clause": "模型与部件 ID；不是标准条款",
        "status": "原件已保存；实物结构未核验"
      },
      {
        "title": "两家厂商护理床型号规格页线索",
        "kind": "厂商规格，不是标准或认证",
        "version": "型号与版本未提供",
        "date": "未提供",
        "url": null,
        "scope": "需逐一对应厂商型号，不外推全部护理床",
        "clause": "具体规格与原链接待补",
        "status": "待核；不作为模型安全性能依据"
      }
    ],
    "path": "/care-bed.html",
    "seo": {
      "title": "护理床交互图解：从床板到推杆，看懂一张床的动作。 · AgingBuy",
      "description": "从床板到推杆，看懂一张床的动作。给准备了解电动护理床的家庭与照护者。图解支持旋转和查看部件，可按步骤了解工作原理，并查阅相关资料来源。重点包括动作如何传递、手控是否好理解、护栏与清洁细节。",
      "canonical": "https://www.agingbuy.com/care-bed.html"
    },
    "stepNames": [
      "踩刹车",
      "升床",
      "屈膝",
      "抬背",
      "放平",
      "头低脚高",
      "降床"
    ]
  },
  {
    "id": "smart-toilet",
    "name": "智能马桶",
    "en": "SMART TOILET",
    "tag": "卫浴 · 清洗与日常",
    "line": "从开盖到冲水，沿着水路看一次日常。",
    "audience": "给比较清洗、加热与日常维护功能的家庭。",
    "boundary": "水温、清洗量和保护逻辑都是动画算例，不代表某款产品的认证性能。",
    "posterStep": 3,
    "points": [
      {
        "title": "水路与维护",
        "text": "核对进水条件、喷嘴自洁及可维护部件，按具体型号说明确认。",
        "part": "nozzle",
        "step": 3
      },
      {
        "title": "加热与温控",
        "text": "查产品的温控、防烫及电气安全资料。橙色仅表示模型中的加热。",
        "part": "heater",
        "step": 4
      },
      {
        "title": "座圈与操作",
        "text": "试坐、试用操作界面，核对坐感应与断电时的使用方式。",
        "part": "seat",
        "step": 1
      }
    ],
    "cautions": "有感温、行动或认知限制的使用者需另行评估；模型不提供防烫保证，也不替代真实产品说明。",
    "assumptions": [
      "典型 38°C 是模型目标温度，非通用建议值。",
      "流量、温度、用水量和时间来自动画公式，未作实物测量。",
      "坐感应、暖风与自动合盖是简化过程。"
    ],
    "sources": [
      {
        "title": "GB/T 34549—2024 卫生洁具 智能坐便器",
        "kind": "推荐性国家标准 · 官方题录",
        "version": "GB/T 34549-2024",
        "date": "发布 2024-04-25；实施 2024-11-01",
        "url": "https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=2CF1FE7373EBF824A4D011200FD7747C",
        "scope": "智能坐便器；未指定产品合格型号",
        "clause": "仅题录核验；具体条文与试验结果未核",
        "status": "官方题录显示现行；不等于本模型通过标准"
      },
      {
        "title": "GB/T 34549—2017 的旧资料线索",
        "kind": "二手转引／历史版本",
        "version": "2017 版；已被 2024 版替代",
        "date": "官方解读 2024-11-01",
        "url": "https://zlzx.zjamr.zj.gov.cn/news/331000156/11660.html",
        "scope": "旧稿引用的温度等参数，不直接用于当前产品判断",
        "clause": "原二手文章链接未提供；参数条款待核",
        "status": "官方解读确认旧版废止；旧参数不作为现行条款展示"
      }
    ],
    "path": "/figures/smart-toilet.html",
    "seo": {
      "title": "智能马桶交互图解：从开盖到冲水，沿着水路看一次日常。 · AgingBuy",
      "description": "从开盖到冲水，沿着水路看一次日常。给比较清洗、加热与日常维护功能的家庭。图解支持旋转和查看部件，可按步骤了解工作原理，并查阅相关资料来源。重点包括水路与维护、加热与温控、座圈与操作。",
      "canonical": "https://www.agingbuy.com/figures/smart-toilet.html"
    },
    "stepNames": [
      "靠近 · 开盖 · 座圈加热",
      "坐下 · 除臭",
      "喷嘴自洁 · 即热",
      "温水清洗",
      "暖风烘干",
      "起身 · 冲水 · 合盖"
    ]
  },
  {
    "id": "smoke-alarm",
    "name": "烟雾报警器",
    "en": "SMOKE ALARM",
    "tag": "居家 · 报警与维护",
    "line": "烟进入，光散射，信号如何变成提示。",
    "audience": "给希望理解光电烟感原理与维护入口的家庭。",
    "boundary": "阈值、光路和声光状态只是教学示意，不证明探测或报警效果。",
    "posterStep": 2,
    "points": [
      {
        "title": "看懂光室",
        "text": "位置与气流会影响真实使用，安装应依据型号说明与适用规范。",
        "part": "maze",
        "step": 3
      },
      {
        "title": "电池与自检",
        "text": "查清供电、寿命、测试方式和更换提示；勿用动画替代测试。",
        "part": "battery",
        "step": 6
      },
      {
        "title": "辨认报警状态",
        "text": "核对真实设备的火警、故障和消音说明，不把示意灯光当作判据。",
        "part": "ledR",
        "step": 5
      }
    ],
    "cautions": "真实火警应按应急程序处置，勿依赖本演示判断危险；本页不发出实际警报，不提供安装或维修指导。",
    "assumptions": [
      "示意阈值、烟密度和散射光不是校准量。",
      "时间已加速；红色仅用于模型的报警状态。",
      "简化内部布局不对应已认证的实物。"
    ],
    "sources": [
      {
        "title": "GB 20517 正式版本核验入口",
        "kind": "强制性国家标准线索 · 待核",
        "version": "旧稿仅写 GB 20517 征求意见稿，未提供稿号",
        "date": "稿件日期未提供；查询 2026-10-28",
        "url": "https://openstd.samr.gov.cn/",
        "scope": "独立式感烟火灾探测报警器；无具体型号",
        "clause": "正式版本、适用条款与原文尚待核实",
        "status": "不得将征求意见稿当现行标准；草案数值未用于产品结论"
      },
      {
        "title": "用户烟雾报警器 HTML",
        "kind": "教学模型附件",
        "version": "2026-10-23 导入",
        "date": "2026-10-23",
        "url": null,
        "scope": "概念模型",
        "clause": "部件、光路和动画状态",
        "status": "源码可读；未获实物检测报告"
      }
    ],
    "path": "/figures/smoke-alarm.html",
    "seo": {
      "title": "烟雾报警器交互图解：烟进入，光散射，信号如何变成提示。 · AgingBuy",
      "description": "烟进入，光散射，信号如何变成提示。给希望理解光电烟感原理与维护入口的家庭。图解支持旋转和查看部件，可按步骤了解工作原理，并查阅相关资料来源。重点包括看懂光室、电池与自检、辨认报警状态。",
      "canonical": "https://www.agingbuy.com/figures/smoke-alarm.html"
    },
    "stepNames": [
      "待机",
      "烟往上走",
      "光被烟散射",
      "判定火警",
      "报警",
      "自检与电池"
    ]
  },
  {
    "id": "accessible-shower",
    "name": "无障碍淋浴间",
    "en": "ACCESSIBLE SHOWER",
    "tag": "卫浴 · 空间与动作",
    "line": "从入口到淋浴，读懂空间与动作的关系。",
    "audience": "给规划居家卫浴改造的家庭与设计沟通者。",
    "boundary": "平面尺寸、约 1% 坡度及 38°C 都是示意假设，不是施工图、适配或转移操作指导。",
    "posterStep": 1,
    "points": [
      {
        "title": "入口与回转",
        "text": "按实际使用者、辅具和现场尺寸评估通行与回转空间。",
        "part": "circle",
        "step": 2
      },
      {
        "title": "浴凳与支撑",
        "text": "核对墙体、固定方式、额定承载和使用者能力，不能由模型推断。",
        "part": "seat",
        "step": 3
      },
      {
        "title": "冷热水与排水",
        "text": "温控、地面和排水需现场设计、施工与验收。",
        "part": "valve",
        "step": 4
      }
    ],
    "cautions": "抓杆、浴凳和转移路径需现场专业评估；紧急呼叫链路与防滑效果未测试。本页不保证可达、防摔或防烫。",
    "assumptions": [
      "约 1% 坡度为旧稿施工做法线索，原始来源待核。",
      "冷热水和典型 38°C 是混水动画假设。",
      "轮椅、人形、空间尺寸及转移路径不替代现场适配。"
    ],
    "sources": [
      {
        "title": "T/NMSP 46—2025 适老化住宅线索",
        "kind": "团体标准线索，不是国家强制标准",
        "version": "T/NMSP 46-2025（用户线索）",
        "date": "发布／实施日期与原文未提供",
        "url": null,
        "scope": "具体适用范围与条款待原文确认",
        "clause": "门宽、回转、淋浴区尺寸等引用待核",
        "status": "未取得原文；不据此声称达标"
      },
      {
        "title": "全国团体标准信息平台",
        "kind": "官方检索入口",
        "version": "检索于 2026-10-28",
        "date": "2026-10-28",
        "url": "https://www.ttbz.org.cn/",
        "scope": "用于后续核实团体标准登记",
        "clause": "本次未获得上述标准的原文链接",
        "status": "入口不是条款验证或产品认证"
      }
    ],
    "path": "/figures/accessible-shower.html",
    "seo": {
      "title": "无障碍淋浴间交互图解：从入口到淋浴，读懂空间与动作的关系。 · AgingBuy",
      "description": "从入口到淋浴，读懂空间与动作的关系。给规划居家卫浴改造的家庭与设计沟通者。图解支持旋转和查看部件，可按步骤了解工作原理，并查阅相关资料来源。重点包括入口与回转、浴凳与支撑、冷热水与排水。",
      "canonical": "https://www.agingbuy.com/figures/accessible-shower.html"
    },
    "stepNames": [
      "平进平出",
      "原地回转",
      "转移到浴凳",
      "恒温淋浴",
      "平地排水",
      "紧急呼叫"
    ]
  },
  {
    "id": "oxygen-concentrator",
    "name": "制氧机",
    "en": "OXYGEN CONCENTRATOR",
    "tag": "居家 · 呼吸照护",
    "line": "沿着气路，看空气如何经过分子筛、储气罐和流量计。",
    "audience": "给想了解家用分子筛制氧机工作原理的使用者和照护者。",
    "boundary": "图中的压力、流量、浓度与报警阈值来自附件的规格示例或模拟设定。设备选型、用氧流量及应急安排请与医护人员确认。",
    "posterStep": 2,
    "points": [
      {
        "title": "两座分子筛塔怎样交替",
        "text": "透视查看吸附出氧、均压和排氮时的气流，并辨认电磁阀与分子筛塔。",
        "part": "bedA",
        "step": 2
      },
      {
        "title": "气流如何稳压和计量",
        "text": "跟着气路找到储气罐、稳压阀和流量计。了解浮子的作用，实际用氧设置按医嘱。",
        "part": "flowmeter",
        "step": 6
      },
      {
        "title": "辨认传感器与报警",
        "text": "核对具体型号的报警提示、停电应对和备用供氧方案。图中的报警逻辑来自附件示意。",
        "part": "o2sensor",
        "step": 7
      }
    ],
    "cautions": "是否需要吸氧、使用多大流量及发生报警时如何处置，按医嘱、具体设备说明和既定应急方案执行。",
    "assumptions": [
      "A/B 塔压力、吸附层高度与切换时序按附件设定模拟。",
      "浓度、流量和压力读数随步骤变化，未经过实机测量。"
    ],
    "sources": [
      {
        "title": "用户提供的制氧机 HTML",
        "kind": "原始模型附件",
        "version": "本次提供的底稿",
        "date": "2026-11-24 导入",
        "url": null,
        "scope": "家用分子筛制氧机概念模型",
        "clause": "几何、部件、气路与演示读数",
        "status": "已导入模型，实物未核验"
      },
      {
        "title": "Drive DeVilbiss Compact 525 与 UNICEF 10 L/min 制氧机",
        "kind": "附件引用的产品规格",
        "version": "两个不同规格示例",
        "date": "原链接及日期未提供",
        "url": null,
        "scope": "流量、氧浓度、报警和出口压力等附件引用值",
        "clause": "型号规格与采购规格",
        "status": "沿用附件归属，原件待核"
      },
      {
        "title": "YY 9706.269—2021",
        "kind": "附件引用的行业标准",
        "version": "2021 版",
        "date": "附件标注 2023-05-01 实施",
        "url": null,
        "scope": "氧气浓缩器的基本安全和基本性能",
        "clause": "具体条款与数值未逐项核验",
        "status": "附件引用，条款及适用性待核"
      }
    ],
    "legend": [
      [
        "#a7adb4",
        "空气"
      ],
      [
        "#2ec4b6",
        "氧气"
      ],
      [
        "#7d6b5d",
        "排出气体"
      ],
      [
        "#ff9f43",
        "散热"
      ],
      [
        "#8ac926",
        "电路／信号"
      ],
      [
        "#ff3b3b",
        "报警"
      ],
      [
        "#4d96ff",
        "湿化用水"
      ]
    ],
    "path": "/figures/oxygen-concentrator.html",
    "seo": {
      "title": "制氧机交互图解：沿着气路，看空气如何经过分子筛、储气罐和流量计。 · AgingBuy",
      "description": "沿着气路，看空气如何经过分子筛、储气罐和流量计。给想了解家用分子筛制氧机工作原理的使用者和照护者。图解支持旋转和查看部件，可按步骤了解工作原理，并查阅相关资料来源。重点包括两座分子筛塔怎样交替、气流如何稳压和计量、辨认传感器与报警。",
      "canonical": "https://www.agingbuy.com/figures/oxygen-concentrator.html"
    },
    "stepNames": [
      "吸气·过滤·压缩",
      "A 塔吸附出氧",
      "均压",
      "B 塔吸附出氧",
      "均压",
      "储气·稳压·调流量",
      "湿化·吸氧·监测"
    ]
  },
  {
    "id": "chess-robot",
    "name": "下棋机器人",
    "en": "CHESS ROBOT",
    "tag": "居家 · 休闲与互动",
    "line": "从拍照识别到伸臂落子，沿着一回合看懂机器怎么下棋。",
    "audience": "给想了解棋盘识别、机械臂和夹爪如何协作的读者。",
    "boundary": "示意参考元萝卜 SenseRobot。关节布局、运镜和棋局为场景设定，识别率与棋力来自附件所述厂商口径。",
    "posterStep": 4,
    "points": [
      {
        "title": "摄像头从哪里看棋盘",
        "text": "观察对局摄像头与棋盘的位置，理解画面变化如何对应走子。",
        "part": "camera",
        "step": 2
      },
      {
        "title": "主控板怎样连接识别与落子",
        "text": "看图中的识别信号、走子决策和机械臂控制。",
        "part": "pcb",
        "step": 3
      },
      {
        "title": "夹爪怎样拿起棋子",
        "text": "观察腕关节和三指夹爪怎样配合，沿着路径把棋子搬到新格。",
        "part": "finger0",
        "step": 4
      }
    ],
    "cautions": "实物操作和安全功能以具体型号说明为准。运行机械臂时，按厂商要求保持手与运动部件的距离。",
    "assumptions": [
      "示意棋局采用 e2→e4 与 e7→e5 的固定走法。",
      "机械臂的关节分布、杆长和摄像头支架位置为示意。",
      "厂商宣称的精度、棋力和识别表现未做实机测试。"
    ],
    "sources": [
      {
        "title": "用户提供的下棋机器人 HTML",
        "kind": "原始图解附件",
        "version": "本次提供的底稿",
        "date": "2026-11-25 导入",
        "scope": "棋盘、视觉识别与机械臂示意",
        "clause": "模型几何、动作与说明",
        "status": "保留附件示意与配色",
        "checkedAt": null,
        "url": null
      },
      {
        "title": "SenseRobot 产品规格与厂商技术说明",
        "kind": "附件转引的产品资料",
        "version": "海外版规格",
        "date": "附件未标注",
        "scope": "机械臂、磁吸棋盘、摄像头与厂商性能口径",
        "clause": "附件引用 B&H 规格与厂商技术页",
        "status": "原链接未随附件提供，性能未实测",
        "checkedAt": null,
        "url": null
      }
    ],
    "legend": [
      [
        "#7d8fb3",
        "机械臂"
      ],
      [
        "#8ac926",
        "电路／信号"
      ],
      [
        "#e3b8f0",
        "手部示意"
      ],
      [
        "#fff1c1",
        "白棋"
      ],
      [
        "#4a4f5c",
        "黑棋"
      ]
    ],
    "path": "/figures/chess-robot.html",
    "seo": {
      "title": "下棋机器人交互图解：从拍照识别到伸臂落子，沿着一回合看懂机器怎么下棋。 · AgingBuy",
      "description": "从拍照识别到伸臂落子，沿着一回合看懂机器怎么下棋。给想了解棋盘识别、机械臂和夹爪如何协作的读者。图解支持旋转和查看部件，可按步骤了解工作原理，并查阅相关资料来源。重点包括摄像头从哪里看棋盘、主控板怎样连接识别与落子、夹爪怎样拿起棋子。",
      "canonical": "https://www.agingbuy.com/figures/chess-robot.html"
    },
    "stepNames": [
      "你走一步",
      "拍照识别",
      "AI 思考",
      "伸臂抓子",
      "搬子落子",
      "收臂 · 等你"
    ]
  },
  {
    "id": "hip-exoskeleton",
    "name": "髋关节助力外骨骼",
    "en": "HIP EXOSKELETON",
    "tag": "康复 · 步行训练",
    "line": "看两侧髋部驱动器如何随步态切换助力，并通过绑带将力传到大腿。",
    "audience": "给想了解下肢康复设备工作原理的读者和照护者。",
    "boundary": "图解以 GEMS-H 为产品参考，驱动器内部布局、步态曲线和扭矩读数为模拟设定。",
    "posterStep": 2,
    "points": [
      {
        "title": "传感器怎样判断步态",
        "text": "观察髋关节角度传感器与控制盒的信号关系。",
        "part": "encoderR",
        "step": 1
      },
      {
        "title": "助力怎样传到大腿",
        "text": "看髋部驱动器、大腿支架和绑带的位置，以及它们如何随步态运动。",
        "part": "actR",
        "step": 2
      },
      {
        "title": "供电与控制盒在哪里",
        "text": "定位腰后的控制盒与电池，查看图中供电和控制模块的布局。",
        "part": "pack",
        "step": 6
      }
    ],
    "cautions": "GEMS-H 的 FDA 文件描述在专业人员监督下的康复用途。是否适用、如何穿戴和设定助力，应由康复专业人员结合具体型号和使用者情况判断。",
    "assumptions": [
      "模拟中的步态曲线与扭矩读数用于解释助力时机。",
      "图中的行星减速器和内部布局是概念示意。",
      "动画放慢以便观察。"
    ],
    "sources": [
      {
        "title": "FDA 510(k) K213452 · GEMS-H",
        "kind": "官方医疗器械文件",
        "version": "K213452",
        "date": "2022-04-21",
        "scope": "适用人群、监督条件和主要规格",
        "clause": "FDA 决定函和 510(k) Summary",
        "status": "已核对产品名称、文件日期和预期用途",
        "checkedAt": "2026-11-25",
        "url": "https://www.accessdata.fda.gov/cdrh_docs/pdf21/K213452.pdf"
      },
      {
        "title": "用户提供的髋关节助力外骨骼 HTML",
        "kind": "原始图解附件",
        "version": "本次提供的底稿",
        "date": "2026-11-25 导入",
        "scope": "步态、助力时机和内部结构示意",
        "clause": "动画和读数另参考附件列出的研究及开源样机",
        "status": "模型假设与 FDA 文件的产品信息分别列示",
        "checkedAt": null,
        "url": null
      }
    ],
    "legend": [
      [
        "#8ac926",
        "电路／信号"
      ],
      [
        "#e3b8f0",
        "人体／接触"
      ],
      [
        "#ffd166",
        "机械输出"
      ],
      [
        "#c7ced6",
        "骨架／支撑"
      ]
    ],
    "path": "/figures/hip-exoskeleton.html",
    "seo": {
      "title": "髋关节助力外骨骼交互图解：看两侧髋部驱动器如何随步态切换助力，并通过绑带将力传到大腿。 · AgingBuy",
      "description": "看两侧髋部驱动器如何随步态切换助力，并通过绑带将力传到大腿。给想了解下肢康复设备工作原理的读者和照护者。图解支持旋转和查看部件，可按步骤了解工作原理，并查阅相关资料来源。重点包括传感器怎样判断步态、助力怎样传到大腿、供电与控制盒在哪里。",
      "canonical": "https://www.agingbuy.com/figures/hip-exoskeleton.html"
    },
    "stepNames": [
      "右脚着地：判断相位",
      "右腿后蹬 · 左腿前摆",
      "不出力：跟着腿走",
      "左脚着地：判断相位",
      "左腿后蹬 · 右腿前摆",
      "电池 · 安全上限"
    ]
  },
  {
    "id": "wifi-fall-detector",
    "name": "WIFI 检测老人跌倒传感器装置",
    "en": "WI-FI FALL DETECTOR",
    "tag": "居家 · 跌倒提醒",
    "line": "沿着无线信号，看懂从走动、疑似跌倒到通知家属的过程。",
    "audience": "给想了解居家跌倒提醒设备的家属和照护人员。",
    "boundary": "参考索尼中国在进博会展示的无线感知方案。图中的设备位置、信号读数、判断阈值与报警时序均为模拟示意。",
    "posterStep": 6,
    "points": [
      {
        "title": "发射器和接收器怎样协作",
        "text": "观察信号直达接收器及从墙面、地面反射的路径，理解人走动为什么会改变信道。",
        "part": "tx",
        "step": 1
      },
      {
        "title": "相似动作如何影响判定",
        "text": "比较走动和跌倒后静止的信号变化。坐下、宠物移动等也可能造成干扰。",
        "part": "screen",
        "step": 3
      },
      {
        "title": "告警如何传给照护者",
        "text": "定位现场提示和家属手机。实际部署要核对通知渠道，并预先约定由谁到场确认。",
        "part": "phone",
        "step": 6
      }
    ],
    "cautions": "设备只提供辅助提醒。实际使用前应核对现场覆盖、供电和通知流程，并保留人工照护及应急联系渠道。",
    "assumptions": [
      "用单人卫生间场景说明无线信号的直达与反射路径。",
      "CSI 柱形、跌倒可能性读数和等待时间用于讲解，未经过实机测量。",
      "动画演示报警和复位过程。实际告警范围取决于设备、安装环境和联络设置。"
    ],
    "sources": [
      {
        "title": "用户提供的 Wi-Fi 跌倒检测图解",
        "kind": "原始图解附件",
        "version": "wifi-fall-detector.html",
        "date": "2026-12-01 导入",
        "scope": "部件、浴室布局、动作和模拟读数",
        "clause": "提取原场景，使用站点共享引擎",
        "status": "场景示意，实物未核验",
        "url": null
      },
      {
        "title": "索尼中国 · 进博会无线感知跌倒检测系统发布资料",
        "kind": "厂商官方发布",
        "version": "第九届进博会",
        "date": "2026-11-07",
        "scope": "无线感知、设备组成和告警方式",
        "clause": "正文对发射器、接收器、数据处理器及声光、应用通知的介绍",
        "status": "已核对公开发布内容",
        "checkedAt": "2026-12-01",
        "url": "https://www.sony.com.cn/content/sonyportal/zh-cn/cms/newscenter/corporate/2026/20261107-2.html"
      },
      {
        "title": "Anti-Fall · 基于 Wi-Fi CSI 的跌倒检测研究",
        "kind": "研究论文",
        "version": "arXiv:1507.01057",
        "date": "2015-07-04",
        "scope": "研究原型与室内实验",
        "clause": "摘要对信道相位差、幅度特征及相似动作区分的说明",
        "status": "已核对摘要，研究结果仅适用于论文实验",
        "checkedAt": "2026-12-01",
        "url": "https://arxiv.org/abs/1507.01057"
      },
      {
        "title": "Scaling WiFi Sensing for Ubiquitous Home Monitoring",
        "kind": "研究预印本",
        "version": "arXiv:2506.04322v2",
        "date": "2026-08-27",
        "scope": "家庭 Wi-Fi 感知部署研究",
        "clause": "摘要对宠物、机器人和多人环境干扰的描述",
        "status": "已核对摘要，研究系统与本图解装置各自独立",
        "checkedAt": "2026-12-01",
        "url": "https://arxiv.org/abs/2506.04322"
      }
    ],
    "legend": [
      [
        "#b5e48c",
        "无线信号"
      ],
      [
        "#8ac926",
        "电路／数据处理"
      ],
      [
        "#ff3b3b",
        "告警"
      ],
      [
        "#e3b8f0",
        "人体示意"
      ],
      [
        "#4d96ff",
        "水"
      ]
    ],
    "path": "/figures/wifi-fall-detector.html",
    "seo": {
      "title": "WIFI 检测老人跌倒传感器装置交互图解：沿着无线信号，看懂从走动、疑似跌倒到通知家属的过程。 · AgingBuy",
      "description": "沿着无线信号，看懂从走动、疑似跌倒到通知家属的过程。给想了解居家跌倒提醒设备的家属和照护人员。图解支持旋转和查看部件，可按步骤了解工作原理，并查阅相关资料来源。重点包括发射器和接收器怎样协作、相似动作如何影响判定、告警如何传给照护者。",
      "canonical": "https://www.agingbuy.com/figures/wifi-fall-detector.html"
    },
    "stepNames": [
      "插电：建立 Wi-Fi 链路",
      "有人走动",
      "跌倒瞬间",
      "躺地不动",
      "AI 判定",
      "报警",
      "人员到场 · 复位"
    ]
  },
  {
    "id": "stairlift",
    "name": "楼梯升降椅",
    "en": "STAIRLIFT",
    "tag": "居家 · 楼梯通行",
    "line": "从按住扶手开关到到站转椅，看懂座椅怎样沿导轨上下楼。",
    "audience": "给考虑居家楼梯通行改造的家庭与照护人员。",
    "boundary": "附件以 Stannah 600 + Starla 为原理参考。内部布局、导轨支脚、速度和联锁时序为模拟示意。",
    "posterStep": 3,
    "points": [
      {
        "title": "驱动怎样沿导轨传递",
        "text": "看小齿轮与齿条如何配合，带动座椅沿导轨移动。",
        "part": "pinion",
        "step": 3
      },
      {
        "title": "脚踏板遇阻时怎样停车",
        "text": "定位脚踏板的安全边，观察碰到障碍时的停车示意。",
        "part": "edges",
        "step": 4
      },
      {
        "title": "到站后如何转向平台",
        "text": "看座椅到达上端后转向平台的位置，以及转动前后的空间差别。",
        "part": "seat",
        "step": 6
      }
    ],
    "assumptions": [
      "楼梯尺寸、座椅路径和障碍物均为模拟场景。",
      "驱动箱、限速器和锚固构造用于解释原理。",
      "座椅感应和联锁安全带等功能以所选型号及配置为准。"
    ],
    "cautions": "实际选型和安装请按相应型号的说明书，由专业人员评估楼梯、平台和固定条件。",
    "sources": [
      {
        "title": "用户提供的楼梯升降椅图解",
        "kind": "原始图解附件",
        "version": "stairlift.html",
        "date": "2026-12-15 导入",
        "scope": "楼梯、导轨、驱动部件与七步操作示意",
        "clause": "提取原场景，由站点共享引擎渲染",
        "status": "场景示意，实物未核验",
        "url": null
      },
      {
        "title": "Stannah 600 + Starla 产品手册及楼梯升降设备标准",
        "kind": "附件引用资料",
        "version": "Stannah 600、EN 81-40:2020、GB/T 24806-2009",
        "date": "见各原件",
        "scope": "座椅、操作控制及安全装置",
        "clause": "附件提及的型号与标准，具体条款及配置未逐项核对",
        "status": "原件待核",
        "url": null
      }
    ],
    "legend": [
      [
        "#ffd166",
        "传动齿轮"
      ],
      [
        "#8ac926",
        "电路／联锁信号"
      ],
      [
        "#ff3b3b",
        "遇阻示意"
      ],
      [
        "#e3b8f0",
        "人体／接触"
      ],
      [
        "#a9b4c2",
        "导轨／支撑"
      ]
    ],
    "path": "/figures/stairlift.html",
    "seo": {
      "title": "楼梯升降椅交互图解：从按住扶手开关到到站转椅，看懂座椅怎样沿导轨上下楼。 · AgingBuy",
      "description": "从按住扶手开关到到站转椅，看懂座椅怎样沿导轨上下楼。给考虑居家楼梯通行改造的家庭与照护人员。图解支持旋转和查看部件，可按步骤了解工作原理，并查阅相关资料来源。重点包括驱动怎样沿导轨传递、脚踏板遇阻时怎样停车、到站后如何转向平台。",
      "canonical": "https://www.agingbuy.com/figures/stairlift.html"
    },
    "stepNames": [
      "坐下",
      "扣安全带",
      "按住开关上行",
      "碰到杂物：自动停",
      "继续上行到顶",
      "转椅 · 下车",
      "遥控送回楼下"
    ]
  }
];
export const homeMetadata={
  "title": "AgingBuy · 适老产品交互图鉴，把照护放回生活",
  "description": "适老产品交互图鉴。用彩绘交互图鉴看懂护理床、智能马桶、烟雾报警器、无障碍淋浴间、制氧机、下棋机器人、髋关节助力外骨骼、WIFI 检测老人跌倒传感器装置与楼梯升降椅。",
  "canonical": "https://www.agingbuy.com/"
};
