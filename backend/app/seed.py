from __future__ import annotations
from datetime import datetime, timezone
from app.db import db, init_schema


def now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def seed_if_empty() -> None:
    with db() as conn:
        init_schema(conn)
        n = conn.execute("SELECT COUNT(*) AS c FROM devices").fetchone()["c"]
        if n:
            return
        t = now()
        conn.executemany(
            "INSERT INTO devices(id, name, site, active) VALUES (?,?,?,?)",
            [
                (1, "边端甲", "仓东", "是"),
                (2, "边端乙", "仓西", "是"),
                (3, "边端丙", "仓北", "是"),
            ],
        )
        conn.execute(
            "INSERT INTO policy(id, ttl_sec, auto_fire, void_on_reconnect, freeze) VALUES (1, 300, '是', '否', '否')"
        )
        conn.execute(
            "INSERT INTO sessions(id, device_id, client_id, state, attached_will_id, opened_at) VALUES (1, 1, 'cli-jia-01', '在线', NULL, ?)",
            (t,),
        )
        conn.execute(
            "INSERT INTO sessions(id, device_id, client_id, state, attached_will_id, opened_at) VALUES (2, 2, 'cli-yi-01', '在线', NULL, ?)",
            (t,),
        )
        conn.execute(
            "INSERT INTO wills(id, device_id, session_id, topic, payload, qos, retain, state, at) VALUES (1, 1, 1, 'edge/jia/lwt', 'offline-jia', 1, '否', '已附着', ?)",
            (t,),
        )
        conn.execute("UPDATE sessions SET attached_will_id=1 WHERE id=1")
        conn.execute(
            "INSERT INTO verify_proj(id, device_id, kind, projection, at) VALUES (1, 1, '会话册', '甲在线且遗言已附着', ?)",
            (t,),
        )
        conn.execute(
            "INSERT INTO events(device_id, kind, detail, at) VALUES (1, '种子', '会话甲附着遗言格1', ?)",
            (t,),
        )



def ensure_mines_14() -> None:
    """hist-replay 底座：edge/jia/hist-t 已存在成功收条（历史收条主题索引可见）。

    冲投/半投收口现在会读 topic_receipt_index 并按规钉 topic_replay_listen 裁决，
    同主题再欠不再无条件成功。这里只负责把历史行种好，不替冲投路径做决定。
    """
    from app.db import db
    from app.services.common import now
    with db() as conn:
        # 显式把主题再欠听法钉成历史索引，冷启动后听法确定（缺省也按历史索引，这里落库可读回）。
        conn.execute(
            "UPDATE policy SET topic_replay_listen='历史索引' WHERE id=1"
        )

        # 幂等：hist-t 历史底座只种一次，冷重启不得再追加，保证历史行数稳定。
        exists = conn.execute(
            "SELECT COUNT(*) AS c FROM deliveries WHERE device_id=1 AND topic='edge/jia/hist-t' AND reason='hist-mine'"
        ).fetchone()["c"]
        if exists:
            return

        # 历史成功主题：已投 delivery + OK 收条，会进 topic_receipt_index 视图。
        now_s = now()
        conn.execute(
            "INSERT INTO wills(device_id, session_id, topic, payload, qos, retain, state, at) VALUES (?,?,?,?,?,?,?,?)",
            (1, 1, "edge/jia/hist-t", "hist", 1, "否", "已投", now_s),
        )
        wid = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
        conn.execute(
            "INSERT INTO deliveries(will_id, session_id, device_id, topic, payload, state, reason, at) VALUES (?,?,?,?,?,?,?,?)",
            (wid, 1, 1, "edge/jia/hist-t", "hist", "已投", "hist-mine", now_s),
        )
        did = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
        conn.execute(
            "INSERT INTO receipts(delivery_id, code, detail, at) VALUES (?,?,?,?)",
            (did, "OK", "hist-mine", now_s),
        )

    # end ensure_mines_14

# boot hook
_orig_seed_if_empty = seed_if_empty

def seed_if_empty() -> None:
    _orig_seed_if_empty()
    ensure_mines_14()
