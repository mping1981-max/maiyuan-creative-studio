const cloud = require("wx-server-sdk");
const https = require("https");
const crypto = require("crypto");
cloud.init({env: cloud.DYNAMIC_CURRENT_ENV});

function postJson(endpoint, headers, body) {
  return new Promise((resolve,reject)=>{
    const req = https.request(endpoint,{method:"POST",headers:{"Content-Type":"application/json",...headers}},res=>{
      let raw="";
      res.setEncoding("utf8");
      res.on("data",chunk=>raw+=chunk);
      res.on("end",()=>{
        let data;
        try { data=JSON.parse(raw); } catch(e) { return reject(new Error("OpenAI返回了无法识别的数据")); }
        if(res.statusCode<200 || res.statusCode>=300) {
          const message = data.error && data.error.message;
          return reject(new Error(message || "OpenAI图像生成请求失败（HTTP "+res.statusCode+"）"));
        }
        resolve(data);
      });
    });
    req.setTimeout(180000,()=>req.destroy(new Error("图片生成超时，请稍后重试")));
    req.on("error",reject);
    req.write(JSON.stringify(body));
    req.end();
  });
}

exports.main = async (event) => {
  const prompt = String(event.prompt || "").trim();
  const style = String(event.style || "梦幻插画").slice(0,40);
  const ratio = String(event.ratio || "1:1");
  if(!prompt || prompt.length>500) return {ok:false,message:"创作描述不能为空，且不能超过500字。"};
  if(!["1:1","3:4","16:9"].includes(ratio)) return {ok:false,message:"暂不支持该画面比例。"};

  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.5-flare";
  if(!apiKey) return {ok:false,message:"云函数尚未配置OPENAI_API_KEY，请管理员在云函数环境变量中设置。"};

  const size = ratio==="1:1" ? "1024x1024" : ratio==="3:4" ? "1024x1536" : "1536x1024";
  const fullPrompt = prompt+"。艺术风格："+style+"。构图比例："+ratio+"。画面完整、主体清晰、细节丰富。";
  try {
    const result = await postJson("https://api.openai.com/v1/images/generations",{"Authorization":"Bearer "+apiKey},{
      model,
      prompt:fullPrompt,
      n:1,
      size,
      quality:"medium",
      output_format:"png"
    });
    const encoded = result.data && result.data[0] && result.data[0].b64_json;
    if(!encoded) return {ok:false,message:"OpenAI没有返回图片数据，请稍后重试。"};

    const imageBuffer = Buffer.from(encoded,"base64");
    if(!imageBuffer.length) return {ok:false,message:"生成的图片数据为空。"};
    const cloudPath = "ai-creations/"+new Date().toISOString().slice(0,10)+"/"+crypto.randomBytes(12).toString("hex")+".png";
    const uploaded = await cloud.uploadFile({cloudPath,fileContent:imageBuffer});
    const temp = await cloud.getTempFileURL({fileList:[uploaded.fileID]});
    const imageUrl = temp.fileList && temp.fileList[0] && temp.fileList[0].tempFileURL;
    if(!imageUrl) return {ok:false,message:"图片已生成，但获取预览地址失败，请检查云存储配置。"};
    return {ok:true,imageUrl,fileID:uploaded.fileID,model};
  } catch(error) {
    console.error("OpenAI image generation failed",error);
    return {ok:false,message:error.message || "图片生成失败，请检查服务配置。"};
  }
};