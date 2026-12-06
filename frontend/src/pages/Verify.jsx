import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { formatResult } from "../format";

export default function Verify() {
  const [did, setDid] = useState(1);
  const [data, setData] = useState(null);
  const [kind, setKind] = useState("会话册");
  const [proj, setProj] = useState("甲在线且遗言已附着");
  const [msg, setMsg] = useState("");
  const [sp] = useSearchParams();
  const keep = sp.get("listen") === "keep";
  const load = async () => setData(await api.verify(did));
  useEffect(() => { load().catch(console.error); }, [did]);
  const save = async () => {
    setMsg(formatResult(await api.setVerify({ 端ID: did, 种类: kind, 投影: proj })));
    await load();
  };
  return (
    <div>
      <h1>互证屏</h1>
      <p className="lead">
        会话册投影与收条实测对照。投影写什么，实测按在线/在途/收条当场算。
        主题再欠听法：<b>{data?.主题再欠听法 || "历史索引"}</b>
        {keep && "（跨页保持，未丢失）"}。听法与主题索引取自真实表，投影可撒谎、这两者不撒谎。
      </p>
      <div className="row">
        <label>端ID<input type="number" value={did} onChange={(e) => setDid(+e.target.value || 1)} /></label>
        <label>种类<input value={kind} onChange={(e) => setKind(e.target.value)} /></label>
        <label>投影<input value={proj} onChange={(e) => setProj(e.target.value)} style={{ minWidth: 260 }} /></label>
        <button onClick={save}>写投影</button>
        <button className="secondary" onClick={load}>刷新</button>
        <Link to="/receipts?listen=keep">去收条栏（保持听法）</Link>
        <Link to="/deliveries?listen=keep">去投递廊（保持听法）</Link>
      </div>
      {data && (
        <div className="kpi">
          <div className="cell"><div className="n">{data.在线}</div><div className="l">在线</div></div>
          <div className="cell"><div className="n">{data.在途}</div><div className="l">在途</div></div>
          <div className="cell"><div className="n">{data.收条数}</div><div className="l">收条数</div></div>
          <div className="cell"><div className="n" style={{ fontSize: 16 }}>{data.主题再欠听法}</div><div className="l">主题再欠听法</div></div>
          <div className="cell"><div className="n" style={{ fontSize: 16 }}>{data.实测}</div><div className="l">实测串</div></div>
        </div>
      )}
      <h2 style={{ fontSize: 16, marginTop: 16 }}>历史收条主题索引（裁决权威）</h2>
      <div className="panel">
        <table>
          <thead><tr><th>主题</th><th>成功张数</th><th>首单</th><th>末单</th><th>最早</th><th>最近</th></tr></thead>
          <tbody>
            {(data?.主题索引 || []).length === 0 && <tr><td colSpan={6}>暂无</td></tr>}
            {(data?.主题索引 || []).map((x) => (
              <tr key={x.topic}>
                <td>{x.topic}</td><td>{x.success_count}</td>
                <td>{x.first_receipt_id}</td><td>{x.last_receipt_id}</td>
                <td>{x.first_at}</td><td>{x.last_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 style={{ fontSize: 16, marginTop: 16 }}>投影（可与实测不一致，不作唯一权威）</h2>
      <div className="panel">
        <table>
          <thead><tr><th>ID</th><th>种类</th><th>投影</th><th>时间</th></tr></thead>
          <tbody>
            {(data?.投影列表 || []).map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td><td>{p.kind}</td><td>{p.projection}</td><td>{p.at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {msg && <div className="msg">{msg}</div>}
    </div>
  );
}
