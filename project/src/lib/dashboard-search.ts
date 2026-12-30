type DashboardSearchItem = {
  title: string;
  description: string;
  workspace: string;
  href: string;
  keywords: string;
};

const searchItems: DashboardSearchItem[] = [
  {
    title: 'Dashboard',
    description: 'Home, subject progress, recommendations, and recent activity',
    workspace: 'Dashboard',
    href: 'dashboard.html',
    keywords: 'home overview workspace',
  },
  {
    title: 'Your learning progress',
    description: 'Overall progress and subject completion',
    workspace: 'Dashboard',
    href: 'dashboard.html#progressPanel',
    keywords: 'dashboard progress analytics subjects',
  },
  {
    title: 'Recent activity',
    description: 'Quizzes, notes, and tutor activity',
    workspace: 'Dashboard',
    href: 'dashboard.html#recentActivity',
    keywords: 'dashboard recent activity quiz notes',
  },
  {
    title: 'Recommendations',
    description: 'Suggested courses and next topics',
    workspace: 'Dashboard',
    href: 'dashboard.html#recommendationsPanel',
    keywords: 'dashboard courses recommended',
  },
  {
    title: 'My Learning',
    description: 'Browse subjects and continue your learning',
    workspace: 'My Learning',
    href: 'subtopics.html',
    keywords: 'learning subjects courses lessons study',
  },
  {
    title: 'Data Structures & Algorithms',
    description: '90% progress · Arrays, lists, and time complexity',
    workspace: 'My Learning',
    href: 'subtopics.html?subject=dsa',
    keywords: 'dsa data structures algorithms arrays lists time complexity',
  },
  {
    title: 'Database Management',
    description: '70% progress · SQL and normalization',
    workspace: 'My Learning',
    href: 'subtopics.html?subject=dbms',
    keywords: 'database dbms sql normalization',
  },
  {
    title: 'Computer Networks',
    description: '60% progress · TCP/IP and routing',
    workspace: 'My Learning',
    href: 'subtopics.html?subject=networks',
    keywords: 'networking computer networks tcp ip routing',
  },
  {
    title: 'Mathematics',
    description: '50% progress · Subject learning topics',
    workspace: 'My Learning',
    href: 'subtopics.html?subject=mathematics',
    keywords: 'math mathematics',
  },
  {
    title: 'Compiler Design',
    description: 'Recommended course · Parsing and syntax-directed translation',
    workspace: 'Dashboard',
    href: 'dashboard.html#recommendationsPanel',
    keywords: 'compiler design parsing sdt course',
  },
  {
    title: 'Database Systems',
    description: 'Recommended course · SQL and normalization',
    workspace: 'Dashboard',
    href: 'dashboard.html#recommendationsPanel',
    keywords: 'database systems sql normalization course',
  },
  {
    title: 'SkillAI Tutor',
    description: 'Ask questions and explore study topics',
    workspace: 'SkillAI Tutor',
    href: 'ai-tutor.html',
    keywords: 'tutor ai ask questions help learning',
  },
  {
    title: 'User Profile',
    description: 'Personal details and connected accounts',
    workspace: 'User Profile',
    href: 'profile.html',
    keywords: 'profile account settings personal details',
  },
];

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function initializeDashboardSearch(): void {
  const form = document.querySelector<HTMLFormElement>('#dashboardSearchForm');
  const input = document.querySelector<HTMLInputElement>('#dashboardSearchInput');
  const results = document.querySelector<HTMLDivElement>('#dashboardSearchResults');
  const wrapper = document.querySelector<HTMLDivElement>('#dashboardSearch');

  if (!form || !input || !results || !wrapper) {
    throw new Error('Dashboard search markup is missing.');
  }
  const searchForm = form;
  const searchInput = input;
  const searchResults = results;
  const searchWrapper = wrapper;

  function makeLink(
    title: string,
    description: string,
    workspace: string,
    href: string,
    className = 'dashboard-search-result',
  ): HTMLAnchorElement {
    const link = document.createElement('a');
    link.className = className;
    link.href = href;

    const copy = document.createElement('span');
    copy.className = 'dashboard-search-copy';
    const heading = document.createElement('strong');
    heading.textContent = title;
    const detail = document.createElement('span');
    detail.textContent = description;
    copy.append(heading, detail);

    const badge = document.createElement('span');
    badge.className = 'dashboard-search-workspace';
    badge.textContent = workspace;
    link.append(copy, badge);
    return link;
  }

  function renderResults(): void {
    const query = searchInput.value.trim();
    searchResults.replaceChildren();

    if (!query) {
      searchResults.hidden = true;
      searchInput.setAttribute('aria-expanded', 'false');
      return;
    }

    const terms = normalize(query).split(/\s+/).filter(Boolean);
    const matches = searchItems.filter((item) => {
      const content = normalize(`${item.title} ${item.description} ${item.keywords}`);
      return terms.every((term) => content.includes(term));
    });

    matches.slice(0, 6).forEach((item) => {
      searchResults.append(makeLink(item.title, item.description, item.workspace, item.href));
    });

    if (matches.length === 0) {
      const noMatches = document.createElement('p');
      noMatches.className = 'dashboard-search-empty';
      noMatches.textContent = 'No matching SkillAI content. Try Tutor or YouTube below.';
      searchResults.append(noMatches);
    }

    const youtubeUrl = new URL('https://www.youtube.com/results');
    youtubeUrl.searchParams.set('search_query', query);
    searchResults.append(
      makeLink(
        `Search YouTube for “${query}”`,
        'Open YouTube search results in a new tab',
        'YouTube',
        youtubeUrl.toString(),
        'dashboard-search-result dashboard-search-action',
      ),
    );

    const tutorUrl = new URL('ai-tutor.html', window.location.href);
    tutorUrl.searchParams.set('q', query);
    searchResults.append(
      makeLink(
        `Ask SkillAI Tutor about “${query}”`,
        'Open Tutor with your question ready to send',
        'SkillAI Tutor',
        tutorUrl.toString(),
        'dashboard-search-result dashboard-search-action',
      ),
    );
    const youtubeLink = searchResults.querySelector<HTMLAnchorElement>('.dashboard-search-action[href^="https://"]');
    youtubeLink?.setAttribute('target', '_blank');
    youtubeLink?.setAttribute('rel', 'noopener noreferrer');

    searchResults.hidden = false;
    searchInput.setAttribute('aria-expanded', 'true');
  }

  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    renderResults();
  });
  searchInput.addEventListener('input', renderResults);
  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      searchResults.hidden = true;
      searchInput.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (!(event.target instanceof Node) || !searchWrapper.contains(event.target)) {
      searchResults.hidden = true;
      searchInput.setAttribute('aria-expanded', 'false');
    }
  });
}
