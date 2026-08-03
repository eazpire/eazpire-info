/**
 * Roadmap portal v1-lite — expandable skill-tree shell.
 * Status model: live | in_progress | planned
 */

const TREE = [
  {
    id: "creator",
    title: "Creator",
    summary: "Design → products → marketing content",
    nodes: [
      {
        title: "Design Studio & Products",
        summary: "Generate designs and publish print-ready products.",
        status: "live",
      },
      {
        title: "Video Studio & Assets Manager",
        summary: "Marketing media pipeline for creators.",
        status: "live",
      },
      {
        title: "Creator Journey unlocks",
        summary: "Progressive feature unlocks as creators grow.",
        status: "in_progress",
      },
    ],
  },
  {
    id: "shop",
    title: "Shop",
    summary: "Storefront, discovery, and commerce",
    nodes: [
      {
        title: "Multi-language storefront",
        summary: "D1-backed translations across markets.",
        status: "live",
      },
      {
        title: "Shop Design Studio",
        summary: "Customer-facing create & preview flows.",
        status: "live",
      },
      {
        title: "Deeper personalization rails",
        summary: "Smarter home and discovery experiences.",
        status: "planned",
      },
    ],
  },
  {
    id: "wear",
    title: "Wear / Move",
    summary: "Phone hub, watch companion, move-to-earn",
    nodes: [
      {
        title: "Wear Player phone + watch",
        summary: "Native hubs for movement and character craft.",
        status: "live",
      },
      {
        title: "Persistent AR drops",
        summary: "Geospatial experiences beyond single sessions.",
        status: "in_progress",
      },
    ],
  },
  {
    id: "partner",
    title: "Partner / Brand",
    summary: "Manufacturer network and brand owners",
    nodes: [
      {
        title: "Partner + Admin portals",
        summary: "Catalog ops, creations admin, manufacturer APIs.",
        status: "live",
      },
      {
        title: "Brand portal",
        summary: "Brand-owner workspace on brand.eazpire.com.",
        status: "live",
      },
      {
        title: "Public API maturity",
        summary: "Richer partner integrations and webhooks.",
        status: "in_progress",
      },
    ],
  },
  {
    id: "platform",
    title: "Platform",
    summary: "Public story + infrastructure portals",
    nodes: [
      {
        title: "Universe portal",
        summary: "Creator journey pitch at universe.eazpire.com.",
        status: "live",
      },
      {
        title: "Roadmap portal",
        summary: "This skill tree — expand animation & deep links next.",
        status: "in_progress",
      },
      {
        title: "Ecosystem Map & Matrix",
        summary: "Internal architecture and data ops (admin).",
        status: "live",
      },
    ],
  },
];

const STATUS_LABEL = {
  live: "Live",
  in_progress: "In progress",
  planned: "Planned",
};

function el(tag, className, html) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html != null) node.innerHTML = html;
  return node;
}

function render() {
  const root = document.getElementById("tree");
  if (!root) return;
  root.innerHTML = "";

  const trunk = el("div", "trunk");
  trunk.appendChild(
    el(
      "div",
      "trunk-node",
      "<strong>eazpire System</strong><span>Expand a branch to explore status</span>"
    )
  );
  trunk.appendChild(el("div", "connector"));
  root.appendChild(trunk);

  const hash = (location.hash || "").replace(/^#/, "");

  TREE.forEach((branch, index) => {
    const details = el("section", "branch");
    details.id = branch.id;
    if (hash === branch.id || (!hash && index === 0)) details.classList.add("open");

    const head = el("button", "branch-head");
    head.type = "button";
    head.setAttribute("aria-expanded", details.classList.contains("open") ? "true" : "false");
    head.innerHTML = `
      <span class="branch-title">
        <strong>${branch.title}</strong>
        <span>${branch.summary}</span>
      </span>
      <span class="chevron" aria-hidden="true">›</span>
    `;

    const body = el("div", "branch-body");
    branch.nodes.forEach((node) => {
      const card = el("article", "node");
      card.innerHTML = `
        <span class="node-status ${node.status}" aria-hidden="true"></span>
        <div>
          <h3>${node.title}</h3>
          <p>${node.summary}</p>
          <span class="status-label">${STATUS_LABEL[node.status] || node.status}</span>
        </div>
      `;
      body.appendChild(card);
    });

    head.addEventListener("click", () => {
      const open = details.classList.toggle("open");
      head.setAttribute("aria-expanded", open ? "true" : "false");
      history.replaceState(null, "", `#${branch.id}`);
    });

    details.appendChild(head);
    details.appendChild(body);
    root.appendChild(details);
  });
}

render();
window.addEventListener("hashchange", render);
