/**
 * implements:REQ-L3-SP-CATALOG-INITIALIZATION-001
 */
function normalizeRecommendationCatalog(catalog) {
  if (
    catalog &&
    Array.isArray(catalog.videos) &&
    Array.isArray(catalog.playlists)
  ) {
    return catalog;
  }
  if (!catalog || !Array.isArray(catalog.recommendations)) {
    throw new Error("Recommendation catalog has an invalid structure.");
  }

  const playlists = [];
  const videosById = new Map();
  const visit = (node, parentId = null) => {
    if (!node || typeof node !== "object" || Array.isArray(node)) {
      throw new Error("Recommendation nodes must be objects.");
    }

    if ("url" in node) {
      if (
        typeof node.id !== "string" ||
        typeof node.title !== "string" ||
        typeof node.url !== "string" ||
        !node.url
      ) {
        throw new Error("Recommendation videos require an id, title, and URL.");
      }
      const video = {
        ...node,
        playlist_ids: [
          ...new Set([
            ...(Array.isArray(node.playlist_ids) ? node.playlist_ids : []),
            ...(parentId ? [parentId] : []),
          ]),
        ],
      };
      const existing = videosById.get(video.id);
      if (existing) {
        existing.playlist_ids = [
          ...new Set([...existing.playlist_ids, ...video.playlist_ids]),
        ];
      } else {
        videosById.set(video.id, video);
      }
      return;
    }

    if (typeof node.id !== "string" || typeof node.title !== "string") {
      throw new Error("Recommendation folders require an id and title.");
    }
    playlists.push({
      id: node.id,
      title: node.title,
      parent_id: parentId,
      youtube_url: node.youtube_url || null,
    });
    const children = node.children ?? [];
    if (!Array.isArray(children)) {
      throw new Error(`Children for folder "${node.title}" must be an array.`);
    }
    children.forEach((child) => visit(child, node.id));
  };
  catalog.recommendations.forEach((node) => visit(node));
  return { playlists, videos: [...videosById.values()] };
}

/**
 * implements:REQ-L3-SP-CATALOG-INITIALIZATION-001
 */
function mergeRecommendationCatalogs(...catalogs) {
  const playlistsById = new Map();
  const videosById = new Map();

  catalogs.forEach((catalog) => {
    catalog.playlists.forEach((playlist) => {
      const existing = playlistsById.get(playlist.id);
      if (existing) {
        existing.youtube_url ||= playlist.youtube_url;
      } else {
        playlistsById.set(playlist.id, { ...playlist });
      }
    });
    catalog.videos.forEach((video) => {
      const existing = videosById.get(video.id);
      if (existing) {
        existing.playlist_ids = [
          ...new Set([
            ...(existing.playlist_ids || []),
            ...(video.playlist_ids || []),
          ]),
        ];
        existing.tags = [
          ...new Set([...(existing.tags || []), ...(video.tags || [])]),
        ];
      } else {
        videosById.set(video.id, {
          ...video,
          playlist_ids: [...(video.playlist_ids || [])],
          tags: [...(video.tags || [])],
        });
      }
    });
  });

  return {
    playlists: [...playlistsById.values()],
    videos: [...videosById.values()],
  };
}

/**
 *
 * implements:REQ-L3-SP-CATALOG-DELTA-MERGE-002
 */
function applyRecommendationUpdates(catalog, updates) {
  const playlists = new Map(catalog.playlists.map((item) => [item.id, item]));
  const videos = new Map(catalog.videos.map((item) => [item.id, item]));

  (updates.delete_playlists || []).forEach((id) => playlists.delete(id));
  (updates.delete_videos || []).forEach((id) => videos.delete(id));
  (updates.upsert_playlists || []).forEach((item) =>
    playlists.set(item.id, item),
  );
  (updates.upsert_videos || []).forEach((item) => videos.set(item.id, item));

  return {
    playlists: [...playlists.values()],
    videos: [...videos.values()],
  };
}

/**
 * implements:REQ-L3-SP-CONTEXT-PROMPT-001
 * implements:REQ-L3-SP-CONTEXT-PROMPT-002
 */
async function getCachedContextIdentity() {
  return chrome.storage.local.get([
    "aiContextVideoId",
    "aiContextTitle",
    "aiContextChapter",
    "aiContextText",
    "aiContextMode",
    "aiContextProvider",
    "aiContextPreferences",
  ]);
}

/**
 * implements:REQ-L3-SP-CONTEXT-PROMPT-001
 * implements:REQ-L3-SP-CONTEXT-PROMPT-002
 */
async function cacheContextIdentity(identity) {
  await chrome.storage.local.set({
    aiContextVideoId: identity.videoId || "",
    aiContextTitle: identity.title || "",
    aiContextChapter: identity.chapter || "",
    aiContextText: identity.context || "",
    aiContextMode: identity.mode || "",
    aiContextProvider: identity.provider || "",
    aiContextPreferences: identity.preferences || "",
  });
}

/**
 *
 * implements:REQ-L3-SP-CATALOG-HIERARCHY-001
 * implements:REQ-L3-SP-CATALOG-SEARCH-001
 */
function getPlaylistPath(playlistId) {
  const byId = new Map(
    recommendationPlaylists.map((playlist) => [playlist.id, playlist]),
  );
  const path = [];
  let current = byId.get(playlistId);

  while (current && path.length <= recommendationPlaylists.length) {
    path.unshift(current);
    current = current.parent_id ? byId.get(current.parent_id) : null;
  }
  return path;
}

/**
 *
 * implements:REQ-L3-SP-CATALOG-HIERARCHY-001
 * implements:REQ-L3-SP-CATALOG-SEARCH-001
 */
function getDescendantPlaylistIds(playlistId) {
  const descendants = new Set([playlistId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const playlist of recommendationPlaylists) {
      if (
        playlist.parent_id &&
        descendants.has(playlist.parent_id) &&
        !descendants.has(playlist.id)
      ) {
        descendants.add(playlist.id);
        changed = true;
      }
    }
  }
  return descendants;
}

/**
 *
 * renders the folder history
 * implements:REQ-L3-SP-CATALOG-HIERARCHY-001
 */
function renderPlaylistBreadcrumb() {
  playlistBreadcrumb.replaceChildren();
  const addCrumb = (label, playlistId) => {
    const crumb = document.createElement("button");
    crumb.type = "button";
    crumb.className = "playlist-crumb";
    crumb.textContent = label;
    crumb.addEventListener("click", () => {
      selectedPlaylistId = playlistId;
      recommendationVideosExpanded = false;
      renderRecommendations();
    });
    playlistBreadcrumb.appendChild(crumb);
  };

  addCrumb("All videos", null);
  const path = selectedPlaylistId ? getPlaylistPath(selectedPlaylistId) : [];
  path.forEach((playlist) => {
    const separator = document.createElement("span");
    separator.textContent = "›";
    separator.setAttribute("aria-hidden", "true");
    playlistBreadcrumb.appendChild(separator);
    addCrumb(playlist.title, playlist.id);
  });

  playlistBackButton.style.display = selectedPlaylistId ? "block" : "none";
}

/**
 *
 * implements:REQ-L3-SP-CATALOG-HIERARCHY-001
 */
function renderPlaylistFolder(playlist) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "recommendation-card playlist-folder";

  const title = document.createElement("span");
  title.className = "recommendation-title";
  title.textContent = playlist.title;

  const descendants = getDescendantPlaylistIds(playlist.id);
  const childCount = recommendationPlaylists.filter(
    (item) => item.parent_id === playlist.id,
  ).length;
  const videoCount = recommendations.filter((video) =>
    (video.playlist_ids || []).some((id) => descendants.has(id)),
  ).length;
  const meta = document.createElement("span");
  meta.className = "recommendation-meta";
  meta.textContent = `${playlist.youtube_url ? "YouTube playlist" : "Folder"} · ${childCount} subfolders · ${videoCount} videos`;

  button.append(title, meta);
  button.addEventListener("click", () => {
    selectedPlaylistId = playlist.id;
    recommendationVideosExpanded = false;
    renderRecommendations();
  });
  return button;
}

/**
 *
 * implements:REQ-L3-SP-CATALOG-HIERARCHY-001
 * implements:REQ-L3-SP-CATALOG-SEARCH-001
 */
function renderRecommendationVideo(video, searching) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "recommendation-card";

  const title = document.createElement("span");
  title.className = "recommendation-title";
  title.textContent = video.title;

  const playlistNames = (video.playlist_ids || [])
    .map((id) =>
      getPlaylistPath(id)
        .map((playlist) => playlist.title)
        .join(" › "),
    )
    .filter(Boolean);
  const meta = document.createElement("span");
  meta.className = "recommendation-meta";
  meta.textContent = [
    video.category,
    ...(searching ? playlistNames : []),
    ...(video.tags || []).slice(0, 5),
  ]
    .filter(Boolean)
    .join(" · ");

  button.append(title, meta);
  button.addEventListener("click", () => openRecommendedVideo(video));
  return button;
}

/**
 *
 * implements:REQ-L3-SP-CATALOG-HIERARCHY-001
 * implements:REQ-L3-SP-CATALOG-SEARCH-001
 * implements:REQ-L3-SP-CATALOG-INITIALIZATION-001
 * implements:REQ-L3-SP-CATALOG-DELTA-MERGE-002
 */
function renderRecommendations() {
  const search = recommendationSearchInput.value.trim().toLowerCase();
  const category = recommendationCategorySelect.value;
  const visiblePlaylistIds = selectedPlaylistId
    ? getDescendantPlaylistIds(selectedPlaylistId)
    : null;

  renderPlaylistBreadcrumb();
  recommendationsList.replaceChildren();

  const folders = search
    ? []
    : recommendationPlaylists.filter(
        (playlist) => (playlist.parent_id || null) === selectedPlaylistId,
      );
  folders.forEach((playlist) =>
    recommendationsList.appendChild(renderPlaylistFolder(playlist)),
  );

  const filteredVideos = recommendations.filter((video) => {
    const playlistNames = (video.playlist_ids || []).flatMap((id) =>
      getPlaylistPath(id).map((playlist) => playlist.title),
    );
    const searchable = [
      video.title,
      video.category,
      video.description,
      ...(video.tags || []),
      ...playlistNames,
    ]
      .join(" ")
      .toLowerCase();
    const inFolder =
      !visiblePlaylistIds ||
      (video.playlist_ids || []).some((id) => visiblePlaylistIds.has(id));
    const ungroupedAtRoot =
      selectedPlaylistId || search || (video.playlist_ids || []).length === 0;
    return (
      inFolder &&
      ungroupedAtRoot &&
      (!category || video.category === category) &&
      searchable.includes(search)
    );
  });

  if (filteredVideos.length) {
    const videoToggle = document.createElement("button");
    videoToggle.type = "button";
    videoToggle.className = "recommendation-video-toggle";
    videoToggle.textContent = `${recommendationVideosExpanded ? "Hide" : "Show"} videos (${filteredVideos.length})`;
    videoToggle.setAttribute(
      "aria-expanded",
      String(recommendationVideosExpanded),
    );
    videoToggle.setAttribute("aria-controls", "recommendation-video-list");

    const videoList = document.createElement("div");
    videoList.id = "recommendation-video-list";
    videoList.className = "recommendation-video-list";
    videoList.hidden = !recommendationVideosExpanded;
    filteredVideos.forEach((video) =>
      videoList.appendChild(renderRecommendationVideo(video, Boolean(search))),
    );
    videoToggle.addEventListener("click", () => {
      recommendationVideosExpanded = !recommendationVideosExpanded;
      videoList.hidden = !recommendationVideosExpanded;
      videoToggle.textContent = `${recommendationVideosExpanded ? "Hide" : "Show"} videos (${filteredVideos.length})`;
      videoToggle.setAttribute(
        "aria-expanded",
        String(recommendationVideosExpanded),
      );
    });

    recommendationsList.append(videoToggle, videoList);
  }

  if (filteredVideos.length || folders.length) {
    recommendationStatus.textContent = `${folders.length} folder${folders.length === 1 ? "" : "s"} · ${filteredVideos.length} video${filteredVideos.length === 1 ? "" : "s"}`;
  } else if (selectedPlaylistId && !search && !category) {
    recommendationStatus.textContent = "This folder is empty.";
  } else if (recommendations.length) {
    recommendationStatus.textContent =
      "No videos or folders match these filters.";
  } else {
    recommendationStatus.textContent =
      "No recommendations yet. Add entries to the extension or server catalog.";
  }
  if (recommendationLoadNote) {
    recommendationStatus.textContent += ` · ${recommendationLoadNote}`;
  }
}

