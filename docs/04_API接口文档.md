# 04_API接口文档

阶段 1 只实现健康检查接口：

```text
GET /api/health
```

返回统一成功结构：

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "multi-brand-agent-mvp"
  },
  "message": "ok"
}
```

后续接口预留方向包括选型提交、推荐结果、线索提交、销售反馈、诊断结果和埋点上报。
