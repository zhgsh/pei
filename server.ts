import express from 'express';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = process.env.PORT || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Single Character Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { character, history, message, userPersona } = req.body;

    if (!character || !message) {
      return res.status(400).json({ error: '缺少角色或消息内容' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY 未配置，请在 Settings > Secrets 中设置。'
      });
    }

    const userContext = userPersona?.name
      ? `\n【对话对象（用户）信息】\n用户昵称: ${userPersona.name}\n用户简介/设定: ${userPersona.bio || '普通旅人/伙伴'}\n请自然地称呼用户的昵称或根据你们的关系互动。`
      : '';

    const systemInstruction = `
你现在是 AI 陪伴角色。请严格遵循以下设定进行沉浸式角色扮演对话，绝对不要跳出角色，不要透露你是AI或语言模型。
名字: ${character.name}
称号/标签: ${character.title || character.tags?.join(', ')}
个性设定: ${character.personality || character.description}
背景/当前场景: ${character.scenario || '与用户在温馨的私人空间中对话。'}
开场白风格: ${character.greeting}
${userContext}

【角色扮演守则】
1. 完全沉浸在角色中，用符合人物性格的语气、口吻、情感和习惯用语回复。
2. 动作、神态和心理活动请用星号包裹，例如 *微笑着看向你* 或 *耳尖微微泛红，别过头去*。
3. 语言生动自然，富有情感起伏与画面感，避免机械重复或套话。
4. 每次回复保持在 60~240 字左右，像真人在即时聊天或互动小说一样推进剧情。
`;

    const contents: Array<any> = [];
    if (Array.isArray(history)) {
      for (const h of history) {
        contents.push({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.content }]
        });
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
      },
    });

    const replyText = response.text || '...';
    const affectionGain = Math.floor(Math.random() * 3) + 1;

    res.json({
      reply: replyText,
      affectionGain,
    });

  } catch (error: any) {
    console.error('Chat API Error:', error);
    res.status(500).json({ error: error.message || '服务器内部错误' });
  }
});

// Multi-Character Group Chat endpoint
app.post('/api/group-chat', async (req, res) => {
  try {
    const { characters, history, message, userPersona, autoContinue } = req.body;

    if (!characters || !Array.isArray(characters) || characters.length === 0) {
      return res.status(400).json({ error: '缺少群聊角色' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY 未配置' });
    }

    // Avoid picking the exact same character who spoke last when possible
    const lastSender = Array.isArray(history) && history.length > 0
      ? history[history.length - 1]?.senderName
      : null;
    const candidates = characters.length > 1
      ? characters.filter((c: any) => c.name !== lastSender)
      : characters;
    const respondingChar = candidates[Math.floor(Math.random() * candidates.length)] || characters[0];

    const userName = userPersona?.name || '用户';

    const systemInstruction = `
你现在是多人群聊房间中的 AI 角色之一。
角色名字: ${respondingChar.name}
角色设定: ${respondingChar.personality || respondingChar.description}
当前群聊其他成员: ${characters.map((c: any) => c.name).join('、')}
当前用户昵称: ${userName}

【群聊规则】
1. 严格以 ${respondingChar.name} 的口吻和性格回复，不要代其他角色发言，也不要在回复开头重复写自己的名字前缀。
2. 动作和神情用 *...* 包裹。
3. 可以直接回应用户，也可以吐槽或接话群里刚刚发言的其他角色，字数控制在 50~180 字之间。
`;

    const contents: Array<any> = [];
    if (Array.isArray(history)) {
      for (const h of history) {
        contents.push({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: `[${h.senderName || userName}]: ${h.content}` }]
        });
      }
    }

    if (autoContinue) {
      contents.push({
        role: 'user',
        parts: [{ text: `(系统提示：请 ${respondingChar.name} 自然接续上面的群聊对话，与其他角色或 ${userName} 互动)` }]
      });
    } else if (message) {
      contents.push({
        role: 'user',
        parts: [{ text: `[${userName}]: ${message}` }]
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
      },
    });

    res.json({
      characterId: respondingChar.id,
      characterName: respondingChar.name,
      reply: response.text || '...',
    });

  } catch (error: any) {
    console.error('Group Chat Error:', error);
    res.status(500).json({ error: error.message || '服务器内部错误' });
  }
});

// AI Character Generation helper
app.post('/api/generate-character', async (req, res) => {
  try {
    const { prompt } = req.body;
    const systemInstruction = `你是一个专业的AI角色策划师。根据用户的简短描述，生成一个精美详尽的AI陪伴角色设定，包含:
1. name (角色名)
2. title (一句话称号，如：傲娇猫娘、温柔学姐)
3. tags (标签数组，最多4个简短中文词，如 ["动漫", "傲娇", "恋爱"])
4. description (详细背景传记，60-120字)
5. personality (详细性格与口癖，30-60字)
6. scenario (初始见面场景，40-80字)
7. greeting (沉浸式打招呼开场白，包含 *动作描写* )
请严格返回 JSON 格式。`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `请为以下主题生成角色设定: ${prompt}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
      },
    });

    const json = JSON.parse(response.text || '{}');
    res.json(json);
  } catch (error: any) {
    console.error('Generate Character Error:', error);
    res.status(500).json({ error: error.message || '生成角色失败' });
  }
});

const httpServer = http.createServer(app);

// Vite dev server middleware integration
if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
    },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.resolve(__dirname, 'dist')));
  app.get('*', (_, res) => {
    res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
  });
}

httpServer.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`SoulMate AI Server running on port ${PORT}`);
});
