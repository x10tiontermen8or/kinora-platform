#!/usr/bin/env python3
"""
KINORA Offline Anti-Sybil Graph Cycle Detector (Python 3 stdlib only).

Reads a JSON array of credit transactions (each with user_id, counterparty_id, amount)
and detects directed circular transfer rings (e.g. A -> B -> C -> A) that may indicate
wash-trading or credit farming.

Usage:
    python scripts/analytics/fraud_graph_check.py ledger_export.json
"""
from __future__ import annotations

import json
import sys
from collections import defaultdict
from pathlib import Path


def detect_cycles(transactions: list[dict], max_len: int = 4) -> list[list[str]]:
    adj: dict[str, set[str]] = defaultdict(set)
    for tx in transactions:
        amt = int(tx.get("amount", 0))
        if amt < 0 and tx.get("user_id") and tx.get("counterparty_id"):
            adj[str(tx["user_id"])].add(str(tx["counterparty_id"]))

    found: set[tuple[str, ...]] = set()

    def dfs(start: str, current: str, path: list[str]) -> None:
        if len(path) > max_len:
            return
        for nxt in adj.get(current, ()):
            if nxt == start and len(path) >= 2:
                # Canonicalize rotation so each ring is reported once
                min_i = path.index(min(path))
                canon = tuple(path[min_i:] + path[:min_i])
                found.add(canon)
            elif nxt not in path:
                dfs(start, nxt, path + [nxt])

    for node in list(adj.keys()):
        dfs(node, node, [node])

    return [list(c) for c in sorted(found)]


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python scripts/analytics/fraud_graph_check.py <ledger.json>")
        return 1
    path = Path(sys.argv[1])
    data = json.loads(path.read_text(encoding="utf-8"))
    txs = data if isinstance(data, list) else data.get("credit_transactions", [])
    cycles = detect_cycles(txs)
    print(json.dumps({"transactions_scanned": len(txs), "rings_detected": len(cycles), "rings": cycles}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
