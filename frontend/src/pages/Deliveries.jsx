import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { formatResult } from "../format";

export default function Deliveries() {
  const [did, setDid] = useState(1);
  const [list, setList] = useState([]);
  const [tid, setTid] = useState(1);
  const [msg, setMsg] = useState("");
  const [listen, setListen] = useState("");
  const [sp] = useSearchParams();
  const keep = sp.get("listen") === "keep";
  const load = async () => {
    setList((await api.deliveries(did)).列表 || []);
    setListen((await api.topicIndex(did)).听法 || "");
  };
  useEffect(() => {
    const q = sp.get("tid");
    if (q) setTid(+q || 1);
  }, [sp]);
  useEffect(() => { load().catch(console.error); }, [did]);
  const flush = async () => {
    setMsg(formatResult(await api.flush({ 投递ID: tid })));
    await load();
  };
  const voidD = async () => {
    setMsg(formatResult(await api.voidD({ 投递ID: tid, 原因: "人工作废" })));
    await load();
  };
  return (
    <div>
      <h1>投递廊</h1>
      <p className="lead">
        异常断开触发的遗言投递队列。可冲成已投，也可作废。
        当前主题再欠听法：<b>{listen || "历史索引"}</b>
        {keep && "（跨页保持，未丢失）"}。历史索引档下同主题已有成功收条时，冲投会被「再欠拦截」且失败迹引用历史单号。
      </p>
      <div className="row">
        <label>端ID<input type="number" value={did} onChange={(e) => setDid(+e.target.value || 1)} /></label>
        <label>投递ID<input type="number" value={tid} onChange={(e) => setTid(+e.target.value || 1)} /></label>
        <button onClick={flush}>冲投</button>
        <button className="secondary" onClick={voidD}>作废</button>
        <button className="secondary" onClick={load}>刷新</button>
        <Link to="/receipts?listen=keep">去收条栏（保持听法）</Link>
        <Link to="/policy?listen=keep">去规钉页（保持听法）</Link>
      </div>
      <div className="panel">
        <table>
          <thead><tr><th>ID</th><th>遗言</th><th>会话</th><th>主题</th><th>状态</th><th>原因</th><th>时间</th></tr></thead>
          <tbody>
            {list.map((d) => (
              <tr key={d.id} style={d.state === "待投" ? undefined : { opacity: 0.75 }}>
                <td>{d.id}</td><td>{d.will_id}</td><td>{d.session_id}</td>
                <td>{d.topic}</td><td>{d.state}</td><td>{d.reason}</td><td>{d.at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {msg && <div className="msg" style={{ whiteSpace: "pre-wrap" }}>{msg}</div>}
    </div>
  );
}
