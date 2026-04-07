"use client";

import { useState, useEffect } from 'react';
import Navigation from "@/components/navigation";
import DialogueMessage from "@/components/dialogue-message";
import { useLocalStorage } from "@/lib/local-storage";

// 预设对话库 - 基于5个文化主题的结构化对话
const PRESET_DIALOGUES = {
  // 主题1：山水画哲学
  '山水画哲学': [
    { sender: 'huang', content: '山水画不仅是描绘自然，更是表达心境。你知道它与道家思想的关系吗？' },
    { sender: 'user', content: '请讲解道家思想与山水画的关系。' },
    { sender: 'huang', content: '道家强调天人合一，山水画追求人与自然和谐。画家通过笔墨表达内心对自然的感悟。' },
    { sender: 'user', content: '山水画如何体现道家思想？' },
    { sender: 'huang', content: '通过构图留白、虚实结合，表现"道法自然"的境界。如《富春山居图》中的留白象征无限空间。' },
    { sender: 'user', content: '山水画的意境有什么特点？' },
    { sender: 'huang', content: '追求"气韵生动"，通过笔墨传达超越视觉的精神境界，让观者产生共鸣与遐想。' },
    { sender: 'user', content: '如何欣赏山水画的哲学内涵？' },
    { sender: 'huang', content: '需静心体会画面中的虚实、动静、疏密关系，感受画家寄托其中的思想情感。' },
  ],

  // 主题2：构图三远
  '构图三远': [
    { sender: 'huang', content: '山水画构图讲究"三远"：高远、深远、平远。你了解它们的区别吗？' },
    { sender: 'user', content: '请讲解三远构图法。' },
    { sender: 'huang', content: '高远如山势巍峨，自下仰视；深远如层峦叠嶂，前后掩映；平远如江湖浩渺，平视开阔。' },
    { sender: 'user', content: '《富春山居图》主要使用哪种构图？' },
    { sender: 'huang', content: '以平远为主，穿插深远。画面平缓展开，引导观者视线横向移动，体验江山千里之趣。' },
    { sender: 'user', content: '三远构图有什么实际应用技巧？' },
    { sender: 'huang', content: '高远多用皴法表现山石质感，深远注重层次空间，平远强调水面与远山的渲染。' },
    { sender: 'user', content: '现代山水画还使用三远法吗？' },
    { sender: 'huang', content: '三远法是山水画精髓，现代画家在继承基础上，结合西方透视创造新的空间表现。' },
  ],

  // 主题3：笔墨技法
  '笔墨技法': [
    { sender: 'huang', content: '笔墨是山水画的基础。你知道有哪些基本笔法吗？' },
    { sender: 'user', content: '请讲解山水画的基本笔法。' },
    { sender: 'huang', content: '主要笔法：皴（表现山石纹理）、擦（干笔擦出质感）、点（表现树叶苔点）、染（色彩渲染过渡）。' },
    { sender: 'user', content: '什么是皴法？有哪些种类？' },
    { sender: 'huang', content: '皴法用于表现山石肌理，主要有披麻皴、斧劈皴、荷叶皴等。《富春山居图》多用披麻皴。' },
    { sender: 'user', content: '墨分五色是什么意思？' },
    { sender: 'huang', content: '墨分五色：焦、浓、重、淡、清。通过水墨浓淡变化表现层次和质感，无需色彩即可丰富。' },
    { sender: 'user', content: '如何练习笔墨技法？' },
    { sender: 'huang', content: '从临摹经典开始，感受笔触韵律。先练线条，再学皴法，最后掌握水墨渲染。' },
  ],

  // 主题4：色彩运用
  '色彩运用': [
    { sender: 'huang', content: '山水画有水墨与青绿之分。你了解它们的色彩特点吗？' },
    { sender: 'user', content: '请讲解水墨与青绿山水的区别。' },
    { sender: 'huang', content: '水墨以墨色浓淡表现层次，追求意境；青绿以矿物颜料着色，色彩鲜艳，装饰性强。' },
    { sender: 'user', content: '青绿山水使用什么颜料？' },
    { sender: 'huang', content: '使用矿物颜料：石青、石绿、朱砂等。这些颜料不易褪色，能保持画作千年鲜艳。' },
    { sender: 'user', content: '水墨画如何表现色彩感？' },
    { sender: 'huang', content: '通过墨色浓淡、干湿变化，结合宣纸纹理，产生丰富的灰度层次，形成"墨中有色"的效果。' },
    { sender: 'user', content: '色彩在山水画中有什么象征意义？' },
    { sender: 'huang', content: '青色象征永恒山水，绿色象征生机，红色象征吉祥，墨色象征玄妙与深邃。' },
  ],

  // 主题5：意境营造
  '意境营造': [
    { sender: 'huang', content: '山水画的最高境界是意境营造。你知道如何通过画面传达意境吗？' },
    { sender: 'user', content: '请讲解山水画的意境营造。' },
    { sender: 'huang', content: '通过虚实结合、诗画结合、情景交融，让观者产生联想，超越画面本身获得精神体验。' },
    { sender: 'user', content: '什么是"诗中有画，画中有诗"？' },
    { sender: 'huang', content: '王维提出的艺术境界，诗歌有画面感，绘画有诗意。题诗与画面相得益彰，增强艺术感染力。' },
    { sender: 'user', content: '如何欣赏山水画的意境？' },
    { sender: 'huang', content: '静心品味，感受画面中的气息流动、空间节奏，体会画家寄托的情感和思想。' },
    { sender: 'user', content: '现代人如何创作有意境的山水画？' },
    { sender: 'huang', content: '在传统基础上融入个人体验和现代审美，通过独特视角和表现手法传达当代人的精神追求。' },
  ],
};

// 主题选择与对话状态管理
export default function DialogueClientPage() {
  const storage = useLocalStorage();
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(storage.getProgress());
  // 对话流程状态
  const [currentTopic, setCurrentTopic] = useState<string | null>(null);
  const [dialogueStep, setDialogueStep] = useState(0);
  const [isInPresetDialogue, setIsInPresetDialogue] = useState(false);

  const topics = [
    { id: 1, title: '山水画哲学', description: '道家思想与山水意境', completed: progress.completedLessons >= 1 },
    { id: 2, title: '构图三远', description: '高远、深远、平远', completed: progress.completedLessons >= 2 },
    { id: 3, title: '笔墨技法', description: '皴、擦、点、染', completed: progress.completedLessons >= 3 },
    { id: 4, title: '色彩运用', description: '青绿山水与水墨山水', completed: progress.completedLessons >= 4 },
    { id: 5, title: '意境营造', description: '诗画结合的艺术境界', completed: progress.completedLessons >= 5 },
  ];

  useEffect(() => {
    // 加载对话历史
    const history = storage.getDialogueHistory();
    if (history.length === 0) {
      // 初始欢迎消息
      const initialMessages = [
        { id: '1', sender: 'huang', content: '欢迎来到我的山水世界。我是黄公望，元代画家。今日你想了解山水画的哪些奥秘？', timestamp: new Date().toLocaleTimeString() },
      ];
      setMessages(initialMessages.map(msg => ({ ...msg, id: Date.now().toString() })));
    } else {
      setMessages(history);
    }
  }, []);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    // 用户消息
    const userMessage = {
      sender: 'user' as const,
      content: inputText,
      timestamp: new Date().toLocaleTimeString(),
    };

    // 保存用户消息
    const savedUserMsg = storage.saveDialogueMessage(userMessage);
    setMessages(prev => [...prev, savedUserMsg]);
    setInputText('');
    setIsLoading(true);

    // 模拟AI回复
    setTimeout(() => {
      let aiResponse = '';
      let shouldCompleteLesson = false;

      // 检查是否在预设对话流程中
      if (currentTopic && isInPresetDialogue) {
        const dialogueFlow = PRESET_DIALOGUES[currentTopic as keyof typeof PRESET_DIALOGUES];
        if (dialogueFlow && dialogueStep < dialogueFlow.length) {
          // 获取预设回复
          const nextMessage = dialogueFlow[dialogueStep];
          aiResponse = nextMessage.content;

          // 如果是用户消息，则等待用户输入，否则继续流程
          if (nextMessage.sender === 'huang') {
            // 保存AI回复
            const aiMessage = {
              sender: 'huang' as const,
              content: aiResponse,
              timestamp: new Date().toLocaleTimeString(),
            };
            const savedAiMsg = storage.saveDialogueMessage(aiMessage);
            setMessages(prev => [...prev, savedAiMsg]);

            // 更新对话步骤
            setDialogueStep(prev => prev + 1);

            // 如果下一步是用户消息，则提示用户
            const nextStep = dialogueFlow[dialogueStep + 1];
            if (nextStep && nextStep.sender === 'user') {
              setInputText(nextStep.content);
            }

            // 如果对话即将结束，标记完成课程
            if (dialogueStep + 1 >= dialogueFlow.length - 1) {
              shouldCompleteLesson = true;
            }
          }
        } else {
          // 预设对话结束
          setIsInPresetDialogue(false);
          setCurrentTopic(null);
          setDialogueStep(0);
          // 使用随机回复作为后备
          aiResponse = getRandomResponse();
        }
      } else {
        // 不在预设对话中，使用随机回复
        aiResponse = getRandomResponse();

        // 检查用户输入是否匹配某个主题
        const matchedTopic = topics.find(topic =>
          inputText.toLowerCase().includes(topic.title.toLowerCase()) ||
          inputText.toLowerCase().includes(topic.description.toLowerCase())
        );

        if (matchedTopic && !matchedTopic.completed) {
          // 用户询问某个主题，开始预设对话
          setCurrentTopic(matchedTopic.title);
          setIsInPresetDialogue(true);
          setDialogueStep(0);

          // 从该主题的预设对话开始
          const dialogueFlow = PRESET_DIALOGUES[matchedTopic.title as keyof typeof PRESET_DIALOGUES];
          if (dialogueFlow && dialogueFlow.length > 0) {
            aiResponse = dialogueFlow[0].content;
          }
        }
      }

      // 如果没有从预设对话中获得回复，使用随机回复
      if (!aiResponse) {
        aiResponse = getRandomResponse();
      }

      // 保存AI回复（如果还没有在预设对话中保存）
      if (!isInPresetDialogue || !currentTopic) {
        const aiMessage = {
          sender: 'huang' as const,
          content: aiResponse,
          timestamp: new Date().toLocaleTimeString(),
        };
        const savedAiMsg = storage.saveDialogueMessage(aiMessage);
        setMessages(prev => [...prev, savedAiMsg]);
      }

      setIsLoading(false);

      // 如果应该完成课程，则完成它
      if (shouldCompleteLesson && currentTopic) {
        const topicIndex = topics.findIndex(t => t.title === currentTopic);
        if (topicIndex >= 0 && !topics[topicIndex].completed) {
          const newProgress = storage.completeLesson();
          setProgress(newProgress);
        }
      }
    }, 1000);
  };

  // 随机回复生成器
  const getRandomResponse = () => {
    const aiResponses = [
      '很好。山水画构图讲究"三远"：高远、深远、平远。',
      '高远如山势巍峨，深远如层峦叠嶂，平远如江湖浩渺。',
      '让我以《富春山居图》为例，为你讲解平远构图...',
      '笔墨技法中，皴法最为重要，用以表现山石纹理。',
      '墨分五色：焦、浓、重、淡、清，各有妙用。',
      '山水画不仅是描绘自然，更是表达心境。',
      '建议你先从临摹开始，感受笔触的韵律。',
    ];
    return aiResponses[Math.floor(Math.random() * aiResponses.length)];
  };

  const handleTopicSelect = (topicId: number) => {
    const selectedTopic = topics.find(t => t.id === topicId);
    if (!selectedTopic) return;

    // 设置当前主题和对话状态
    setCurrentTopic(selectedTopic.title);
    setIsInPresetDialogue(true);
    setDialogueStep(0);

    // 获取预设对话流程
    const dialogueFlow = PRESET_DIALOGUES[selectedTopic.title as keyof typeof PRESET_DIALOGUES];
    if (dialogueFlow && dialogueFlow.length > 0) {
      // 自动发送第一条消息（黄公望的起始消息）
      const firstMessage = dialogueFlow[0];
      if (firstMessage.sender === 'huang') {
        // 保存第一条消息
        const aiMessage = {
          sender: 'huang' as const,
          content: firstMessage.content,
          timestamp: new Date().toLocaleTimeString(),
        };
        const savedAiMsg = storage.saveDialogueMessage(aiMessage);
        setMessages(prev => [...prev, savedAiMsg]);

        // 设置对话步骤为1（下一条消息）
        setDialogueStep(1);

        // 如果下一条是用户消息，预填输入框
        const nextMessage = dialogueFlow[1];
        if (nextMessage && nextMessage.sender === 'user') {
          setInputText(nextMessage.content);
        }
      }
    }
  };

  const handleExportData = () => {
    const data = storage.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `时空对话者数据_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ink-light via-white to-mineral-green/5">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧：黄公望形象与信息 */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-6 shadow-lg sticky top-24">
              <div className="text-center">
                <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-ink/20 to-mineral-green/30 flex items-center justify-center mb-4">
                  <div className="text-6xl">👨‍🎨</div>
                </div>
                <h2 className="text-2xl font-serif font-bold text-ink-dark">黄公望</h2>
                <p className="text-ink/60 mt-1">元代画家 | 山水画大师</p>
                <div className="mt-4 p-4 bg-ink/5 rounded-xl">
                  <p className="text-sm text-ink/70">
                    "山水之趣，在乎心境。笔墨之间，自有天地。"
                  </p>
                </div>
              </div>

              {/* 学习主题 */}
              <div className="mt-8">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold text-ink-dark">学习主题</h3>
                  <span className="text-sm text-ink/60">
                    {progress.completedLessons}/{progress.totalLessons}
                  </span>
                </div>
                <div className="space-y-3">
                  {topics.map((topic) => (
                    <div
                      key={topic.id}
                      className={`p-3 rounded-lg border ${topic.completed ? 'bg-mineral-green/10 border-mineral-green/30' : 'bg-ink/5 border-ink/10'}`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{topic.title}</h4>
                          <p className="text-sm text-ink/60">{topic.description}</p>
                        </div>
                        {topic.completed ? (
                          <div className="w-6 h-6 rounded-full bg-mineral-green flex items-center justify-center text-white text-xs">
                            ✓
                          </div>
                        ) : (
                          <button
                            onClick={() => handleTopicSelect(topic.id)}
                            className="w-6 h-6 rounded-full border border-ink/30 hover:bg-ink/10 transition-colors"
                          >
                            +
                          </button>
                        )}
                      </div>
                      {!topic.completed && (
                        <button
                          onClick={() => handleTopicSelect(topic.id)}
                          className="mt-2 w-full py-1.5 text-xs bg-ink-dark text-white rounded-full hover:bg-ink transition-colors"
                        >
                          开始学习
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* 数据管理 */}
              <div className="mt-8">
                <h4 className="text-sm font-medium text-ink/70 mb-3">数据管理</h4>
                <div className="space-y-2">
                  <button
                    onClick={handleExportData}
                    className="w-full py-2 border border-ink/20 rounded-lg text-sm hover:bg-ink/5 transition-colors"
                  >
                    导出对话数据
                  </button>
                  <button
                    onClick={() => {
                      storage.clearDialogueHistory();
                      setMessages([]);
                    }}
                    className="w-full py-2 border border-ink/20 rounded-lg text-sm hover:bg-ink/5 transition-colors"
                  >
                    清空对话记录
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 中间：对话区域 */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 shadow-lg overflow-hidden">
              {/* 对话头部 */}
              <div className="border-b border-ink/10 p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h1 className="text-3xl font-serif font-bold text-ink-dark">与黄公望对话</h1>
                    <p className="text-ink/60 mt-2">通过对话学习山水画的哲学与技法</p>
                  </div>
                  <div className="text-sm text-ink/60">
                    {messages.length} 条消息
                  </div>
                </div>
              </div>

              {/* 对话消息区域 */}
              <div className="p-6 h-[500px] overflow-y-auto space-y-6">
                {messages.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">💬</div>
                    <h3 className="text-xl font-medium text-ink-dark mb-2">开始你的对话</h3>
                    <p className="text-ink/60">向黄公望提问，开始学习山水画艺术</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <DialogueMessage key={message.id} message={message} />
                  ))
                )}
                {isLoading && (
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-mineral-green/20 flex items-center justify-center">
                      👨‍🎨
                    </div>
                    <div className="flex-1">
                      <div className="inline-block px-5 py-3 rounded-2xl bg-white border border-ink/10 rounded-tl-none">
                        <div className="flex gap-2">
                          <div className="w-2 h-2 bg-ink/30 rounded-full animate-pulse"></div>
                          <div className="w-2 h-2 bg-ink/30 rounded-full animate-pulse delay-150"></div>
                          <div className="w-2 h-2 bg-ink/30 rounded-full animate-pulse delay-300"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 输入区域 */}
              <div className="border-t border-ink/10 p-6">
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="输入你的问题或选择回复..."
                    className="flex-1 px-4 py-3 border border-ink/20 rounded-full focus:outline-none focus:ring-2 focus:ring-vermilion/30 focus:border-vermilion"
                    disabled={isLoading}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={isLoading || !inputText.trim()}
                    className="px-6 py-3 bg-ink-dark text-white rounded-full font-medium hover:bg-ink transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? '发送中...' : '发送'}
                  </button>
                </div>

                {/* 快速回复选项 */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    '什么是皴法？',
                    '请讲解《富春山居图》',
                    '水墨与青绿的区别',
                    '如何表现山水意境？',
                    '学习建议',
                    '传统山水画特点',
                  ].map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setInputText(option);
                        setTimeout(() => {
                          const button = document.querySelector('button[onClick*="handleSendMessage"]') as HTMLButtonElement;
                          if (button) button.click();
                        }, 100);
                      }}
                      className="px-4 py-2 border border-ink/20 rounded-full text-sm hover:bg-ink/5 transition-colors"
                      disabled={isLoading}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 知识点侧边栏 */}
            <div className="mt-8 bg-white/80 backdrop-blur-sm rounded-2xl border border-ink/10 p-6">
              <h3 className="text-xl font-semibold text-ink-dark mb-4">本课知识点</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-vermilion/5 rounded-xl">
                  <h4 className="font-semibold text-vermilion">三远构图</h4>
                  <p className="text-sm text-ink/70 mt-2">中国山水画特有的空间表现方法，包括高远、深远、平远。</p>
                </div>
                <div className="p-4 bg-mineral-green/5 rounded-xl">
                  <h4 className="font-semibold text-mineral-green">山水意境</h4>
                  <p className="text-sm text-ink/70 mt-2">通过画面传达超越视觉的精神境界，体现道家天人合一思想。</p>
                </div>
                <div className="p-4 bg-mineral-blue/5 rounded-xl">
                  <h4 className="font-semibold text-mineral-blue">笔墨技法</h4>
                  <p className="text-sm text-ink/70 mt-2">皴、擦、点、染等基本笔法，墨分五色：焦、浓、重、淡、清。</p>
                </div>
                <div className="p-4 bg-mineral-yellow/5 rounded-xl">
                  <h4 className="font-semibold text-mineral-yellow">诗画结合</h4>
                  <p className="text-sm text-ink/70 mt-2">题诗与画面相得益彰，文学与视觉艺术的高度融合。</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}