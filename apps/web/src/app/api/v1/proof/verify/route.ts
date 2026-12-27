import { NextRequest, NextResponse } from "next/server";

const GITHUB_PR_RE = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/i;
const GITHUB_REPO_RE = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/?$/i;
const FIGMA_RE = /^https:\/\/(?:www\.)?figma\.com\/(file|design|proto)\/([a-zA-Z0-9]+)/i;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { url?: string };
    const url = (body?.url ?? "").trim();
    if (!url || !url.startsWith("https://")) {
      return NextResponse.json(
        { verified: false, error: "Provide a valid https:// GitHub or Figma URL." },
        { status: 400 },
      );
    }

    const prMatch = url.match(GITHUB_PR_RE);
    if (prMatch) {
      const [, owner, repo, prNumber] = prMatch;
      const ghRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}`, {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "KINORA-AutoProof" },
        next: { revalidate: 300 },
      });
      if (!ghRes.ok) {
        return NextResponse.json({
          verified: false,
          provider: "GITHUB_PR",
          url,
          summary: `Detected GitHub PR #${prNumber} in ${owner}/${repo} (public API unavailable: ${ghRes.status}).`,
        });
      }
      const pr = (await ghRes.json()) as {
        title?: string;
        state?: string;
        merged?: boolean;
        user?: { login?: string };
      };
      return NextResponse.json({
        verified: true,
        provider: "GITHUB_PR",
        url,
        title: pr.title ?? `PR #${prNumber}`,
        author: pr.user?.login ?? owner,
        status: pr.merged ? "MERGED" : (pr.state ?? "OPEN").toUpperCase(),
        summary: pr.merged
          ? `Verified merged PR #${prNumber} by @${pr.user?.login ?? owner}`
          : `Verified GitHub PR #${prNumber} (${pr.state})`,
      });
    }

    const repoMatch = url.match(GITHUB_REPO_RE);
    if (repoMatch) {
      const [, owner, repo] = repoMatch;
      const cleanRepo = repo.replace(/\.git$/i, "");
      const ghRes = await fetch(`https://api.github.com/repos/${owner}/${cleanRepo}`, {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "KINORA-AutoProof" },
        next: { revalidate: 300 },
      });
      if (!ghRes.ok) {
        return NextResponse.json({
          verified: false,
          provider: "GITHUB_REPO",
          url,
          summary: `Detected GitHub repo ${owner}/${cleanRepo}.`,
        });
      }
      const data = (await ghRes.json()) as {
        full_name?: string;
        stargazers_count?: number;
        language?: string;
      };
      return NextResponse.json({
        verified: true,
        provider: "GITHUB_REPO",
        url,
        title: data.full_name ?? `${owner}/${cleanRepo}`,
        language: data.language ?? "Multi-language",
        stars: data.stargazers_count ?? 0,
        summary: `Verified GitHub repo ${data.full_name} (${data.language ?? "code"})`,
      });
    }

    const figmaMatch = url.match(FIGMA_RE);
    if (figmaMatch) {
      const [, kind, fileKey] = figmaMatch;
      return NextResponse.json({
        verified: true,
        provider: "FIGMA",
        url,
        title: `Figma ${kind} (${fileKey.slice(0, 8)}…)`,
        status: "LINKED",
        summary: `Verified Figma ${kind} link structure (key ${fileKey.slice(0, 8)}…).`,
      });
    }

    return NextResponse.json({
      verified: false,
      provider: "CUSTOM_URL",
      url,
      summary: "Link saved as custom deliverable URL (connect GitHub PR or Figma for auto-verification).",
    });
  } catch (err) {
    return NextResponse.json(
      { verified: false, error: err instanceof Error ? err.message : "Verification failed." },
      { status: 500 },
    );
  }
}
