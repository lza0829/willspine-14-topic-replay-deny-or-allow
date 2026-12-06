import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";

export default function Receipts() {
  const [did, setDid] = useState(1);
  const [list, setList] = useState([]);
  const [listen, setListen] = useState("");
  const [sp] = useSearchParams();
  const keep = sp.get("listen") === "keep";
  const load = async () => {
    setList((await api.receipts(did)).列表 || []);
    setListen((await api.topicIndex(did)).听法 || "");
  };
  useEffect(() => { load().catch(console.error); }, [did]);
  return (
    <div>
      <h1>收条栏</h1>
      <p className="lead">
        投递成功后落下的收条。互证屏会拿这里的实测跟会话册投影对。
        当前主题再欠听法：<b>{listen || "历史索引"}</b>
        {keep && "（跨页保持，未丢失）"}
      </p>
      <div className="row">
        <label>端ID<input type="number" value={did} onChange={(e) => setDid(+e.target.value || 1)} /></label>
        <button className="secondary" onClick={load}>刷新</button>
        <Link to="/deliveries?listen=keep">去投递廊（保持听法）</Link>
        <Link to="/policy?listen=keep">去规钉页（保持听法）</Link>
        <Link to="/verify?listen=keep">去互证屏（保持听法）</Link>
      </div>
      <div className="panel">
        <table>
          <thead><tr><th>ID</th><th>投递ID</th><th>主题</th><th>码</th><th>明细</th><th>时间</th></tr></thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td><Link to={"/deliveries?listen=keep&tid=" + r.delivery_id}>{r.delivery_id}</Link></td>
                <td>{r.topic}</td>
                <td>{r.code}</td>
                <td>{r.detail}</td>
                <td>{r.at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
