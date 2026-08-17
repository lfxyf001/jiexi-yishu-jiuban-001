import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Gemini SDK correctly for 2.x
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Middlewares
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

app.post("/api/analyze", async (req, res) => {
  try {
    const { image, description, specifiedIp, model: clientModel, mimeType, targetLength } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      console.error("[API Error]: GEMINI_API_KEY is missing");
      return res.status(500).json({ 
        error: "配置错误", 
        details: "服务器未配置 API Key，请在 AI Studio 设置中添加 GEMINI_API_KEY。" 
      });
    }

    if (!image) {
      console.error("[API Error]: No image data received");
      return res.status(400).json({ error: "未接收到图片数据" });
    }

    console.log(`[API] Received analysis request. Image size: ${Math.round(image.length / 1024)} KB`);

    // Mapping to correct model identifiers
    const selectedModelName = clientModel === '3.1' ? "gemini-3.1-flash-lite" : "gemini-3.7-flash";
    console.log(`[API] Start analysis with model: ${selectedModelName}`);

    const lengthInstruction = targetLength 
      ? `### 🚨 独立篇幅极致化指令 (INDEPENDENT DEPTH MODE) 🚨
这是最高优先级的指令：用户要求每一个分析模块和每一个提示词版本都必须具备极高的独立字数。
1. **单项独立达标**：严禁按总字数百分比分配内容。如果用户选择 ${targetLength}字，意味着以下每一个字段都必须**独立**向 **${Math.floor(targetLength * 0.8)}字** 以上的目标撰写：
   - [subject (主体拆解)]
   - [technique (绘画技巧)]
   - [analysis (综合评价)]
   - [prompts (精选AI提示词的每一个Version)]
   - [extraPrompts (大师级优化提示词的每一个Version)]
2. **深度要求**：每一项分析和每一个提示词都必须像一篇独立的艺术论文或超长视觉说明书。描述必须深入到笔触的压感、材质的分子级反射、光线的物理折射逻辑、渲染引擎的特定噪点控制算法。
3. **严禁列表与压缩**：严禁使用 Bullet points 或短句。必须由排版优雅、信息量爆炸的长段落组成。提示词必须极其繁琐，包含海量参数。`
      : `### 标准深度要求 (PRO MODE)
1. 详尽程度：每个分析字段和提示词必须包含专业且极详尽的内容。
2. 核心指标：主要分析项和提示词应独立产出至少 500 字以上的深度内容。`;

    const systemInstruction = `你是顶级艺术评论家、画画风格分析专家和AI绘画提示词大师。

${lengthInstruction}

**核心输出规则**:
1. **双语并重**: 所有字段 (ip, style, subject, technique, analysis, tips) 必须包含英文 (en) 和中文 (zh) 两个版本。
2. **极致提示词**: Version B 提示词必须是“超长篇”的。如果是高字数模式（如 2000字以上），Version B 提示词本身就必须是一个包含数百个专业词汇、材质参数和光学指令的超级长文本，严禁简略。
3. **识别义务**: 尽全力识别角色或作品 IP。

请严格输出符合定义的 JSON 结构。内容必须极度丰满、专业、深邃。对于高字数请求，每一个分析字段和提示词字段都必须展现出惊人的信息量和厚度。严禁截断或简化任何字段。`;

    console.log(`[API] Calling Gemini API (${selectedModelName})...`);
    const response = await ai.models.generateContent({
      model: selectedModelName,
      contents: [
        {
          parts: [
            {
              inlineData: {
                data: image,
                mimeType: mimeType || "image/jpeg",
              },
            },
            {
              text: `请根据系统指令分析这张图片并生成报告。
              用户指定IP: ${specifiedIp || "无"}, 场景描述: ${description || "无"}`
            }
          ]
        }
      ],
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        maxOutputTokens: 8192,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ip: { 
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING, description: "Brief English identification." },
                zh: { type: Type.STRING, description: "简短中文识别。" }
              }
            },
            style: { 
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING, description: `Comprehensive art style analysis. MUST be a long-form professional essay.` },
                zh: { type: Type.STRING, description: `极详尽的艺术风格分析长文。必须包含深度的艺术流派探讨和风格解构。` }
              }
            },
            subject: { 
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING, description: `Deep, long-form subject deconstruction. Aim for maximum word count independently.` },
                zh: { type: Type.STRING, description: `极深度、长篇幅的画面主体拆解。必须独立达到深度长文标准，涵盖所有微观细节。` }
              }
            },
            technique: { 
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING, description: `Advanced, long-form technical analysis (lighting, brushwork). Aim for maximum word count independently.` },
                zh: { type: Type.STRING, description: `极深度、长篇幅的绘画技巧分析。必须以专业艺术评论的厚度来独立撰写，深度解构光影与笔法。` }
              }
            },
            analysis: { 
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING, description: `Holistic, long-form artistic evaluation. Aim for maximum word count independently.` },
                zh: { type: Type.STRING, description: `极深度、长篇幅的全方位综合艺术评价。必须包含深厚的艺术造诣和洞察力，独立成篇。` }
              }
            },
            tips: { 
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING, description: "Practical prompt engineering tips." },
                zh: { type: Type.STRING, description: "实用的提示词编写建议。" }
              }
            },
            prompts: {
              type: Type.ARRAY,
              description: "Must contain at least 2 highly detailed variations for Version A and Version B.",
              items: {
                type: Type.OBJECT,
                properties: {
                  variations: {
                    type: Type.ARRAY,
                    minItems: 2,
                    maxItems: 2,
                    description: "Strictly 2 variations: [0] is Version A, [1] is Version B.",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        en: { type: Type.STRING, description: "Extremely long English prompt. MUST aim for maximum word count independently." },
                        zh: { type: Type.STRING, description: "超长篇中文提示词。每一个版本都必须独立向高字数目标撰写，包含极其繁琐的细节。" }
                      }
                    }
                  }
                }
              }
            },
            extraPrompts: {
              type: Type.ARRAY,
              description: "Must contain 2 master-level optimized variations.",
              items: {
                type: Type.OBJECT,
                properties: {
                  variations: {
                    type: Type.ARRAY,
                    minItems: 2,
                    maxItems: 2,
                    description: "Strictly 2 variations: [0] is Version A, [1] is Version B.",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        en: { type: Type.STRING, description: "Master-level English prompt with extreme detail. MUST aim for maximum word count independently." },
                        zh: { type: Type.STRING, description: "大师级中文优化提示词。必须独立产出极其海量、细节过载的超长文本。" }
                      }
                    }
                  }
                }
              }
            }
          },
          required: ["ip", "style", "subject", "technique", "analysis", "tips", "prompts", "extraPrompts"]
        }
      }
    });

    if (!response.text) {
      throw new Error("模型未返回任何文本内容");
    }

    const data = JSON.parse(response.text);
    console.log(`[API] Analysis completed successfully for ${data.ip?.zh || "unknown IP"}`);
    res.json(data);
  } catch (error: any) {
    console.error("[API Error]:", error);
    res.status(500).json({ 
      error: "分析失败", 
      details: error.message || "由于生成的分析篇幅过长或模型并发限制，请求未能完成。请尝试刷新重试或减小分析篇幅。",
      code: error.status || "UNKNOWN_ERROR"
    });
  }
});

// Serve frontend
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
  
  // Set server timeout to 5 minutes for long-running AI analysis
  server.timeout = 300000;
}

startServer();
