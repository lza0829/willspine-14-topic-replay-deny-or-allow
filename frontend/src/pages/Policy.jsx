import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { formatResult } from "../format";

export default function Policy() {
  const [pol, setPol] = useState(null);
  const [ttl, setTtl] = useState(300);
  const [auto, setAuto] = useState("是");
  const [voidR, setVoidR] = useState("否");
  const [freeze, setFreeze] = useState("否");
  const [listen, setListen] = useState("历史索引");
  const [index, setIndex] = useState([]);
  const [msg, setMsg] = useState("");
  const load = async () => {
    const p = await api.policy();
    setPol(p);
    setTtl(p.ttl_sec);
    setAuto(p.auto_fire);
    setVoidR(p.void_on_reconnect);
    setFreeze(p.freeze);
    setListen(p.topic_replay_listen || "历史索引");
    setIndex((await api.topicIndex(1)).列表 || []);
  };
  useEffect(() => { load().catch(console.error); }, []);
  const save = async () => {
    // 主题再欠听法随规钉一起落库，保存后可读回；冲投/半投收口按此裁决。
    setMsg(formatResult(await api.setPolicy({
      TTL秒: ttl, 自动投递: auto, 重连作废: voidR, 冻结: freeze,
      主题再欠听法: listen,
    })));
    await load();
  };
  return (
    <div>
      <h1>规钉页</h1>
      <p className="lead">
        遗嘱 TTL、异常是否自动投递、重连是否作废、全局冻结。半投途会把当时快照钉住。
        「主题再欠听法」决定同主题再次附着后异常冲投听谁：历史索引（已送达禁再欠）或当前义务（新附着允许再欠）。
      </p>
      <div className="row">
        <label>TTL秒<input type="number" value={ttl} onChange={(e) => setTtl(+e.target.value || 0)} /></label>
        <label>自动投递
          <select value={auto} onChange={(e) => setAuto(e.target.value)}>
            <option value="是">是</option><option value="否">否</option>
          </select>
        </label>
        <label>重连作废
          <select value={voidR} onChange={(e) => setVoidR(e.target.value)}>
            <option value="否">否</option><option value="是">是</option>
          </select>
        </label>
        <label>冻结
          <select value={freeze} onChange={(e) => setFreeze(e.target.value)}>
            <option value="否">否</option><option value="是">是</option>
          </select>
        </label>
        <label>主题再欠听法
          <select value={listen} onChange={(e) => setListen(e.target.value)}>
            <option value="历史索引">历史索引（已送达禁再欠）</option>
            <option value="当前义务">当前义务（新附着允再欠）</option>
          </select>
        </label>
        <button onClick={save}>保存</button>
        <button className="secondary" onClick={load}>刷新</button>
      </div>
      {pol && (
        <div className="kpi">
          <div className="cell"><div className="n">{pol.ttl_sec}</div><div className="l">TTL秒</div></div>
          <div className="cell"><div className="n">{pol.auto_fire}</div><div className="l">自动投递</div></div>
          <div className="cell"><div className="n">{pol.void_on_reconnect}</div><div className="l">重连作废</div></div>
          <div className="cell"><div className="n">{pol.freeze}</div><div className="l">冻结</div></div>
          <div className="cell"><div className="n">{pol.topic_replay_listen || "历史索引"}</div><div className="l">主题再欠听法</div></div>
        </div>
      )}

      <h2 style={{ fontSize: 16, marginTop: 20 }}>历史收条主题索引（端1·冲投裁决依据）</h2>
      <div className="panel">
        <table>
          <thead><tr><th>主题</th><th>成功张数</th><th>首张收条</th><th>末张收条</th><th>最早时间</th><th>最近时间</th></tr></thead>
          <tbody>
            {index.length === 0 && <tr><td colSpan={6}>暂无成功收条</td></tr>}
            {index.map((x) => (
              <tr key={x.device_id + ":" + x.topic}>
                <td>{x.topic}</td>
                <td>{x.success_count}</td>
                <td>{x.first_receipt_id}</td>
                <td>{x.last_receipt_id}</td>
                <td>{x.first_at}</td>
                <td>{x.last_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="lead" style={{ marginTop: 8 }}>
        旁读互达：<Link to="/receipts?listen=keep">收条栏</Link> ·{" "}
        <Link to="/deliveries?listen=keep">投递廊</Link> ·{" "}
        <Link to="/verify?listen=keep">互证屏</Link>
      </p>
      {msg && <div className="msg">{msg}</div>}
    </div>
  );
}
