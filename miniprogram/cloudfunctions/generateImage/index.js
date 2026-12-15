const cloud = require("wx-server-sdk");
const https = require("https");
const http = require("http");
cloud.init({env: cloud.DYNAMIC_CURRENT_ENV});

function postJson(endpoint, headers, body) {
  return new Promise((resolve,reject)=>{
    const url = new URL(endpoint);
    const transport = url.protocol === "https:" ? https : http;
    const req = transport.request(url,{method:"POST",headers:{"Content-Type":"application/json",...headers}},res=>{
      let raw="";
      res.setEncoding("utf8");
      res.on("data",chunk=>raw+=chunk);
      res.on("end",()=>{
        let data;
        try { data=JSON.parse(raw); } catch(e) { return reject(new Error("绘画服务返回了无法识别的数据")); }
        if(res.statusCode<200 || res.statusCode>=300) return reject(new Error((data.error && data.error.message) || data.message || "绘画服务请求失败"));
        resolve(data);
      });
    });
    req.setTimeout(120000,()=>req.destroy(new Error("绘画请求超时，请稍后重试")));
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
  const endpoint = process.env.IMAGE_API_URL;
  const apiKey = process.env.IMAGE_API_KEY;
  const model = process.env.IMAGE_MODEL || "gpt-image-1";
  if(!endpoint || !apiKey) return {ok:false,message:"云函数尚未配置图像服务。请管理员设置 IMAGE_API_URL 和 IMAGE_API_KEY。"};
  try {
    const result = await postJson(endpoint,{"Authorization":"Bearer "+apiKey},{model,prompt:prompt+"。艺术风格："+style+"。画面比例："+ratio,n:1,size:ratio==="1:1"?"1024x1024":ratio==="3:4"?"1024x1536":"1536x1024"});
    const item = result.data && result.data[0];
    if(item && item.url) return {ok:true,imageUrl:item.url};
    if(item && item.b64_json) return {ok:false,message:"服务返回了Base64图片；当前版本请使用返回图片URL的兼容接口。"};
    return {ok:false,message:"绘画服务没有返回可用的图片URL。"};
  } catch(error) {
    console.error("generateImage failed",error);
    return {ok:false,message:error.message || "图像生成失败，请稍后重试。"};
  }
};