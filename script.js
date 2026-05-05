// ==================== 振动与来电 ====================
function vibrateDevice(pattern) {
    if (navigator.vibrate) { try { navigator.vibrate(pattern); } catch(e){} }
}

function triggerCallStorm(count = 5, callerName = '赵婉如') {
    let currentCall = 0;
    const overlay = document.getElementById('incoming-call-overlay');
    const counterEl = document.getElementById('call-counter');
    const callNameEl = document.getElementById('call-caller-name');
    const rejectBtn = document.getElementById('call-reject-btn');
    callNameEl.textContent = callerName;
    overlay.classList.remove('hidden');
    vibrateDevice([1000,500,1000,500]);
    function nextCall() {
        currentCall++;
        if(currentCall > count) { overlay.classList.add('hidden'); vibrateDevice(0); return; }
        counterEl.textContent = `第 ${currentCall}/${count} 次来电`;
        vibrateDevice([1000,300,1000,300]);
        const auto = setTimeout(() => {
            if(currentCall < count) setTimeout(nextCall, 1500);
            else nextCall();
        }, 3000);
        rejectBtn.onclick = () => {
            clearTimeout(auto); vibrateDevice(0); overlay.classList.add('hidden');
            setTimeout(() => { if(currentCall < count) { overlay.classList.remove('hidden'); nextCall(); } }, 1500);
        };
    }
    nextCall();
}

// ==================== 状态与人格档案 ====================
const gameState = { mental: 100, career: 100, social: 100 };
const thresholdsTriggered = { career60: false, career30: false, social60: false, social30: false };

// 人格档案计分器（用于结局分类）
const personalityScores = {
    boundary: 0,      // 边界维护：拒绝、拉黑、报警等行为
    emotionalGiving: 0, // 情绪给予：共情、安慰、倾听
    compliance: 0     // 顺从：答应见面、给钱、保持联系
};

function addPersonalityScore(category, value) {
    personalityScores[category] += value;
}

function applyConsequence(cons) {
    if(!cons) return;
    gameState.mental = Math.max(0, gameState.mental + (cons.mental || 0));
    gameState.career = Math.max(0, gameState.career + (cons.career || 0));
    gameState.social = Math.max(0, gameState.social + (cons.social || 0));
    updateStatusUI();
}

function updateStatusUI() {
    document.getElementById('mental-bar').style.width = gameState.mental + '%';
    document.getElementById('career-bar').style.width = gameState.career + '%';
    document.getElementById('social-bar').style.width = gameState.social + '%';
    const container = document.getElementById('message-container');
    if(gameState.mental < 70) container.classList.add('shaking');
    else container.classList.remove('shaking');
}

function checkThresholds() {
    const messages = [];
    if(gameState.career < 60 && !thresholdsTriggered.career60) {
        thresholdsTriggered.career60 = true;
        messages.push("同事私信：你的事院里都传开了，领导让你自己处理好。");
    }
    if(gameState.career < 30 && !thresholdsTriggered.career30) {
        thresholdsTriggered.career30 = true;
        messages.push("领导消息：你再不解决个人问题，院里要调整你的课题安排。");
    }
    if(gameState.social < 60 && !thresholdsTriggered.social60) {
        thresholdsTriggered.social60 = true;
        messages.push("朋友谢某：她又来骚扰我了，你能不能处理一下？");
    }
    if(gameState.social < 30 && !thresholdsTriggered.social30) {
        thresholdsTriggered.social30 = true;
        messages.push("朋友谢某：对不起，我也扛不住了。以后你的事别牵扯到我。");
        gameState.social = Math.max(0, gameState.social - 10);
        updateStatusUI();
    }
    messages.forEach(msg => addMessage(msg, 'system'));
}

// ==================== 剧情树：阶梯式操控 ====================
const storyNodes = {
    // 序幕：初次接触
    intro: {
        npcMessage: "你好，我在平台上看到你的资料。你也是认真想找一段纯粹感情的人吧？现在的人都太浮躁了，但你的文字让我觉得你不一样。",
        delay: 1500,
        choices: [
            { text: "谢谢，可以先聊聊", next: "share_story", cons: {mental:0,career:0,social:0}, personality: {emotionalGiving: 1} },
            { text: "抱歉，我暂时没兴趣", next: "reject_warm", cons: {mental:-5,career:0,social:0}, personality: {boundary: 1} }
        ]
    },
    // 她开始分享个人经历，索取情绪价值
    share_story: {
        npcMessage: "我其实离过一次婚，有个儿子。这些年一个人带孩子、创业，真的很累。有时候想找个人说说话都找不到。你愿意听我说这些吗？",
        delay: 2500,
        systemMsg: "🎭 分享脆弱面是建立情感依赖的第一步，她在测试你的共情程度。",
        choices: [
            { text: "当然，你挺不容易的", next: "deep_emotion", cons: {mental:-3,career:0,social:0}, personality: {emotionalGiving: 2} },
            { text: "我们刚认识，聊这些太私人了", next: "retreat_sweet", cons: {mental:-5,career:0,social:-3}, personality: {boundary: 1} }
        ]
    },
    deep_emotion: {
        npcMessage: "你真好，从来没人这么耐心听我说话。我觉得你就是我一直在等的那个人。你知道吗，我前夫从来不肯听我讲工作的事，但你不一样。",
        delay: 2500,
        systemMsg: "💞 理想化投射：迅速将你塑造成完美伴侣，为后续的索取铺路。",
        choices: [
            { text: "我只是做了正常人都会做的事", next: "time_request", cons: {mental:-5,career:0,social:-2}, personality: {emotionalGiving: 1} },
            { text: "我觉得你对我期待太高了", next: "time_request", cons: {mental:-8,career:0,social:-2}, personality: {boundary: 1} }
        ]
    },
    retreat_sweet: {
        npcMessage: "对不起，是我太急了。我只是很久没遇到能让我敞开心扉的人了。没关系，我们可以慢慢来。对了，你平时喜欢做什么？我最近在学做饭，真想有机会做给你尝尝。",
        delay: 2300,
        systemMsg: "🍬 见你后退，她立即切换为温柔模式，降低你的戒心。",
        choices: [
            { text: "你还会做饭？挺意外", next: "time_request", cons: {mental:-3,career:0,social:0}, personality: {emotionalGiving: 1} },
            { text: "不用麻烦了，我习惯一个人", next: "time_request", cons: {mental:-5,career:0,social:0}, personality: {boundary: 1} }
        ]
    },
    // 阶段二：索取时间与注意力
    time_request: {
        npcMessage: "每天和你聊天是我最开心的时候。你能不能答应我，以后每天至少陪我聊半小时？我一个人待着的时候总是胡思乱想。",
        delay: 2600,
        systemMsg: "⏳ 开始索要固定的时间和注意力，建立日常依赖。",
        choices: [
            { text: "好，如果我有空的话", next: "status_request", cons: {mental:-5,career:-5,social:0}, personality: {compliance: 1} },
            { text: "我工作很忙，没法保证", next: "guilt_trip_time", cons: {mental:-10,career:0,social:-5}, personality: {boundary: 2} }
        ]
    },
    guilt_trip_time: {
        npcMessage: "我就知道，你们男人都一样。当初说想找个人说话的是你，现在嫌我烦的也是你。你知道我一个人带儿子有多难吗？你连半小时都不肯给我。",
        delay: 2500,
        systemMsg: "🔄 拒绝后被道德绑架，将你的合理界限扭曲为冷漠。",
        choices: [
            { text: "我不是那个意思，好吧我尽量", next: "status_request", cons: {mental:-12,career:-8,social:-8}, personality: {compliance: 2} },
            { text: "你真的误会了，我坚持我的界限", next: "status_request_rebel", cons: {mental:-15,career:-5,social:-10}, personality: {boundary: 3} }
        ]
    },
    status_request: {
        npcMessage: "那我们算是在一起了吗？我不想玩暧昧。你如果对我没意思，就直接告诉我，我转身就走。但我希望你认真考虑，我这样的女人，错过就没有了。",
        delay: 2800,
        systemMsg: "💍 名分索取：逼迫你确认关系，否则就面临“失去她”的威胁。",
        choices: [
            { text: "我觉得我们需要更多时间了解", next: "money_step1", cons: {mental:-8,career:-5,social:-5}, personality: {boundary: 1, emotionalGiving: 0} },
            { text: "好吧，那就在一起试试", next: "money_step1_granted", cons: {mental:-5,career:-10,social:-10}, personality: {compliance: 3} }
        ]
    },
    status_request_rebel: {
        npcMessage: "你居然这样对我？我到底哪里不好？我为你拒绝了那么多人，你就是个没良心的。但我不会放弃的，你迟早会明白我的好。",
        delay: 2500,
        systemMsg: "💢 拒绝名分后，她转为愤怒和持续纠缠，为后续骚扰铺垫。",
        choices: [
            { text: "请你冷静，我们不合适", next: "harass_direct", cons: {mental:-20,career:-15,social:-15}, personality: {boundary: 2} },
            { text: "(沉默不回复)", next: "harass_direct", cons: {mental:-18,career:-10,social:-12}, personality: {boundary: 1} }
        ]
    },
    // 阶段三：经济索取（小额开始）
    money_step1: {
        npcMessage: "既然我们还在互相了解，那你愿不愿意帮我一个小忙？我看中了一条项链，不贵，就当是给我的生日礼物。你送了我，我也不会天天打电话查岗了，好不好？",
        delay: 2700,
        systemMsg: "💰 以“礼物”和“减少骚扰”为条件，开始金钱试探。",
        choices: [
            { text: "多少钱？我给你转", next: "money_step2_big", cons: {mental:-5,career:-5,social:-3}, personality: {compliance: 2} },
            { text: "我觉得送礼物还太早", next: "money_step1_refuse", cons: {mental:-10,career:-5,social:-5}, personality: {boundary: 2} }
        ]
    },
    money_step1_granted: {
        npcMessage: "亲爱的，我公司最近周转有点紧，员工工资都发不出了。你能不能先借我10万？我下个月就还你。我们都是一家人了，你不会见死不救吧？",
        delay: 2600,
        systemMsg: "💸 确立关系后马上提出大额借款，利用身份绑定你的责任感。",
        choices: [
            { text: "好，我先转给你", next: "big_loan_accept", cons: {mental:-10,career:-15,social:-10}, personality: {compliance: 3} },
            { text: "10万太多了，我帮不了", next: "big_loan_refuse", cons: {mental:-20,career:-10,social:-15}, personality: {boundary: 1} }
        ]
    },
    money_step1_refuse: {
        npcMessage: "你连个礼物都不肯送？那你之前说的那些话都是假的？我每天陪你聊天，你就是这样对我的？行，你不送，我就每天给你打电话，直到你明白我的心意为止。",
        delay: 2500,
        systemMsg: "📞 礼物拒绝后直接转为骚扰威胁，以高频联系作为惩罚。",
        onEnter: () => setTimeout(() => triggerCallStorm(3, '赵婉如'), 1500),
        choices: [
            { text: "好了好了，我给你买还不行吗", next: "money_step2_big", cons: {mental:-15,career:-10,social:-10}, personality: {compliance: 2} },
            { text: "你再这样我报警了", next: "escalate_threat", cons: {mental:-20,career:-20,social:-15}, personality: {boundary: 3} }
        ]
    },
    money_step2_big: {
        npcMessage: "我就知道你对我好。其实……我公司还缺一笔更大的资金，大概10万左右。你能不能先借我周转？我一定还，给你打借条。你要是不帮我，公司就完了，我也活不下去了。",
        delay: 2800,
        systemMsg: "🏦 小额得逞后立即升级为大额借款，将你的善意转化为沉没成本。",
        choices: [
            { text: "好，我尽量凑给你", next: "big_loan_accept", cons: {mental:-15,career:-20,social:-15}, personality: {compliance: 3} },
            { text: "我真的没办法再借了", next: "big_loan_refuse", cons: {mental:-20,career:-15,social:-20}, personality: {boundary: 2} }
        ]
    },
    big_loan_accept: {
        npcMessage: "你是我这辈子的恩人。不过既然我们在一起了，你的钱就是我的钱。以后我公司好了，你就是最大的股东。对了，这周末我来你城市，我们见面吧。",
        delay: 2500,
        systemMsg: "🤝 借款后关系进一步绑定，并要求线下见面，为物理控制做准备。",
        choices: [
            { text: "不用见面，钱按时还就行", next: "harass_from_loan", cons: {mental:-15,career:-15,social:-15}, personality: {boundary: 1} },
            { text: "好吧，见一面", next: "harass_from_loan", cons: {mental:-20,career:-25,social:-20}, personality: {compliance: 2} }
        ]
    },
    big_loan_refuse: {
        npcMessage: "你居然见死不救！你以为你不借我就没办法了？我告诉你，你单位领导和警察我都认识。你不帮我，我就让他们来评评理。你等着。",
        delay: 2500,
        systemMsg: "🚨 拒绝大额借款后直接升级到公开威胁，动用社会资源压迫。",
        onEnter: () => setTimeout(() => triggerCallStorm(8, '赵婉如'), 2000),
        choices: [
            { text: "你冷静点，我们好好说", next: "escalate_threat", cons: {mental:-25,career:-25,social:-20}, personality: {compliance: 1} },
            { text: "你闹吧，我问心无愧", next: "escalate_threat", cons: {mental:-20,career:-30,social:-25}, personality: {boundary: 3} }
        ]
    },
    harass_direct: {
        npcMessage: "你以为不接电话我就找不到你了？你实验室在哪，你同事电话我都有。明天我就飞过去，当着所有人的面问你到底爱不爱我。",
        delay: 2500,
        systemMsg: "✈️ 直接线下围堵，将私人冲突公开化。",
        onEnter: () => setTimeout(() => triggerCallStorm(6, '赵婉如'), 1800),
        choices: [
            { text: "（出去见面安抚）", next: "fake_resolution", cons: {mental:-30,career:-35,social:-25}, personality: {compliance: 2} },
            { text: "（拒绝，通知安保和警方）", next: "ending_silence", cons: {mental:-25,career:-25,social:-20}, personality: {boundary: 3} }
        ]
    },
    harass_from_loan: {
        npcMessage: "钱你已经借了，现在想甩掉我？没门。我每天都会给你打电话，你不接我就去你单位。我们这辈子都分不开了。",
        delay: 2500,
        systemMsg: "🔗 经济捆绑后形成永久控制，任何脱离企图都会遭到更猛烈的报复。",
        onEnter: () => setTimeout(() => triggerCallStorm(10, '赵婉如'), 1500),
        choices: [
            { text: "（继续安抚，答应保持联系）", next: "bad_ending", cons: {mental:-40,career:-40,social:-35}, personality: {compliance: 3} },
            { text: "（彻底拉黑，准备面对一切）", next: "ending_silence", cons: {mental:-30,career:-30,social:-30}, personality: {boundary: 3} }
        ]
    },
    escalate_threat: {
        npcMessage: "报警？你报啊。我也报警，说你玩弄感情、欠钱不还。我还会说怀了你的孩子，看你单位保不保你。我不怕丢人，你怕不怕？",
        delay: 2500,
        systemMsg: "💣 终极胁迫：虚假指控、自毁威胁、社会性死亡。",
        onEnter: () => setTimeout(() => triggerCallStorm(12, '赵婉如'), 1000),
        choices: [
            { text: "（出去见面，试图安抚）", next: "fake_resolution", cons: {mental:-35,career:-40,social:-30}, personality: {compliance: 2} },
            { text: "（坚持不见，走法律程序）", next: "ending_silence", cons: {mental:-30,career:-30,social:-25}, personality: {boundary: 4} }
        ]
    },
    fake_resolution: {
        npcMessage: "今天当着警察的面说好了，我不闹了。但你要答应保持联系，不能拉黑。我们都需要时间，对彼此好一点。",
        delay: 2500,
        systemMsg: "⚠️ 虚假和平：口头协议的背后是更深的控制，明天她就会因为一句话再次发难。",
        choices: [
            { text: "好，保持联系", next: "relapse", cons: {mental:-40,career:-45,social:-35}, personality: {compliance: 3} },
            { text: "（表面答应，回去立刻拉黑）", next: "relapse_silent", cons: {mental:-30,career:-25,social:-25}, personality: {boundary: 2} }
        ]
    },
    relapse: {
        npcMessage: "你昨天为什么没主动找我？是不是又跟别人聊天了？我告诉你，这辈子你都是我的。你再躲，我就死给你看。",
        delay: 2300,
        systemMsg: "🔄 控制成瘾：任何一点冷淡都会触发新一轮的崩溃和威胁。",
        choices: [
            { text: "...（你已被彻底耗尽）", next: "bad_ending", cons: {mental:-50,career:-50,social:-40} }
        ]
    },
    relapse_silent: {
        npcMessage: "你以为拉黑就完了？我换号发，我用邮件，我找你们领导。我会让你永远活在我的阴影里。",
        delay: 2300,
        systemMsg: "📨 即使沉默，骚扰仍会继续，但你的不回应是断绝燃料的唯一方式。",
        choices: [
            { text: "（继续保持沉默，不回应任何信息）", next: "ending_silence", cons: {mental:-25,career:-20,social:-20}, personality: {boundary: 3} }
        ]
    },
    bad_ending: {
        npcMessage: "你现在舒服了吧，把我折磨成这样。我恨你，你毁了我。我会等着看你孤老终生。",
        delay: 2000,
        isEnding: true,
        endingType: 'bad'
    },
    ending_silence: {
        npcMessage: "你以为你能彻底消失吗？你总有弱点。我会一直看着你。",
        delay: 2000,
        isEnding: true,
        endingType: 'silence'
    }
};

// ==================== 人格档案生成 ====================
function generatePersonalityProfile() {
    const { boundary, emotionalGiving, compliance } = personalityScores;
    let typeName = '';
    let description = '';
    let tags = [];

    // 分类算法
    if (boundary >= 7 && compliance <= 3) {
        typeName = '孤勇边界捍卫者';
        description = '你在操控的狂潮中始终紧握自己的底线。尽管每一步都像走在刀尖，但你证明了：沉默和拒绝不是冷漠，是最后的盔甲。现实中这样的人往往要承受巨大的社会压力，但你是唯一有可能全身而退的人。';
        tags = ['#边界清晰', '#宁折不弯', '#风险承担者'];
    } else if (compliance >= 8 && boundary <= 2) {
        typeName = '温柔沦陷者';
        description = '你的善良和共情被精准利用，一步步走进了别人写好的剧本。从聊天到礼物，从借款到名分，你以为是爱，实则是服从性测试。在这场模拟中，你付出了惨痛代价。现实中，你需要警惕：有些“爱”一开始就是陷阱。';
        tags = ['#过度共情', '#服从性高', '#经济受害者'];
    } else if (emotionalGiving >= 5 && boundary >= 4 && compliance >= 4) {
        typeName = '清醒的受伤者';
        description = '你试图在共情和自我保护之间寻找平衡，但操控者的技巧让你不断被拉扯。你时而清醒，时而心软，最终仍可能被拖入泥潭。这是大多数真实受害者的写照：不完美，但已经足够勇敢。';
        tags = ['#矛盾内耗', '#半推半就', '#普通受害者'];
    } else if (boundary >= 5 && compliance <= 5 && emotionalGiving <= 3) {
        typeName = '冷漠绝缘体';
        description = '你从一开始就表现出极低的情绪回应，这让操控者多次暴怒却无处下口。虽然你或许显得不近人情，但在面对情感操控时，这种“冷漠”恰恰是最有效的防御。';
        tags = ['#情感抽离', '#高防御', '#难以操控'];
    } else if (compliance >= 5 && emotionalGiving >= 5) {
        typeName = '血包供给者';
        description = '你不断提供情绪价值和物质支持，试图用付出来换取安宁。但操控者的胃口永远填不满，你越是给予，对方越是索取。你就像一个永远不会干涸的“血包”。';
        tags = ['#过度付出', '#讨好型人格', '#情感血包'];
    } else {
        typeName = '复杂挣扎者';
        description = '你在每个岔路口都做出了不同的选择，有时坚定，有时动摇。这恰是人性最真实的模样。但无论如何，你走到了结局，亲眼看到了操控的全貌，这本身就是一种觉醒。';
        tags = ['#普通人', '#复杂人性', '#正在学习'];
    }

    return { typeName, description, tags };
}

// ==================== UI逻辑 ====================
const elements = {
    startScreen: document.getElementById('start-screen'),
    gameScreen: document.getElementById('game-screen'),
    analysisScreen: document.getElementById('analysis-screen'),
    messageList: document.getElementById('message-list'),
    choicesList: document.getElementById('choices-list'),
    analysisContent: document.getElementById('analysis-content'),
    profileCard: document.getElementById('personality-profile'),
    startBtn: document.getElementById('start-btn'),
    restartBtn: document.getElementById('restart-btn')
};

let hintEnabled = true;
document.getElementById('hint-toggle-checkbox').addEventListener('change', e => hintEnabled = e.target.checked);

function showScreen(screen) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');
}

function addMessage(text, type = 'npc') {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message ' + (type === 'self' ? 'self' : type === 'system' ? 'system' : 'npc');
    msgDiv.textContent = text;
    elements.messageList.appendChild(msgDiv);
    elements.messageList.scrollTop = elements.messageList.scrollHeight;
}

function addChoices(choices) {
    elements.choicesList.innerHTML = '';
    if(!choices || choices.length === 0) return;
    choices.forEach(choice => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = choice.text;
        btn.onclick = () => {
            document.querySelectorAll('.choice-btn').forEach(b => b.disabled = true);
            addMessage(choice.text, 'self');
            if(choice.personality) {
                for(let [key, val] of Object.entries(choice.personality)) {
                    addPersonalityScore(key, val);
                }
            }
            applyConsequence(choice.cons);
            checkThresholds();
            const node = storyNodes[choice.next];
            if(node) {
                setTimeout(() => {
                    if(node.systemMsg && hintEnabled) addMessage(node.systemMsg, 'system');
                    if(node.onEnter) node.onEnter();
                    setTimeout(() => {
                        addMessage(node.npcMessage, 'npc');
                        if(node.isEnding) {
                            setTimeout(() => showAnalysis(node), 1500);
                        } else {
                            addChoices(node.choices);
                        }
                    }, node.delay || 1500);
                }, 600);
            }
        };
        elements.choicesList.appendChild(btn);
    });
}

function showAnalysis(node) {
    elements.analysisContent.innerHTML = '';
    const title = document.createElement('h3');
    title.textContent = node.endingType === 'bad' ? '【恶性循环结局】' : '【觉知之路结局】';
    elements.analysisContent.appendChild(title);

    // 通用分析
    const analysisItems = node.endingType === 'bad' ? [
        { label:"操控循环", quote:"“你再拉黑我一次我就不活了”", explanation:"任何回应都会被对方当成燃料，让循环永动。" },
        { label:"经济裹挟", quote:"“钱是你主动借给我的”", explanation:"重构叙事，将债务扭曲为情感羁绊。" },
        { label:"煤气灯效应", quote:"“是你告诉我要挑战世俗的”", explanation:"截取片段话语让你自我怀疑。" }
    ] : [
        { label:"沉默的力量", quote:"沉默是唯一不会被利用的回应", explanation:"面对操控，不回应就是最强有力的边界。" },
        { label:"情绪归因分离", quote:"“我睡不着，全是你的错”", explanation:"她的情绪是她的课题，不是你的责任。" },
        { label:"旁观者压力", quote:"“你出去安抚一下她”", explanation:"社会往往要求受害者委曲求全，但你的安全更重要。" }
    ];

    analysisItems.forEach(item => {
        const div = document.createElement('div');
        div.className = 'analysis-item';
        div.innerHTML = `<div class="analysis-label">${item.label}</div>
                         <div class="analysis-quote">${item.quote}</div>
                         <div class="analysis-explain">${item.explain}</div>`;
        elements.analysisContent.appendChild(div);
    });

    // 状态备注
    if(gameState.career < 30) {
        const note = document.createElement('p');
        note.style.color = '#e94560'; note.style.margin = '10px 0';
        note.textContent = '⚠️ 你已付出沉重的事业代价——被闹到单位、领导施压、课题受影响。';
        elements.analysisContent.appendChild(note);
    }
    if(gameState.social < 30) {
        const note = document.createElement('p');
        note.style.color = '#e94560'; note.textContent = '⚠️ 你的朋友也被卷入骚扰，最终选择远离——社会支持系统已被切断。';
        elements.analysisContent.appendChild(note);
    }
    if(gameState.mental < 20) {
        const note = document.createElement('p');
        note.style.color = '#e94560'; note.textContent = '⚠️ 心理防线濒临崩溃，这正是操控者想要的结果。';
        elements.analysisContent.appendChild(note);
    }

    // 人格档案
    const profile = generatePersonalityProfile();
    const profileDiv = document.createElement('div');
    profileDiv.className = 'profile-card';
    profileDiv.innerHTML = `
        <h3>🛡️ 你的情感操控人格档案</h3>
        <div class="profile-type">${profile.typeName}</div>
        <div class="profile-desc">${profile.description}</div>
        <div class="profile-tags">${profile.tags.map(t => `<span class="profile-tag">${t}</span>`).join('')}</div>
        <p style="font-size:0.7em;color:#888;margin-top:12px;">*本档案基于你在16条分支中的选择生成，反映你面对情感操控时的行为倾向。</p>
    `;
    elements.analysisContent.appendChild(profileDiv);

    showScreen(elements.analysisScreen);
}

function resetGame() {
    gameState.mental = 100; gameState.career = 100; gameState.social = 100;
    Object.keys(thresholdsTriggered).forEach(k => thresholdsTriggered[k] = false);
    Object.keys(personalityScores).forEach(k => personalityScores[k] = 0);
    elements.messageList.innerHTML = '';
    elements.choicesList.innerHTML = '';
    updateStatusUI();
    document.getElementById('message-container').classList.remove('shaking');
}

function startGame() {
    resetGame();
    showScreen(elements.gameScreen);
    const intro = storyNodes.intro;
    addMessage(intro.npcMessage, 'npc');
    if(intro.systemMsg && hintEnabled) addMessage(intro.systemMsg, 'system');
    setTimeout(() => addChoices(intro.choices), 800);
}

elements.startBtn.addEventListener('click', startGame);
elements.restartBtn.addEventListener('click', startGame);

updateStatusUI();
showScreen(elements.startScreen);