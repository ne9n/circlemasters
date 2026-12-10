async function loadBreakingNews() {
  const container = document.getElementById('breaking-news-content');

  try {
    const response = await fetch('./news.json', { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data.announcements) ||
        !data.announcements.every(item => typeof item === 'string' && item.trim())) {
      throw new Error('announcements must be an array of nonempty text strings');
    }

    if (data.announcements.length === 0) {
      container.textContent = 'No breaking news at this time.';
      return;
    }

    const list = document.createElement('ul');
    data.announcements.forEach(announcement => {
      const item = document.createElement('li');
      item.textContent = announcement;
      list.appendChild(item);
    });
    container.replaceChildren(list);
  } catch (error) {
    console.error('Unable to load breaking news:', error);
    container.textContent = 'Breaking news is temporarily unavailable.';
  }
}

loadBreakingNews();
